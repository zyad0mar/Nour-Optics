// CHECKOUT PRICING HELPERS (client-side preview only).
//
// These functions only drive what the customer sees while filling out the
// checkout form. They are NOT the source of truth: the place-order Edge
// Function recalculates the subtotal, discount, shipping fee and total from
// its own server-owned catalogue and promo code list, and ignores any
// pricing values sent by the browser. Keep PROMO_CODES and SHIPPING_FEE
// below in sync with supabase/functions/place-order/index.ts when you
// change either one.

export const SHIPPING_FEE = 100; // flat shipping fee, EGP, applied once per order

export const PROMO_CODES = {
  ZO10: { type: "percentage", value: 10 },
};

// Round to the nearest EGP so discount/total figures never show fractions.
const round = (value) => Math.round(value);

/**
 * Looks up a promo code (case-insensitive). Returns null if it does not exist.
 */
export function findPromoCode(rawCode) {
  const code = (rawCode || "").trim().toUpperCase();
  if (!code) return null;
  return PROMO_CODES[code] ? { code, ...PROMO_CODES[code] } : null;
}

/**
 * Computes the full order summary shown in the checkout sidebar.
 * - items: cart items ({ price, quantity, ... })
 * - appliedPromo: the result of findPromoCode(), or null if none is applied
 */
export function computeOrderSummary(items, appliedPromo) {
  const pricedItems = items.filter((item) => item.price != null);
  const hasUnpricedItems = items.some((item) => item.price == null);

  const subtotal = pricedItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  let discount = 0;
  if (appliedPromo && appliedPromo.type === "percentage" && subtotal > 0) {
    discount = round((subtotal * appliedPromo.value) / 100);
  }
  // A discount can never exceed the subtotal it applies to.
  discount = Math.min(discount, subtotal);

  const shipping = items.length > 0 ? SHIPPING_FEE : 0;

  const total = Math.max(0, subtotal - discount + shipping);

  return { subtotal, discount, shipping, total, hasUnpricedItems };
}
