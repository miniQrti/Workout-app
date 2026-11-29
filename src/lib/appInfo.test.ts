import { expect, it } from "vitest";
import { FEEDBACK_EMAIL, feedbackMailto, APP_VERSION } from "./appInfo";

it("addresses the project alias and preserves Unicode, plus signs, newlines and ampersands", () => {
  const subject = "IronLog: Größe & feedback?";
  const body = "Steps:\nA+B & C\nVersion: " + APP_VERSION;
  const url = new URL(feedbackMailto(subject, body));
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe(FEEDBACK_EMAIL);
  expect(url.pathname).toBe("miniqrti+ironlog@gmail.com");
  expect(url.searchParams.get("subject")).toBe(subject);
  expect(url.searchParams.get("body")).toBe(body);
  expect([...url.searchParams.keys()]).toEqual(["subject", "body"]);
});
