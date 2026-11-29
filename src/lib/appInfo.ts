import pkg from "../../package.json";

export const APP_VERSION = pkg.version;
export const FEEDBACK_EMAIL = "miniqrti+ironlog@gmail.com";

/** Encode each field separately so +, &, Unicode and newlines remain content. */
export function feedbackMailto(subject: string, body: string): string {
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
