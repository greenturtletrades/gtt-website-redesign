const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { escapeHtml } = require("./html");

const documentPath = path.resolve(__dirname, "../../assets/Professional Investor Pilot.pdf");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const requestIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parsePilotRequest(body = {}) {
  const data = {};
  for (const [field, max, message] of [
    ["fullName", 200, "Enter your full name."],
    ["company", 200, "Enter your company, or Private investor if investing personally."],
    ["email", 254, "Enter a valid email address."],
  ]) {
    const value = typeof body[field] === "string" ? body[field].trim() : "";
    if (!value || value.length > max || /[\r\n\x00-\x1f\x7f]/.test(value) || (field === "email" && !emailPattern.test(value))) {
      return { error: { field, message: value.length > max ? `Keep this under ${max} characters.` : message } };
    }
    data[field] = field === "email" ? value.toLowerCase() : value;
  }
  if (!requestIdPattern.test(body.requestId || "")) {
    return { error: { field: "requestId", message: "Please refresh the page and try again." } };
  }
  data.requestId = body.requestId.toLowerCase();
  return { data };
}

async function buildPilotEmail(request, replyTo) {
  const content = await readFile(documentPath);
  if (content.subarray(0, 5).toString() !== "%PDF-") throw new Error("Investor pilot attachment is not a PDF.");
  const paragraphs = [
    "Thank you for taking an interest in Green Turtle Trades. It's lovely to connect with you.",
    "I've attached our Professional Investor Pilot PDF, including a worked strategy comparison and a manager review worksheet to use with your team.",
    "We're an Edinburgh company building technology to help UK professional investment teams review independent trading strategies, compare risk against their mandates and decide which managers merit further diligence.",
    "Our planned pilot is free and will use demonstration records. We're preparing the prototype for external testing; no account funding, live trading or investment commitment is required.",
    "What type of strategy or market is your team currently looking for? Just reply to this email with a line or two — we'd love to hear what would make the pilot useful for you.",
    "Thanks again for getting to know GTT. We look forward to hearing your thoughts.",
  ];
  const greeting = `Hi ${request.fullName},`;
  const signature = "Warm regards,\nThe Green Turtle Trades team";
  const footer = "Green Turtle Trades Limited · Edinburgh · SC878660\nhttps://greenturtletraders.co.uk\nYou received this email because you requested the Professional Investor Pilot PDF.";
  return {
    to: request.email,
    replyTo,
    subject: "Your Professional Investor Pilot PDF — Green Turtle Trades",
    text: [greeting, ...paragraphs, signature, footer].join("\n\n"),
    html: `<div style="font-family:Arial,sans-serif;line-height:1.7;color:#173b35;max-width:600px;margin:0 auto;padding:24px;">
      <p style="font-weight:bold;color:#0f766e;">Green Turtle Trades</p>
      <h1 style="font-size:24px;line-height:1.3;">Your Professional Investor Pilot</h1>
      <p>${escapeHtml(greeting)}</p>
      ${paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}
      <p>Warm regards,<br>The Green Turtle Trades team</p>
      <p style="font-size:12px;color:#64748b;border-top:1px solid #dce7e3;padding-top:16px;">Green Turtle Trades Limited · Edinburgh · SC878660<br>
      <a href="https://greenturtletraders.co.uk" style="color:#0f766e;">greenturtletraders.co.uk</a><br>
      You received this email because you requested the Professional Investor Pilot PDF.</p>
    </div>`,
    attachments: [{ filename: "Professional Investor Pilot.pdf", content: content.toString("base64"), contentType: "application/pdf" }],
    idempotencyKey: `investor-pilot/${request.requestId}`,
  };
}

module.exports = { parsePilotRequest, buildPilotEmail };
