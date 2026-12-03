"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { getCampaign } from "@/lib/beta/attribution";
import { EMAIL_LIMIT, NAME_LIMIT, validateBeta, type BetaErrors, type BetaField } from "@/lib/beta/validation";

export function BetaForm() {
  const [errors, setErrors] = useState<BetaErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [focusField, setFocusField] = useState<BetaField | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successTitle = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (success) successTitle.current?.focus();
  }, [success]);

  useEffect(() => {
    if (!focusField) return;
    const control = formRef.current?.elements.namedItem(focusField);
    if (control instanceof HTMLElement) control.focus();
  }, [focusField]);

  function clearError(field: BetaField) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (focusField === field) setFocusField(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const data = new FormData(event.currentTarget);
    const consent = data.get("consent") === "on";
    const validation = validateBeta({ name: data.get("name"), email: data.get("email"), consent });
    setMessage("");
    setErrors(validation.errors);
    const first = (Object.keys(validation.errors) as BetaField[])[0];
    if (first) {
      if (focusField === first) {
        const control = formRef.current?.elements.namedItem(first);
        if (control instanceof HTMLElement) control.focus();
      }
      setFocusField(first);
      return;
    }

    inFlight.current = true;
    setPending(true);
    try {
      const response = await fetch("/api/beta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          name: validation.name,
          email: validation.email,
          consent,
          website: data.get("website"),
          ...getCampaign(),
        }),
      });
      if (response.ok && (await response.json()).registered === true) {
        setSuccess(true);
      } else {
        setMessage(response.status === 429
          ? "There have been too many attempts. Please wait a few minutes and try again."
          : "We couldn’t confirm your registration. Please try again.");
      }
    } catch {
      setMessage("We couldn’t reach ARC. Check your connection and try again.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  if (success) return (
    <div className="beta-success">
      <svg className="beta-success-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m4 12 5 5L20 6" pathLength={1} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3 ref={successTitle} tabIndex={-1}>You’re on the list.</h3>
      <p>We’ll be in touch when ARC is ready for its next beta testing cohort.</p>
    </div>
  );

  return (
    <form ref={formRef} className="beta-form" method="post" action="/api/beta" noValidate onSubmit={submit} aria-labelledby="beta-heading" aria-busy={pending}>
      <div className="field">
        <label htmlFor="beta-name">Full name</label>
        <input id="beta-name" name="name" autoComplete="name" required maxLength={NAME_LIMIT}
          aria-invalid={!!errors.name} aria-describedby={errors.name ? "beta-name-error" : undefined} onChange={() => clearError("name")} />
        {errors.name && <span id="beta-name-error" className="field-error">{errors.name}</span>}
      </div>
      <div className="field">
        <label htmlFor="beta-email">Email address</label>
        <input id="beta-email" type="email" inputMode="email" name="email" autoComplete="email" spellCheck={false}
          autoCapitalize="none" required maxLength={EMAIL_LIMIT} aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "beta-email-error" : undefined} onChange={() => clearError("email")} />
        {errors.email && <span id="beta-email-error" className="field-error">{errors.email}</span>}
      </div>
      <label className="consent">
        <input name="consent" type="checkbox" required aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? "beta-consent-error beta-privacy-note" : "beta-privacy-note"}
          onChange={() => clearError("consent")} />
        <span>I agree to receive updates about ARC’s beta and early access.</span>
      </label>
      {errors.consent && <p id="beta-consent-error" className="field-error">{errors.consent}</p>}
      <p id="beta-privacy-note" className="privacy-note">See how we use your details in our <Link href="/privacy">Privacy Policy</Link>.</p>
      <div hidden><label>Leave this empty <input name="website" autoComplete="off" tabIndex={-1} /></label></div>
      <div className="submit-error" aria-live="polite">{message}</div>
      <button type="submit" className="button" disabled={pending} aria-busy={pending}>{pending ? "Joining…" : "Join the Beta"}</button>
    </form>
  );
}
