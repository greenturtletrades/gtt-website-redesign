const test = require("node:test");
const assert = require("node:assert/strict");
const calls = [];
const resendPath = require.resolve("resend");
require.cache[resendPath] = {
  id: resendPath, filename: resendPath, loaded: true,
  exports: { Resend: class { constructor() { this.emails = { send: async (...args) => { calls.push(args); return { data: { id: "test-id" }, error: null }; } }; } } },
};
const { sendEmail } = require("./services/email");

test("email adapter passes PDF attachments and idempotency options to Resend", async () => {
  process.env.RESEND_API_KEY = "test-only";
  process.env.EMAIL_FROM = "GTT <test@example.com>";
  const attachments = [{ filename: "Pilot.pdf", content: Buffer.from("%PDF-test").toString("base64") }];
  const result = await sendEmail({ to: "visitor@example.com", subject: "Pilot", text: "Welcome", attachments, idempotencyKey: "pilot/test" });
  assert.equal(result.data.id, "test-id");
  assert.deepEqual(calls[0][0].attachments, attachments);
  assert.equal(calls[0][0].from, process.env.EMAIL_FROM);
  assert.deepEqual(calls[0][1], { idempotencyKey: "pilot/test" });
  await sendEmail({ to: "visitor@example.com", subject: "Existing email", text: "Hello" });
  assert.ok(!("attachments" in calls[1][0]));
  assert.equal(calls[1][1], undefined);
});
