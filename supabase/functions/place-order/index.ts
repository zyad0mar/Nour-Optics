import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TELEGRAM_CHAT_ID = "1100264791";
const ORDER_LIMIT = 5;
const ORDER_WINDOW_SECONDS = 600;

// Flat shipping fee, EGP, applied once per order. Keep in sync with
// SHIPPING_FEE in src/lib/pricing.js.
const SHIPPING_FEE = 100;

// Server-owned promo codes: the browser only ever sends a code string, never
// a discount amount. Keep in sync with PROMO_CODES in src/lib/pricing.js.
const PROMO_CODES: Record<string, { type: "percentage"; value: number }> = {
  ZO10: { type: "percentage", value: 10 },
};

const EGYPT_GOVERNORATES = new Set([
  "Cairo", "Alexandria", "Giza", "Qalyubia", "Beheira", "Gharbia", "Menoufia",
  "Dakahlia", "Damietta", "Kafr El Sheikh", "Sharqia", "Ismailia", "Port Said",
  "Suez", "North Sinai", "South Sinai", "Fayoum", "Beni Suef", "Minya", "Assiut",
  "Sohag", "Qena", "Luxor", "Aswan", "Red Sea", "New Valley", "Matrouh",
]);

// Server-owned catalogue: never trust product names or prices sent by the browser.
// Keep this list aligned with src/data/products.js when products are added or changed.
const PRODUCT_CATALOG = {
  1: { name: "The Heritage", category: "mens-eyeglasses", type: "Eyeglasses", price: null },
  2: { name: "The Modernist", category: "womens-eyeglasses", type: "Eyeglasses", price: null },
  3: { name: "The Classic Sun", category: "mens-sunglasses", type: "Sunglasses", price: null },
  4: { name: "The Signature", category: "mens-eyeglasses", type: "Eyeglasses", price: null },
  5: { name: "The Elegance", category: "womens-eyeglasses", type: "Eyeglasses", price: null },
  6: { name: "The Avenue", category: "mens-eyeglasses", type: "Eyeglasses", price: null },
  7: { name: "The Riviera", category: "womens-sunglasses", type: "Sunglasses", price: null },
  8: { name: "The Form", category: "mens-eyeglasses", type: "Eyeglasses", price: null },
  9: { name: "The Solstice", category: "womens-sunglasses", type: "Sunglasses", price: null },
  10: { name: "The Muse", category: "womens-eyeglasses", type: "Eyeglasses", price: null },
  11: { name: "The Clubmaster Gold", category: "mens-sunglasses", type: "Sunglasses", price: 2450, variants: ["Black/Gold"] },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ success: false, message: "Method not allowed." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Missing server-side Supabase configuration.");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Hash the source IP with the server-only service key before storing it.
    const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const clientIp =
      req.headers.get("cf-connecting-ip")?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      forwardedFor ||
      `unknown:${req.headers.get("user-agent") || "no-agent"}`;
    const ipHash = await sha256(`${serviceRoleKey}:${clientIp}`);

    const { data: allowed, error: limitError } = await supabase.rpc(
      "consume_order_rate_limit",
      {
        p_ip_hash: ipHash,
        p_limit: ORDER_LIMIT,
        p_window_seconds: ORDER_WINDOW_SECONDS,
      },
    );

    // Fail closed if the rate-limit database check is unavailable.
    if (limitError) {
      console.error("Order rate-limit check failed:", limitError.message);
      return json({
        success: false,
        message: "Ordering is temporarily unavailable. Please try again shortly.",
      }, 503);
    }

    if (allowed !== true) {
      return json({
        success: false,
        message: "Too many order attempts. Please wait a few minutes and try again.",
      }, 429);
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return json({ success: false, message: "Invalid request body." }, 400);
    }

    const rawCustomer = body?.customer;
    const rawItems = body?.items;

    const customer = {
      name: cleanText(rawCustomer?.name, 120),
      phone: cleanText(rawCustomer?.phone, 40),
      email: cleanText(rawCustomer?.email, 254),
      city: cleanText(rawCustomer?.city, 100),
      address: cleanText(rawCustomer?.address, 500),
      notes: cleanText(rawCustomer?.notes, 1000),
    };

    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      return json({ success: false, message: "Invalid email address." }, 400);
    }

    if (
      !customer.name ||
      !customer.phone ||
      customer.phone.length < 7 ||
      !EGYPT_GOVERNORATES.has(customer.city) ||
      !customer.address
    ) {
      return json({ success: false, message: "Missing or invalid order details." }, 400);
    }

    if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 30) {
      return json({ success: false, message: "Invalid order items." }, 400);
    }

    const seenIds = new Set<number>();
    const items = [];

    for (const item of rawItems) {
      const id = Number(item?.id);
      const product = PRODUCT_CATALOG[id as keyof typeof PRODUCT_CATALOG];

      if (
        !Number.isInteger(id) ||
        !product ||
        seenIds.has(id) ||
        !Number.isInteger(item?.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return json({ success: false, message: "Invalid order items." }, 400);
      }

      const selectedVariant = cleanText(item?.selectedVariant, 100);
      const allowedVariants = "variants" in product ? product.variants : [];
      if (selectedVariant && !allowedVariants.includes(selectedVariant)) {
        return json({ success: false, message: "Invalid product variant." }, 400);
      }

      seenIds.add(id);
      items.push({
        id,
        name: product.name,
        category: product.category,
        type: product.type,
        price: product.price,
        quantity: item.quantity,
        selectedVariant: selectedVariant || null,
      });
    }

    // Promo code: only a code string is accepted from the browser. The
    // discount percentage and amount are always looked up and computed here,
    // never taken from the request body.
    const rawPromoCode = body?.promoCode;
    let promoCode: string | null = null;

    if (rawPromoCode != null && rawPromoCode !== "") {
      if (typeof rawPromoCode !== "string" || rawPromoCode.length > 20) {
        return json({ success: false, message: "Invalid promo code." }, 400);
      }
      const candidate = rawPromoCode.trim().toUpperCase();
      if (!PROMO_CODES[candidate]) {
        return json({ success: false, message: "That promo code isn’t valid." }, 400);
      }
      promoCode = candidate;
    }

    // Subtotal only counts items with a real price; "price on request" items
    // (price === null) are excluded from every calculation below.
    const subtotal = items.reduce(
      (sum, item) => sum + (item.price != null ? item.price * item.quantity : 0),
      0,
    );

    let discount = 0;
    if (promoCode) {
      const promo = PROMO_CODES[promoCode];
      if (promo.type === "percentage" && subtotal > 0) {
        discount = Math.round((subtotal * promo.value) / 100);
      }
    }
    // A discount can never exceed its own subtotal, and the final total can
    // never go negative, however it was reached.
    discount = Math.min(discount, subtotal);
    const shipping = items.length > 0 ? SHIPPING_FEE : 0;
    const total = Math.max(0, subtotal - discount + shipping);

    const pricingSummary =
      `Subtotal: ${subtotal} EGP` +
      (promoCode ? ` | Promo: ${promoCode} (-${discount} EGP)` : "") +
      ` | Shipping: ${shipping} EGP | Total: ${total} EGP`;

    // Stored in the existing "notes" column so no database schema change is
    // needed to keep a record of the applied pricing alongside the order.
    const notesWithPricing = [customer.email ? `Email: ${customer.email}` : "", customer.notes, pricingSummary].filter(Boolean).join("\n\n");

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: customer.name,
        phone: customer.phone,
        city: customer.city,
        address: customer.address,
        notes: notesWithPricing,
        items,
      })
      .select("id")
      .single();

    if (error) throw error;

    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");

    if (botToken) {
      const itemLines = items
        .map((item) => `• ${item.name}${item.selectedVariant ? ` (${item.selectedVariant})` : ""} x${item.quantity}`)
        .join("\n");

      const message =
        `🛍️ New Nour Optics Order #${data.id}\n\n` +
        `👤 Customer: ${customer.name}\n` +
        `📞 Phone: ${customer.phone}\n` +
        (customer.email ? `✉️ Email: ${customer.email}\n` : "") +
        `🏙️ Governorate: ${customer.city}\n` +
        `📍 Address: ${customer.address}\n` +
        `📝 Notes: ${customer.notes || "-"}\n\n` +
        `🛒 Products:\n${itemLines}\n\n` +
        `💰 Subtotal: ${subtotal} EGP\n` +
        (promoCode ? `🏷️ Promo ${promoCode}: -${discount} EGP\n` : "") +
        `🚚 Shipping: ${shipping} EGP\n` +
        `➡️ Total: ${total} EGP`;

      try {
        const response = await fetch(
          `https://api.telegram.org/bot${botToken}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: message }),
          },
        );

        if (!response.ok) {
          console.error("Telegram notification failed:", await response.text());
        }
      } catch (telegramError) {
        console.error("Telegram error:", telegramError);
      }
    }

    return json({
      success: true,
      orderId: data.id,
      pricing: { subtotal, discount, shipping, total, promoCode },
    });
  } catch (error) {
    console.error("Order submission failed:", error);
    return json({
      success: false,
      message: "We could not submit your order. Please try again.",
    }, 500);
  }
});

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}
