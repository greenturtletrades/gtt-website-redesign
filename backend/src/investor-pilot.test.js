const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const express = require("express");
const { registerInvestorPilotRoutes } = require("./routes/investor-pilot-routes");

const validRequest = () => ({ fullName: " Ivy Investor ", company: " Example Capital ", email: " Ivy@Example.com ", requestId: randomUUID() });

async function withApi(options, run) {
  const records = new Map();
  const sent = [];
  const limits = [];
  let databaseWrites = 0;
  const prisma = { investorPilotRequest: {
    upsert: async ({ where, create }) => {
      if (options.databaseFailure) throw new Error("database unavailable");
      databaseWrites++;
      if (!records.has(where.requestId)) records.set(where.requestId, { id: randomUUID(), providerMessageId: null, sentAt: null, ...create });
      return { ...records.get(where.requestId) };
    },
    updateMany: async ({ where, data }) => {
      const record = [...records.values()].find(item => item.id === where.id && item.providerMessageId === null);
      if (!record) return { count: 0 };
      Object.assign(record, data);
      return { count: 1 };
    },
  } };
  const app = express();
  app.use(express.json());
  let providerResult = { data: { id: "provider-email-1" }, error: null };
  registerInvestorPilotRoutes(app, {
    prisma,
    env: { RESEND_API_KEY: "test-key-never-sent", EMAIL_FROM: "GTT <test@example.com>", EMAIL_NOTIFY_TO: "team@example.com", ...options.env },
    sendEmail: async message => {
      sent.push(message);
      if (options.sendThrows) throw new Error("provider unavailable");
      return providerResult;
    },
    rateLimit: config => {
      limits.push(config);
      const counts = new Map();
      return (req, res, next) => {
        const count = (counts.get(req.ip) || 0) + 1;
        counts.set(req.ip, count);
        if (count > config.max) return res.status(429).json({ ok: false, error: config.message });
        return next();
      };
    },
  });
  app.use((error, req, res, next) => res.status(500).json({ ok: false, error: "Please try again later." }));
  const server = await new Promise(resolve => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  try {
    await run({
      records, sent, limits,
      writes: () => databaseWrites,
      result: value => { providerResult = value; },
      post: async data => {
        const res = await fetch(`http://127.0.0.1:${server.address().port}/api/investor/pilot`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
        });
        return { status: res.status, headers: res.headers, body: await res.json() };
      },
    });
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

test("pilot request stores the lead and emails the exact bundled PDF with a welcome and reply address", async () => {
  await withApi({}, async ({ post, records, sent, limits }) => {
    const response = await post(validRequest());
    assert.equal(response.status, 200);
    assert.equal(response.body.ok, true);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const record = [...records.values()][0];
    assert.equal(record.fullName, "Ivy Investor");
    assert.equal(record.company, "Example Capital");
    assert.equal(record.email, "ivy@example.com");
    assert.equal(record.providerMessageId, "provider-email-1");
    assert.ok(record.sentAt instanceof Date);
    const customer = sent.find(email => email.to === "ivy@example.com");
    assert.equal(customer.replyTo, "contact@greenturtletraders.co.uk");
    assert.match(customer.text, /Hi Ivy Investor,/);
    assert.match(customer.text, /Edinburgh/);
    assert.match(customer.text, /demonstration records/);
    assert.match(customer.text, /reply to this email/);
    assert.equal(customer.attachments[0].filename, "Professional Investor Pilot.pdf");
    const original = await readFile(path.resolve(__dirname, "../assets/Professional Investor Pilot.pdf"));
    assert.deepEqual(Buffer.from(customer.attachments[0].content, "base64"), original);
    assert.equal(sent.filter(email => email.to === "team@example.com").length, 1);
    assert.equal(limits[0].max, 5);
    assert.equal(limits[0].windowMs, 3600000);
  });
});

test("pilot rejects incomplete, overlong, malformed and header-injection values before storing or emailing", async () => {
  await withApi({ env: { FORM_RATE_LIMIT_MAX: "100" } }, async ({ post, sent, writes }) => {
    for (const [field, value] of [["fullName", ""], ["company", ""], ["email", "invalid"], ["fullName", "a".repeat(201)], ["company", "a".repeat(201)], ["email", "a".repeat(255) + "@example.com"], ["fullName", "Name\r\nBcc: other@example.com"], ["requestId", "invalid"]]) {
      const response = await post({ ...validRequest(), [field]: value });
      assert.equal(response.status, 400, field);
      assert.equal(response.body.field, field);
    }
    assert.equal(writes(), 0);
    assert.equal(sent.length, 0);
  });
});

test("pilot HTML escapes the visitor's name and company in customer and team emails", async () => {
  await withApi({}, async ({ post, sent }) => {
    const response = await post({ ...validRequest(), fullName: "<img src=x>", company: "<script>alert(1)</script>" });
    assert.equal(response.status, 200);
    for (const email of sent) {
      assert.ok(!email.html.includes("<img src=x>"));
      assert.ok(!email.html.includes("<script>"));
    }
    assert.match(sent[0].html, /&lt;img src=x&gt;/);
    assert.match(sent[1].html, /&lt;script&gt;/);
  });
});

test("pilot missing delivery configuration returns 503 and saves no lead", async () => {
  for (const field of ["RESEND_API_KEY", "EMAIL_FROM"]) {
    await withApi({ env: { [field]: "" } }, async ({ post, writes, sent }) => {
      const response = await post(validRequest());
      assert.equal(response.status, 503);
      assert.equal(response.body.ok, false);
      assert.equal(writes(), 0);
      assert.equal(sent.length, 0);
    });
  }
});

test("pilot resolved provider failures and skipped sends never claim success; retry uses the same idempotency key", async () => {
  for (const failure of [{ data: null, error: { name: "validation_error" } }, { skipped: true }, undefined]) {
    await withApi({}, async ({ post, result, sent, records }) => {
      const data = validRequest();
      result(failure);
      const failed = await post(data);
      assert.equal(failed.status, 502);
      assert.equal(failed.body.ok, false);
      assert.equal([...records.values()][0].sentAt, null);
      assert.equal(sent.length, 1);
      result({ data: { id: "retried-email" }, error: null });
      const retried = await post(data);
      assert.equal(retried.status, 200);
      assert.equal(records.size, 1);
      assert.equal(sent[0].idempotencyKey, sent[1].idempotencyKey);
      assert.equal(sent[0].attachments[0].content, sent[1].attachments[0].content);
    });
  }
});

test("pilot retries after acceptance do not send another email or team notification", async () => {
  await withApi({}, async ({ post, sent, records }) => {
    const data = validRequest();
    const first = await post(data);
    const second = await post(data);
    assert.deepEqual(second.body, first.body);
    assert.equal(records.size, 1);
    assert.equal(sent.length, 2);
    const conflict = await post({ ...data, email: "other@example.com" });
    assert.equal(conflict.status, 409);
    assert.equal(sent.length, 2);
  });
});

test("pilot database failures and thrown email failures never report success", async () => {
  for (const options of [{ databaseFailure: true }, { sendThrows: true }]) {
    await withApi(options, async ({ post, sent, records }) => {
      assert.equal((await post(validRequest())).status, 500);
      if (options.databaseFailure) assert.equal(sent.length, 0);
      else assert.equal([...records.values()][0].sentAt, null);
    });
  }
});

test("pilot configures a public rate limit and stops additional requests", async () => {
  await withApi({ env: { FORM_RATE_LIMIT_MAX: "1" } }, async ({ post, sent }) => {
    assert.equal((await post(validRequest())).status, 200);
    assert.equal((await post(validRequest())).status, 429);
    assert.equal(sent.length, 2);
  });
});
