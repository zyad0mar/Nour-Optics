# Managing Nour Optics products manually

You can manage the catalogue directly in VS Code. The current storefront catalogue is local code data; Supabase is used by the existing checkout flow for orders, not for the product catalogue.

## Add a product

1. Put the product image(s) in the matching folder under `public/images/products/`.
2. Open `src/data/products.js`.
3. Add a new object to the `products` array. Do not use an ID that already exists.
4. Set `category` to one of the five IDs below.
5. Save the file. Vite refreshes the local site automatically.

Example:

```js
{
  id: 11,
  name: "The New Frame",
  price: 1450,
  previousPrice: null,
  category: "womens-sunglasses",
  type: "Sunglasses",
  description: "A short product description.",
  images: [
    "/images/products/womens-sunglasses/new-frame-1.webp",
    "/images/products/womens-sunglasses/new-frame-2.webp"
  ],
  specifications: [
    { label: "Frame material", value: "Acetate" },
    { label: "Frame shape", value: "Cat-eye" }
  ],
  colors: ["Black", "Brown"],
  sizes: ["Medium"],
  featured: true,
  available: true
}
```

## The five category IDs

- `womens-sunglasses` — Women's Sunglasses
- `mens-sunglasses` — Men's Sunglasses
- `womens-eyeglasses` — Women's Eyeglasses
- `mens-eyeglasses` — Men's Eyeglasses
- `kids` — Kids' Collection

## Edit or remove products

- Edit any field directly in the product object.
- Set `featured: true` to show the product in the homepage featured section (the homepage displays up to six featured products).
- Set `available: false` to hide the product from the storefront without deleting its record.
- To permanently remove a product from the catalogue, remove its object from the array. This does not delete old order snapshots stored in Supabase.

## Product images

Use WebP where practical. A good starting point for product photography is around 1200 × 1200 pixels at 80–85% quality. Keep the original high-resolution image in a separate backup folder outside `public` if you need it later. The browser loads the image files from the deployed website, so very large originals increase deployment size and page loading time.

The image paths are root-relative and must start with `/images/`. Example: `/images/products/kids/kids-frame-01.webp`.

## Product details fields

- `id`: unique numeric product ID
- `name`: product name
- `price`: current price, or `null` to show “Price on request”
- `previousPrice`: optional previous price
- `category`: one of the five category IDs
- `type`: display type such as `Sunglasses` or `Eyeglasses`
- `description`: product description
- `images`: image paths; first image is the main image
- `specifications`: optional array of `{ label, value }` entries
- `colors`: optional array of color names
- `sizes`: optional array of sizes
- `featured`: whether to include it in the homepage featured products
- `available`: set to `false` to hide it from the storefront

The collection page automatically lists every available product and paginates the results; there is no fixed ten-product limit.
