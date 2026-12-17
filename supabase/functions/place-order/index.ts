import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TELEGRAM_CHAT_ID = "1100264791";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ success: false, message: "Method not allowed." }, 405);
  }

  try {
    const body = await req.json();
    const customer = body?.customer;
    const items = body?.items;

    if (
      !customer?.name ||
      !customer?.phone ||
      !customer?.city ||
      !customer?.address ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return json({ success: false, message: "Missing required order details." }, 400);
    }

    if (
      items.length > 30 ||
      items.some(
        (item: any) =>
          !item.name ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 20
      )
    ) {
      return json({ success: false, message: "Invalid order items." }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: String(customer.name).slice(0, 120),
        phone: String(customer.phone).slice(0, 40),
        city: String(customer.city).slice(0, 100),
        address: String(customer.address).slice(0, 500),
        notes: String(customer.notes || "").slice(0, 1000),
        items,
      })
      .select("id")
      .single();

    if (error) throw error;

    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");

    if (botToken) {
      const itemLines = items
        .map((item: any) => `• ${item.name} x${item.quantity}`)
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
            body: JSON.stringify({
              chat_id: TELEGRAM_CHAT_ID,
              text: message,
            }),
          }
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
    console.error(error);
    return json({
      success: false,
      message: "We could not submit your order. Please try again.",
    }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}