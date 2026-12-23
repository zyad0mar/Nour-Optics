# Nour Optics – Intro & Security Update

## What changed
- The intro artwork still draws in the center as before.
- At the end, it contracts into a small shaded sphere, travels toward the header wordmark, and fades.
- The intro remains centered on desktop, tablets, and phones. The storefront's existing design and colors are not changed.
- The order endpoint now applies a server-side limit of 5 accepted attempts per IP in a 10-minute window.
- The endpoint validates customer fields and product IDs/quantities on the server, and rebuilds product names/categories/types from a server-owned catalogue. Browser-supplied names and prices are ignored.
- Rate-limit identifiers are stored as salted hashes, not raw IP addresses.
- The new archive intentionally excludes `.env.local`.

## Apply the security update in Supabase
Do these steps in order so checkout keeps working:

1. Open the Supabase project for Nour Optics, then open **SQL Editor**.
2. Run the complete `supabase/schema.sql` file from this update. It is safe to run against the existing `orders` table; it adds the rate-limit table and RPC function.
3. From the project folder, deploy the updated Edge Function:
   `supabase functions deploy place-order`
4. Keep the existing server-side secrets configured in Supabase:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `TELEGRAM_BOT_TOKEN` (if Telegram order notifications are enabled)

Do not put `SUPABASE_SERVICE_ROLE_KEY` or `TELEGRAM_BOT_TOKEN` in any `VITE_` variable or frontend file. The browser's `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are public client configuration; the anon/publishable key is expected to be visible, and its access must remain protected by correct RLS policies.

## Important catalogue note
The Edge Function now accepts the 10 products currently listed in `src/data/products.js`. If a product is added, removed, renamed, or given a real price, update `PRODUCT_CATALOG` in `supabase/functions/place-order/index.ts` to match before accepting orders for it. Prices sent by the browser are never trusted.

## Rate-limit behavior
A source IP can submit up to 5 order attempts in 10 minutes. Further attempts receive HTTP 429 until the window expires. Customers sharing one public network may share the same limit. This is an abuse-control layer, not a guarantee that the whole website can never be attacked.

## Quick checks after deployment
- Open the site on a phone and desktop: intro should begin centered and end with the sphere traveling to the header wordmark.
- Submit one normal test order and confirm it appears in the Supabase `orders` table and the Telegram bot (if enabled).
- Confirm repeated attempts from the same network eventually receive the temporary rate-limit message.
- Never test by exposing or pasting server secrets into chat, frontend code, or GitHub.
