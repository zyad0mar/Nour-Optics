# Nour Optics

## Run locally

1. Install Node.js LTS.
2. Keep your local Supabase browser credentials in `.env.local`.
3. Run `npm install`.
4. Run `npm run dev`.

The checked-in `.env.example` documents the same Vite variable names. Only a browser-safe Supabase publishable/anon key belongs in a `VITE_` variable. Never put a `service_role` key, Telegram bot token, or other server secret in `.env.local`, `.env.example`, or browser-side code.

## Manual product management

The storefront catalogue is maintained in `src/data/products.js`. Add, edit, or remove products there; there is no fixed ten-product limit. Category labels and IDs are maintained in `src/data/categories.js`.

Place local product images under `public/images/products/` and reference them with paths beginning `/images/`. The five category folders are already prepared.

See [PRODUCTS_GUIDE.md](./PRODUCTS_GUIDE.md) for examples and all editable product fields.

## Existing integrations

- Supabase is used by the existing checkout flow to submit orders.
- The existing `place-order` Edge Function stores orders and sends the existing Telegram notification when the required server-side secrets are configured.
- This refactor does not change the Supabase schema, Edge Function, RLS policies, Telegram integration, or order payload.
- The product catalogue in this project is local JavaScript data, not a Supabase products table.

## Build

Run `npm run build` to create the production build in `dist/`.
