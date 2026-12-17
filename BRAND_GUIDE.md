# Nour Optics

- Identity: calm, considered eyewear retail with a premium, confident edge.
- Palette (deep navy blue identity):
  - Primary navy `#14263D`.
  - Secondary navy `#1D3B5F`.
  - Deepest navy `#0B1826`.
  - Complementary blue `#4F7CAD` and light blue `#7FA8D8`.
  - Warm white / ivory `#F8F9FB` and white `#FFFFFF`.
  - Subtle accent `#B8923F`.
- All design tokens live in `src/styles/variables.css` and are consumed by `src/styles/global.css`.
- Typography: DM Sans for interface text and Playfair Display for editorial headings and the wordmark.
- Layout: retain the existing spacing, card shapes, responsive grids, and restrained hover motion.
- Avoid loud gradients, decorative clutter, neon colors, and oversized UI elements.
- The homepage hero uses a lightweight glasses-only animation in `src/components/AnimatedLogo/AnimatedLogo.jsx`; the supplied raster logo is no longer displayed.
- Product data is managed in `src/data/products.js`; category IDs and labels are managed in `src/data/categories.js`.
