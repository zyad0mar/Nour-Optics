// Store categories are managed here. Keep these slugs consistent with products.js.
export const categories = [
  { id: "womens-sunglasses", label: "Women's Sunglasses" },
  { id: "mens-sunglasses", label: "Men's Sunglasses" },
  { id: "womens-eyeglasses", label: "Women's Eyeglasses" },
  { id: "mens-eyeglasses", label: "Men's Eyeglasses" },
  { id: "kids", label: "Kids' Collection" },
];

export const getCategoryLabel = (id) =>
  categories.find((category) => category.id === id)?.label || "Eyewear";
