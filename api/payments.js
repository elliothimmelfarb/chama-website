import { createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";

const FROM = "Chama Inteligente <payments@chamainteligente.com>";
const TO = "elliot@chamainteligente.com";
const SIGNATURE_MAX_AGE_SECONDS = 300;
const ONE_OFF_SALES = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

function signatureHolds(body, header, secret, now) {
  const parts = (header || "").split(",").map((part) => part.split("="));
  const at = parts.find(([key]) => key === "t")?.[1];
  if (!at || !(Math.abs(now / 1000 - Number(at)) <= SIGNATURE_MAX_AGE_SECONDS)) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${at}.${body}`).digest("hex"));
  return parts.some(([key, value]) => {
    const given = Buffer.from(value || "");
    return key === "v1" && given.length === expected.length && timingSafeEqual(given, expected);
  });
}

function asksForItsOwnFatura({ app, plan, source }) {
  if (source === "hearth") return true;
  return app ? app === "shop-intake" : Boolean(plan);
}

function paymentIn(event) {
  const paid = event.data.object;
  if (event.type === "invoice.paid") {
    return {
      tags: { ...paid.metadata, ...paid.parent?.subscription_details?.metadata },
      amount: paid.amount_paid,
      tax: (paid.total_taxes || []).reduce((sum, { amount }) => sum + amount, 0),
      name: paid.customer_name,
      email: paid.customer_email,
      address: paid.customer_address,
      taxIds: paid.customer_tax_ids,
      reference: [paid.id, paid.number && `invoice ${paid.number}`].filter(Boolean).join(", ")
    };
  }
  if (!ONE_OFF_SALES.has(event.type)) return null;
  if (paid.mode !== "payment" || paid.payment_status !== "paid" || paid.invoice) return null;
  const buyer = paid.customer_details || {};
  return {
    tags: { ...paid.metadata },
    amount: paid.amount_total,
    tax: paid.total_details?.amount_tax || 0,
    name: buyer.business_name || buyer.name,
    email: buyer.email,
    address: buyer.address,
    taxIds: buyer.tax_ids,
    reference: paid.payment_intent || paid.id
  };
}

const oneLine = (value) => String(value || "").replace(/[\p{C}\s]+/gu, " ").trim();

function money(minor, currency) {
  const code = currency.toUpperCase();
  const { maximumFractionDigits: digits } = new Intl.NumberFormat("en", { style: "currency", currency: code }).resolvedOptions();
  return `${code} ${(minor / 10 ** digits).toFixed(digits)}`;
}

function faturaRequest(payment, { created, currency }) {
  const app = oneLine(payment.tags.app) || "no app tag";
  const amount = money(payment.amount, currency);
  const a = payment.address || {};
  const address = [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.state, a.country].filter(Boolean).join(", ");
  const taxIds = (payment.taxIds || []).map(({ type, value }) => `${type} ${value}`).join(", ");
  const line = (label, value) => `${label}: ${oneLine(value) || "not given"}`;
  return {
    from: FROM,
    to: TO,
    subject: `Fatura needed (${app}): ${amount} from ${oneLine(payment.name || payment.email) || "unknown buyer"}`,
    text: [
      "Chama Inteligente was paid, and this payment needs a fatura.",
      "",
      line("For", app),
      line("Name", payment.name),
      line("Email", payment.email),
      line("Address", address),
      line("Tax ID", taxIds),
      "",
      `Amount paid: ${amount} (tax included in that: ${money(payment.tax, currency)})`,
      `Paid: ${new Date(created * 1000).toISOString()}`,
      line("Stripe", payment.reference)
    ].join("\n")
  };
}

async function sendWithResend(message, idempotencyKey) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(message, { idempotencyKey });
  if (error) throw new Error("EmailDeliveryError");
}

const answer = (status, outcome) => Response.json({ outcome }, { status, headers: { "Cache-Control": "no-store" } });

export async function handlePayment(request, dependencies = {}) {
  const { secret, now, send } = {
    secret: process.env.STRIPE_WEBHOOK_SECRET?.trim(),
    now: Date.now,
    send: sendWithResend,
    ...dependencies
  };
  if (request.method !== "POST") return answer(405, "post only");
  if (!secret) return answer(503, "not configured");

  const body = await request.text();
  if (!signatureHolds(body, request.headers.get("stripe-signature"), secret, now())) return answer(400, "bad signature");

  const event = JSON.parse(body);
  const payment = paymentIn(event);
  if (!payment || !(payment.amount > 0)) return answer(200, "nothing to invoice");
  if (asksForItsOwnFatura(payment.tags)) return answer(200, "its app asks");

  try {
    await send(faturaRequest(payment, { created: event.created, currency: event.data.object.currency }), `fatura/${event.id}`);
  } catch (error) {
    console.error("Fatura request failed", event.id, error instanceof Error ? error.message : "UnknownError");
    return answer(500, "not sent");
  }
  console.log("Fatura requested", event.id);
  return answer(200, "fatura requested");
}

export default { fetch: (request) => handlePayment(request) };
