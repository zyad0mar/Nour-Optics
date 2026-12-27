import { useEffect, useState } from "react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { getCategoryLabel } from "../../data/categories.js";

const money = value => value == null ? "Price on request" : `${Number(value).toLocaleString("en-EG")} EGP`;

export default function CartDrawer({ open, onClose, navigate }) {
  const { items, itemCount, updateQuantity, removeItem, summary, appliedCode, appliedPromo, promoMessage, applyPromoCode, removePromoCode } = useCart();
  const [promoInput, setPromoInput] = useState("");

  useEffect(() => { if (appliedCode) setPromoInput(""); }, [appliedCode]);

  const submitPromo = () => {
    const result = applyPromoCode(promoInput);
    if (result.ok) setPromoInput("");
  };

  const clearPromo = () => {
    removePromoCode();
    setPromoInput("");
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = event => { if (event.key === "Escape") onClose(); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return <div className="cart-drawer-layer" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="cart-drawer-header">
        <div><span className="eyebrow">YOUR SELECTION</span><h2>Your bag <small>({itemCount})</small></h2></div>
        <button className="cart-drawer-close" onClick={onClose} aria-label="Close cart"><X size={20}/></button>
      </div>
      {items.length ? <>
        <div className="cart-drawer-items">
          {items.map(item => <article className="cart-drawer-item" key={item.id}>
            <div className="cart-drawer-thumb"><img src={item.images?.[0]} alt={item.name} onError={event => { event.currentTarget.style.display = "none"; }}/></div>
            <div className="cart-drawer-info">
              <b>{item.name}</b>
              <span>{item.selectedVariant || item.colors?.[0] || getCategoryLabel(item.category)}</span>
              <strong>{money(item.price)}</strong>
              <span className="cart-drawer-line-total">Line total: {item.price == null ? "—" : money(Number(item.price) * item.quantity)}</span>
              <div className="cart-drawer-controls">
                <div className="quantity quantity-sm">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${item.name}`}><Minus size={12}/></button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.name}`}><Plus size={12}/></button>
                </div>
                <button className="cart-drawer-remove" onClick={() => removeItem(item.id)}><Trash2 size={13}/> Remove</button>
              </div>
            </div>
          </article>)}
        </div>
        <div className="cart-drawer-footer">
          <div className="cart-drawer-promo">
            <span className="eyebrow">PROMO CODE</span>
            {appliedCode && <div className="promo-applied">
              <span><b>{appliedCode}</b> applied · {appliedPromo?.value}% off</span>
              <button type="button" onClick={clearPromo}>Remove code</button>
            </div>}
            <div className="promo-form">
              <input type="text" value={promoInput} onChange={event => setPromoInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter") submitPromo(); }} placeholder="Enter promo code" maxLength="20" aria-label="Promo code" />
              <button type="button" className="button button-outline promo-apply" onClick={submitPromo} disabled={!promoInput.trim()}>Apply</button>
            </div>
            {promoMessage && <p className={`promo-message ${appliedCode && !promoMessage.startsWith("A promo code") ? "promo-message-ok" : "promo-message-error"}`} role="status">{promoMessage}</p>}
          </div>
          <div className="cart-drawer-breakdown">
            <div className="cart-drawer-subtotal"><span>Subtotal</span><b>{money(summary.subtotal)}</b></div>
            {summary.discount > 0 && <div className="cart-drawer-subtotal cart-drawer-discount"><span>Discount ({appliedCode} · {appliedPromo?.value}%)</span><b>−{money(summary.discount)}</b></div>}
            <div className="cart-drawer-subtotal"><span>Shipping</span><b>{money(summary.shipping)}</b></div>
            <div className="cart-drawer-subtotal cart-drawer-total"><span>Total</span><b>{money(summary.total)}</b></div>
          </div>
          <p>Shipping and discounts are calculated once per order.</p>
          <button className="button button-dark" onClick={() => { onClose(); navigate("checkout"); }}>Proceed to checkout</button>
          <button className="cart-drawer-continue" onClick={onClose}>Continue shopping</button>
        </div>
      </> : <div className="cart-drawer-empty"><p>Your bag is currently empty.</p><button className="button button-dark" onClick={() => { onClose(); navigate("collections"); }}>Explore collections</button></div>}
    </aside>
  </div>;
}
