import { useRef, useState } from "react";
import { useCart } from "../../context/CartContext.jsx";
import { useCartFeedback } from "../../context/CartFeedbackContext.jsx";
import { getCategoryLabel } from "../../data/categories.js";

export default function ProductDetails({ product, navigate }) {
  const [image, setImage] = useState(0);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(product?.colors?.[0] || "");
  const imageContainerRef = useRef(null);
  const { addItem } = useCart();
  const { celebrateAdd } = useCartFeedback();

  if (!product) {
    return <main className="container section-pad">Product not found.</main>;
  }

  const images = product.images?.length ? product.images : [];

  const price =
    product.price == null
      ? "Price on request"
      : `${Number(product.price).toLocaleString("en-EG")} EGP`;

  const changeImage = (direction) => {
    setImage((current) => (current + direction + images.length) % images.length);
    setFailed(false);
  };

  return (
    <main className="container section-pad detail-grid">
      <div>
        <div className="detail-image" ref={imageContainerRef}>
          {images[image] && !failed ? (
            <img
              key={images[image]}
              src={images[image]}
              alt={product.name}
              className="product-main-image"
              onError={() => setFailed(true)}
            />
          ) : (
            <div className="product-placeholder">
              <span>
                NO<span>UR</span>
              </span>
              <small>{product.type || "EYEWEAR"}</small>
            </div>
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="image-arrow image-arrow-left"
                onClick={() => changeImage(-1)}
                aria-label="Previous image"
              >
                &#10094;
              </button>

              <button
                type="button"
                className="image-arrow image-arrow-right"
                onClick={() => changeImage(1)}
                aria-label="Next image"
              >
                &#10095;
              </button>
            </>
          )}
        </div>
      </div>

      <div>
        <span className="eyebrow">
          {getCategoryLabel(product.category)} · {product.type}
        </span>

        <h1>{product.name}</h1>

        <p>{product.description}</p>

        {product.specifications?.length > 0 && (
          <ul className="product-specifications">
            {product.specifications.map((specification, index) => <li key={`${specification.label || "spec"}-${index}`}><span>{specification.label || "Details"}</span><b>{specification.value ?? specification}</b></li>)}
          </ul>
        )}
        {product.colors?.length > 0 && <div className="product-variant-picker"><b>Color:</b><div>{product.colors.map(color => <button type="button" key={color} className={selectedVariant === color ? "variant-chip is-selected" : "variant-chip"} onClick={() => setSelectedVariant(color)} aria-pressed={selectedVariant === color}>{color}</button>)}</div></div>}
        {product.sizes?.length > 0 && <p className="product-options"><b>Sizes:</b> {product.sizes.join(", ")}</p>}

        <p className="detail-price">
          {price}
          {product.price != null && product.previousPrice != null && Number(product.previousPrice) > Number(product.price) && (
            <del className="detail-previous-price">{Number(product.previousPrice).toLocaleString("en-EG")} EGP</del>
          )}
        </p>

        <button
          className="button button-dark"
          disabled={adding || product.available === false}
          onClick={() => {
            addItem(product, 1, selectedVariant);
            celebrateAdd({ originEl: imageContainerRef.current });
            setAdding(true);
            // Keep the customer on the product page; the cart opens manually.
            setTimeout(() => setAdding(false), 900);
          }}
        >
          {adding ? "Added to cart" : "Add to cart"}
        </button>
      </div>
    </main>
  );
}