import { memo, useRef, useState } from "react";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { useCartFeedback } from "../../context/CartFeedbackContext.jsx";
import { getCategoryLabel } from "../../data/categories.js";

const formatPrice = price => price == null || price === ""
  ? "Price on request"
  : `${Number(price).toLocaleString("en-EG")} EGP`;

function ProductCard({ product, onSelect }) {
  const [failed, setFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();
  const { celebrateAdd } = useCartFeedback();
  const imageWrapRef = useRef(null);
  const addedTimerRef = useRef(null);
  const hasImage = Boolean(!failed && product.images?.[0]);

  const handleQuickAdd = () => {
    if (product.available === false) return;
    addItem(product);
    celebrateAdd({ originEl: imageWrapRef.current });
    setJustAdded(true);
    clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="product-card">
      <button className="product-card-open" onClick={() => onSelect(product.id)} aria-label={`View ${product.name}`}>
        <div className="product-image-wrap" ref={imageWrapRef}>
          {hasImage && (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className={imageLoaded ? "is-loaded" : ""}
              onLoad={() => setImageLoaded(true)}
              onError={() => setFailed(true)}
            />
          )}
          {hasImage && !imageLoaded && <div className="image-skeleton" aria-hidden="true" />}
          {!hasImage && <div className="product-placeholder"><span>NO<span>UR</span></span><small>{product.type || "EYEWEAR"}</small></div>}
          {product.featured && <span className="product-badge">Featured</span>}
          <span className="product-open"><ArrowUpRight size={18}/></span>
        </div>
        <div className="product-card-info">
          <div className="product-card-text"><span className="product-category">{getCategoryLabel(product.category)} · {product.type}</span><h3>{product.name}</h3></div>
          <span className="product-price">{formatPrice(product.price)}</span>
        </div>
      </button>
      <button className={justAdded ? "quick-add added" : "quick-add"} onClick={handleQuickAdd} disabled={justAdded || product.available === false}>
        {product.available === false ? "Unavailable" : justAdded ? <><Check size={15}/> Added</> : <><Plus size={15}/> Add to cart</>}
      </button>
    </article>
  );
}

export default memo(ProductCard);
