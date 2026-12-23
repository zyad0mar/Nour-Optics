import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TELEGRAM_CHAT_ID = "1100264791";
const ORDER_LIMIT = 5;
const ORDER_WINDOW_SECONDS = 600;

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
      city: cleanText(rawCustomer?.city, 100),
      address: cleanText(rawCustomer?.address, 500),
      notes: cleanText(rawCustomer?.notes, 1000),
    };

    if (
      !customer.name ||
      !customer.phone ||
      customer.phone.length < 7 ||
      !customer.city ||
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

      seenIds.add(id);
      items.push({
        id,
        name: product.name,
        category: product.category,
        type: product.type,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: customer.name,
        phone: customer.phone,
        city: customer.city,
        address: customer.address,
        notes: customer.notes,
        items,
      })
      .select("id")
      .single();

    if (error) throw error;

    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");

    if (botToken) {
      const itemLines = items
        .map((item) => `• ${item.name} x${item.quantity}`)
        .join("\n");

      const message =
        `🛍️ New Nour Optics Order #${data.id}\n\n` +
        `👤 Customer: ${customer.name}\n` +
        `📞 Phone: ${customer.phone}\n` +
        `🏙️ City: ${customer.city}\n` +
        `📍 Address: ${customer.address}\n` +
        `📝 Notes: ${customer.notes || "-"}\n\n` +
        `🛒 Products:\n${itemLines}`;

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

    return json({ success: true, orderId: data.id });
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
