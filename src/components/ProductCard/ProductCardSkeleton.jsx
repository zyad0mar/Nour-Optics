// Placeholder matching ProductCard's own markup/classes (product-card,
// product-image-wrap, product-card-info, quick-add sizing), so a grid of
// these takes up exactly the space the real cards will, and swapping one
// for the other causes no layout shift.
export default function ProductCardSkeleton() {
  return (
    <article className="product-card skeleton-card" aria-hidden="true">
      <div className="product-image-wrap"><div className="image-skeleton" /></div>
      <div className="product-card-info">
        <div className="product-card-text">
          <span className="skeleton-block skeleton-category" />
          <span className="skeleton-block skeleton-title" />
        </div>
        <span className="skeleton-block skeleton-price" />
      </div>
      <span className="skeleton-block skeleton-button" />
    </article>
  );
}
