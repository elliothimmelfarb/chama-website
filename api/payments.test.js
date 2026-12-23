import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";

import { handlePayment } from "./payments.js";

const SECRET = "whsec_test_only";
const NOW = 1_800_000_000_000;

function signed(event, { secret = SECRET, at = NOW / 1000 } = {}) {
  const body = JSON.stringify(event);
  const v1 = createHmac("sha256", secret).update(`${at}.${body}`).digest("hex");
  return new Request("https://chamainteligente.com/api/payments", {
    method: "POST",
    headers: { "stripe-signature": `t=${at},v1=${v1}` },
    body
  });
}

const invoice = (over = {}) => ({
  id: "evt_1",
  type: "invoice.paid",
  created: 1_799_999_000,
  data: {
    object: {
      id: "in_1",
      number: "ABC-0001",
      amount_paid: 300000,
      currency: "usd",
      customer_name: "Acme Stamping",
      customer_email: "ap@acme.example",
      customer_address: { line1: "1 Press Rd", postal_code: "M1M 1M1", city: "Toronto", state: "ON", country: "CA" },
      customer_tax_ids: [{ type: "ca_bn", value: "123456789" }],
      total_taxes: [],
      metadata: { app: "acme-app" },
      ...over
    }
  }
});

const checkout = (over = {}) => ({
  id: "evt_2",
  type: "checkout.session.completed",
  created: 1_799_999_000,
  data: {
    object: {
      id: "cs_1",
      mode: "payment",
      payment_status: "paid",
      amount_total: 246,
      currency: "eur",
      total_details: { amount_tax: 46 },
      payment_intent: "pi_1",
      invoice: null,
      customer_details: { name: "Dana Smith", email: "dana@example.com", address: { country: "PT" }, tax_ids: [] },
      metadata: { app: "aimade.games", kind: "promotion" },
      ...over
    }
  }
});

async function run(request, over = {}) {
  const sent = [];
  const response = await handlePayment(request, {
    secret: SECRET,
    now: () => NOW,
    send: async (message, key) => {
      sent.push({ ...message, key });
    },
    ...over
  });
  return { status: response.status, sent };
}

test("a client's paid invoice asks for its fatura as Chama, with no product's name on the sender", async () => {
  const { status, sent } = await run(signed(invoice()));
  assert.equal(status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].from, "Chama Inteligente <payments@chamainteligente.com>");
  assert.equal(sent[0].to, "elliot@chamainteligente.com");
  assert.equal(sent[0].subject, "Fatura needed (acme-app): USD 3000.00 from Acme Stamping");
  for (const part of ["ap@acme.example", "1 Press Rd, M1M 1M1 Toronto, ON, CA", "ca_bn 123456789", "in_1", "ABC-0001", "2027-01-15"]) {
    assert.ok(sent[0].text.includes(part), part);
  }
});

test("a one-off sale asks for its fatura, with the tax in it", async () => {
  const { sent } = await run(signed(checkout()));
  assert.equal(sent.length, 1);
  assert.equal(sent[0].subject, "Fatura needed (aimade.games): EUR 2.46 from Dana Smith");
  assert.match(sent[0].text, /EUR 0\.46/);
});

test("a subscription's invoice is named from the subscription's tag", async () => {
  const { sent } = await run(
    signed(invoice({ metadata: {}, parent: { subscription_details: { metadata: { app: "two-drafts" } } } }))
  );
  assert.match(sent[0].subject, /\(two-drafts\)/);
});

test("a payment nobody tagged still asks, and says it has no tag", async () => {
  const { sent } = await run(signed(invoice({ metadata: {} })));
  assert.match(sent[0].subject, /\(no app tag\)/);
});

test("the Hearth and ShopIntake ask for their own, so Chama stays quiet", async () => {
  for (const event of [
    invoice({ metadata: { source: "hearth" } }),
    invoice({ metadata: { app: "shop-intake" } }),
    invoice({ metadata: {}, parent: { subscription_details: { metadata: { plan: "shop" } } } }),
    checkout({ metadata: { plan: "setup" } })
  ]) {
    const { status, sent } = await run(signed(event));
    assert.equal(status, 200);
    assert.equal(sent.length, 0);
  }
});

test("another app's sale that happens to carry a plan is not mistaken for ShopIntake's", async () => {
  const { sent } = await run(signed(checkout({ metadata: { app: "two-drafts", plan: "monthly" } })));
  assert.equal(sent.length, 1);
});

test("one payment asks once: the invoice speaks for a checkout that made one", async () => {
  for (const over of [{ mode: "subscription" }, { invoice: "in_9" }, { payment_status: "unpaid" }, { amount_total: 0 }]) {
    assert.equal((await run(signed(checkout(over)))).sent.length, 0);
  }
  assert.equal((await run(signed(invoice({ amount_paid: 0 })))).sent.length, 0);
  assert.equal((await run(signed({ ...invoice(), type: "charge.refunded" }))).sent.length, 0);
});

test("a delayed payment asks when the money arrives", async () => {
  const { sent } = await run(signed({ ...checkout(), type: "checkout.session.async_payment_succeeded" }));
  assert.equal(sent.length, 1);
});

test("a retried event carries the same key, so the email goes out once", async () => {
  const { sent } = await run(signed(invoice()));
  assert.equal(sent[0].key, "fatura/evt_1");
});

test("a buyer's words stay on their own line", async () => {
  const { sent } = await run(signed(invoice({ customer_name: "Acme\nTax ID: PT999" })));
  assert.ok(!sent[0].subject.includes("\n"));
  assert.ok(sent[0].text.includes("Name: Acme Tax ID: PT999"));
});

test("a wrong, missing, old or altered signature sends nothing", async () => {
  const altered = signed(invoice());
  const requests = [
    signed(invoice(), { secret: "whsec_other" }),
    signed(invoice(), { at: NOW / 1000 - 3600 }),
    new Request("https://chamainteligente.com/api/payments", { method: "POST", body: JSON.stringify(invoice()) }),
    new Request(altered.url, { method: "POST", headers: altered.headers, body: JSON.stringify(invoice({ amount_paid: 1 })) })
  ];
  for (const request of requests) {
    const { status, sent } = await run(request);
    assert.equal(status, 400);
    assert.equal(sent.length, 0);
  }
});

test("a failed email answers 500 so Stripe tries again", async () => {
  const { status } = await run(signed(invoice()), {
    send: async () => {
      throw new Error("down");
    }
  });
  assert.equal(status, 500);
});

test("without a secret, or by GET, it does nothing", async () => {
  assert.equal((await run(signed(invoice()), { secret: "" })).status, 503);
  assert.equal((await run(new Request("https://chamainteligente.com/api/payments"))).status, 405);
});
