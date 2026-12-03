export const CONSENT_VERSION = "arc-beta-v1";
export const NAME_LIMIT = 120;
export const EMAIL_LIMIT = 254;
export const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

export type BetaField = "name" | "email" | "consent";
export type BetaErrors = Partial<Record<BetaField, string>>;

export function validateBeta(input: Record<string, unknown>) {
  const name = typeof input.name === "string" ? input.name.normalize("NFC").trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const errors: BetaErrors = {};

  if (!name || name.length > NAME_LIMIT || !/\p{L}/u.test(name) || /[\u0000-\u001f\u007f]/u.test(name)) {
    errors.name = "Enter your name.";
  }

  const [local, domain] = email.split("@");
  if (email.length > EMAIL_LIMIT || !local || local.length > 64 || !domain
    || !/^[a-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (input.consent !== true) errors.consent = "Agree to receive beta updates to join the list.";
  return { name, email, errors };
}

export function campaignLabel(value: unknown) {
  if (typeof value !== "string" || !/^[\p{L}\p{N} _.-]{1,100}$/u.test(value)) return null;
  return value.trim() || null;
}
