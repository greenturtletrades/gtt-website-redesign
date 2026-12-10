const { parsePilotRequest, buildPilotEmail } = require("../services/investor-pilot");
const { escapeHtml } = require("../services/html");

function registerInvestorPilotRoutes(app, { prisma, sendEmail, env, rateLimit }) {
  app.post("/api/investor/pilot", rateLimit({
    windowMs: 60 * 60 * 1000,
    max: Number(env.FORM_RATE_LIMIT_MAX) || 5,
    keyPrefix: "investor-pilot",
    message: "Too many requests from this connection. Please try again later.",
  }), async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const parsed = parsePilotRequest(req.body || {});
    if (parsed.error) return res.status(400).json({ ok: false, field: parsed.error.field, error: parsed.error.message });
    if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
      return res.status(503).json({ ok: false, error: "We can't email the PDF right now. Please try again later or email contact@greenturtletraders.co.uk." });
    }

    try {
      const replyTo = env.INVESTOR_PILOT_REPLY_TO || "contact@greenturtletraders.co.uk";
      // Read the bundled attachment before saving a request or contacting the provider.
      const email = await buildPilotEmail(parsed.data, replyTo);
      const request = await prisma.investorPilotRequest.upsert({
        where: { requestId: parsed.data.requestId },
        create: parsed.data,
        update: {},
      });
      if (["fullName", "company", "email"].some(field => request[field] !== parsed.data[field])) {
        return res.status(409).json({ ok: false, error: "Please refresh the page before making a new request." });
      }
      if (request.providerMessageId) return res.json({ ok: true, id: request.id });

      const delivery = await sendEmail(email);
      // Resend resolves provider errors and skipped sends rather than always throwing.
      if (delivery?.error || delivery?.skipped || !delivery?.data?.id) {
        console.error("Investor pilot email was not accepted:", delivery?.error?.name || "No provider message ID");
        return res.status(502).json({ ok: false, error: "We couldn't email your PDF. Please try again, or email contact@greenturtletraders.co.uk." });
      }
      const updated = await prisma.investorPilotRequest.updateMany({
        where: { id: request.id, providerMessageId: null },
        data: { providerMessageId: delivery.data.id, sentAt: new Date() },
      });

      const notifyTo = env.ENQUIRIES_NOTIFY_TO || env.EMAIL_NOTIFY_TO;
      if (notifyTo && updated.count === 1) {
        sendEmail({
          to: notifyTo,
          replyTo: request.email,
          subject: "New Professional Investor Pilot PDF request",
          text: `The Professional Investor Pilot PDF was emailed to:\n\nName: ${request.fullName}\nCompany: ${request.company}\nEmail: ${request.email}`,
          html: `<p>The Professional Investor Pilot PDF was emailed to:</p><p><strong>Name:</strong> ${escapeHtml(request.fullName)}<br><strong>Company:</strong> ${escapeHtml(request.company)}<br><strong>Email:</strong> ${escapeHtml(request.email)}</p>`,
        }).then(result => {
          if (result?.error || result?.skipped) console.error("Investor pilot team notification was not accepted.");
        }).catch(() => console.error("Investor pilot team notification failed."));
      }
      return res.json({ ok: true, id: request.id });
    } catch (error) {
      return next(error);
    }
  });
}

module.exports = { registerInvestorPilotRoutes };
