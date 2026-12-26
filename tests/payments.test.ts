import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { toCsv } from "../src/lib/csv";
import { isValidWebhookSignature, parseChapaV1, parseChapaV2 } from "../src/lib/payments/chapa-response";
import { createReference } from "../src/lib/payments/reference";
import { reconcile } from "../src/lib/payments/settle";
import { dailyBuckets, monthlyBuckets, percentChange } from "../src/lib/stats";
import { SocialLinkSchema } from "../src/lib/validations/profile";
import { CreateTipSchema } from "../src/lib/validations/tip";
import { usernameSchema } from "../src/lib/validations/username";

const v2 = (over: object) => ({
  status: "success",
  data: { status: "SUCCESS", amount: 10000, currency: "ETB", service_fee: 300, chapa_reference: "CH1", ...over },
});

test("v2 amounts are read as cents", () => {
  const r = parseChapaV2(v2({}));
  assert.deepEqual([r.status, r.amount, r.fee, r.providerReference], ["COMPLETED", 100, 3, "CH1"]);
});

test("only SUCCESS counts as paid", () => {
  for (const s of ["PENDING", "INCOMPLETE", "AUTH_NEEDED", undefined]) {
    assert.equal(parseChapaV2(v2({ status: s })).status, "PENDING");
  }
  for (const s of ["FAILED", "CANCELLED", "BLOCKED"]) assert.equal(parseChapaV2(v2({ status: s })).status, "FAILED");
  assert.equal(parseChapaV2(null).status, "PENDING");
  assert.equal(parseChapaV1({ status: "failed", data: { status: "success" } }).status, "PENDING");
  assert.equal(parseChapaV1({ status: "success", data: { status: "success", amount: "50.00" } }).amount, 50);
});

test("a payment must match the tip, with the fee on top or taken out", () => {
  const expected = { amount: 100, currency: "ETB" };
  const check = (over: object) => reconcile(parseChapaV2(v2(over)), expected);
  // Fee taken out of the tip: the creator pays it
  assert.deepEqual(check({}), { creatorFee: 3 });
  // Real response from Chapa's test mode: the supporter paid the fee
  assert.deepEqual(check({ amount: 10250, service_fee: 250 }), { creatorFee: 0 });
  assert.equal(check({ amount: 100 }), null);
  assert.equal(check({ amount: 9750, service_fee: 250 }), null);
  assert.equal(check({ amount: 10250, service_fee: 0 }), null);
  assert.equal(check({ amount: 5000, service_fee: -5000 }), null);
  assert.equal(check({ currency: "USD" }), null);
  assert.equal(check({ amount: undefined }), null);
});

test("webhook signatures", () => {
  const good = createHmac("sha256", "s").update("{}").digest("hex");
  assert.equal(isValidWebhookSignature("{}", good, "s"), true);
  assert.equal(isValidWebhookSignature("{ }", good, "s"), false);
  assert.equal(isValidWebhookSignature("{}", null, "s"), false);
});

test("references fit Chapa's 20 characters and don't repeat", () => {
  const refs = Array.from({ length: 2000 }, createReference);
  assert.equal(new Set(refs).size, 2000);
  assert.ok(refs.every((r) => /^TJ-[A-Z0-9]{16}$/.test(r)));
});

test("tip input drops anything that could choose the outcome", () => {
  const parsed = CreateTipSchema.parse({
    recipientUsername: "Sara",
    amount: "50.005",
    provider: "MOCK_PAY",
    simulateOutcome: "SUCCESS",
    currency: "USD",
  });
  assert.deepEqual(Object.keys(parsed).sort(), ["amount", "isAnonymous", "recipientUsername"]);
  assert.equal(CreateTipSchema.safeParse({ recipientUsername: "a", amount: 0.5 }).success, false);
  assert.equal(CreateTipSchema.safeParse({ recipientUsername: "a", amount: Infinity }).success, false);
});

test("unsafe links and reserved usernames are refused", () => {
  assert.equal(SocialLinkSchema.safeParse({ platform: "link", url: "javascript:alert(1)" }).success, false);
  assert.equal(SocialLinkSchema.safeParse({ platform: "link", url: "https://example.com" }).success, true);
  assert.equal(usernameSchema.safeParse("Callback").success, false);
});

test("CSV cells can't run as formulas", () => {
  assert.equal(toCsv([["=SUM(A1)", 5, 'a "b"']]), `"'=SUM(A1)","5","a ""b"""`);
});

test("days follow Addis Ababa time", () => {
  const now = new Date("2026-03-10T10:00:00Z");
  // 22:30 UTC on the 9th is already the 10th in Addis
  const buckets = dailyBuckets([{ amount: 40, createdAt: new Date("2026-03-09T22:30:00Z") }], 7, now);
  assert.equal(buckets.length, 7);
  assert.deepEqual(buckets[6], { label: "Mar 10", amount: 40, count: 1 });
  assert.deepEqual(monthlyBuckets([], 3, now).map((b) => b.label), ["Jan 26", "Feb 26", "Mar 26"]);
  assert.equal(percentChange(5, 0), null);
  assert.equal(percentChange(150, 100), 50);
});
