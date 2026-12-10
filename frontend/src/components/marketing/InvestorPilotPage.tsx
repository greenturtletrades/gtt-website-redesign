import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, FileText, Mail } from "lucide-react";
import type { ViewType } from "../../seo/routes";
import { NavigationLink } from "../../seo/NavigationLink";
import { ApiError } from "../../api/client";
import { requestInvestorPilot } from "../../api/investorPilot";
import { trackLeadSuccess } from "../../analytics/google-analytics";
import { TextField, type FieldErrors } from "../forms/FormControls";
import { PageShell } from "./PageBlocks";

export function InvestorPilotPage({ onNavigate }: { onNavigate?: (view: ViewType) => void }) {
  const [form, setForm] = useState({ fullName: "", company: "", email: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const request = useRef<{ id: string; payload: string } | null>(null);
  const submittingRef = useRef(false);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (submissionId) {
      window.scrollTo(0, 0);
      confirmationRef.current?.focus();
      trackLeadSuccess("investor_pilot", submissionId);
    }
  }, [submissionId]);

  const set = (field: keyof typeof form) => (value: string) => {
    setForm(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
  };

  async function submit() {
    if (submittingRef.current) return;
    const found: FieldErrors = {};
    if (!form.fullName.trim()) found.fullName = "Enter your full name.";
    if (!form.company.trim()) found.company = "Enter your company, or Private investor if investing personally.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Enter a valid email address, like name@example.com.";
    for (const [field, max] of [["fullName", 200], ["company", 200], ["email", 254]] as const) {
      if (form[field].trim().length > max) found[field] = `Keep this under ${max} characters.`;
    }
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(".has-error input")?.focus());
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const payload = { fullName: form.fullName.trim(), company: form.company.trim(), email: form.email.trim().toLowerCase() };
      const fingerprint = JSON.stringify(payload);
      if (request.current?.payload !== fingerprint) request.current = { id: crypto.randomUUID(), payload: fingerprint };
      const response = await requestInvestorPilot({ ...payload, requestId: request.current.id });
      if (response.ok !== true || typeof response.id !== "string" || !response.id.trim()) {
        throw new ApiError("We couldn't confirm your email was sent. Please try again.", 502);
      }
      setSubmissionId(response.id);
    } catch (error) {
      if (error instanceof ApiError) {
        const field = (error.payload as { field?: string } | undefined)?.field;
        if (field && field in form) setErrors({ [field]: error.message });
        setSubmitError(error.message);
      } else setSubmitError("We couldn't reach the server. Please try again, or email contact@greenturtletraders.co.uk.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return <PageShell tone="investor">
    <div className="gtt-form-shell gtt-pilot-shell">
      <div className={`gtt-form-card gtt-pilot-card${submissionId ? " gtt-confirm" : ""}`}>
        {submissionId ? <>
          <div className="gtt-confirm-icon"><CheckCircle2 size={32} aria-hidden="true" /></div>
          <h1 ref={confirmationRef} tabIndex={-1}>Your PDF is on its way</h1>
          <p>Thank you for your interest in Green Turtle Trades. We've emailed you the Professional Investor Pilot PDF, along with a short welcome from our team.</p>
          <p>Look out for “Your Professional Investor Pilot PDF — Green Turtle Trades”. If it doesn't arrive in a few minutes, check your spam folder.</p>
          <p className="gtt-fine">Questions or ideas? Reply to the email — we'd love to hear what your team is looking for.</p>
          <div className="gtt-hero-actions">
            <NavigationLink view="professional-investors" className="home-brand-button home-brand-button-secondary" onClick={onNavigate ? () => onNavigate("professional-investors") : undefined}>Back to Professional Investors</NavigationLink>
          </div>
        </> : <>
          <NavigationLink view="professional-investors" className="gtt-text-link gtt-form-back" onClick={onNavigate ? () => onNavigate("professional-investors") : undefined}><ArrowLeft size={16} aria-hidden="true" />Professional Investors</NavigationLink>
          <span className="gtt-pilot-document"><FileText size={20} aria-hidden="true" />Free PDF · 5 pages</span>
          <h1>Get the Professional Investor Pilot PDF</h1>
          <p className="gtt-form-intro">Explore our upcoming pilot for UK professional investment teams, with a worked strategy comparison and a manager review worksheet to use with your team.</p>
          <p className="gtt-pilot-delivery">Leave your details and we'll email you the PDF with a short introduction to Green Turtle Trades.</p>
          <form ref={formRef} noValidate onSubmit={event => { event.preventDefault(); void submit(); }} aria-busy={submitting}>
            <fieldset className="gtt-pilot-fields" disabled={submitting}>
              <TextField full label="Full name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} autoComplete="name" />
              <TextField full label="Company" value={form.company} onChange={set("company")} error={errors.company} autoComplete="organization" hint="If investing personally, enter Private investor." />
              <TextField full label="Email address" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
            </fieldset>
            <p className="gtt-fine gtt-pilot-privacy">We'll use these details to send the PDF and keep a record of your request. Read our <a href="/privacy" target="_blank" rel="noreferrer" className="gtt-text-link">privacy notice</a>.</p>
            {submitError && <div className="gtt-form-alert" role="alert">{submitError}</div>}
            <div className="gtt-form-actions">
              <button type="submit" className="home-brand-button gtt-button-investor" disabled={submitting}>{submitting ? "Sending your PDF…" : "Email me the PDF"}<Mail size={18} aria-hidden="true" /></button>
            </div>
          </form>
          <p className="gtt-fine gtt-pilot-scope">The planned pilot uses demonstration records. No account funding, live trading or investment commitment is required.</p>
        </>}
      </div>
    </div>
  </PageShell>;
}
