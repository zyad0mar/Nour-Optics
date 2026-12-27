import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { computeOrderSummary, findPromoCode } from "../lib/pricing.js";

const CartContext = createContext(null);
const STORAGE_KEY = "nour-optics-cart";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => item && item.id != null && Number.isInteger(item.quantity) && item.quantity > 0);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  const [appliedCode, setAppliedCode] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Could not save the cart:", error);
    }
  }, [items]);

  const addItem = (product, quantity = 1, selectedVariant = "") => {
    const amount = Math.max(1, Math.min(20, Number(quantity) || 1));
    setItems(current => {
      const existing = current.find(item => item.id === product.id);
      if (existing) {
        return current.map(item => item.id === product.id
          ? { ...item, selectedVariant: selectedVariant || item.selectedVariant || "", quantity: Math.min(20, item.quantity + amount) }
          : item);
      }
      return [...current, { ...product, selectedVariant: selectedVariant || product.colors?.[0] || "", quantity: amount }];
    });
  };

  const updateQuantity = (id, quantity) => {
    const amount = Math.max(0, Math.min(20, Number(quantity) || 0));
    setItems(current => amount === 0
      ? current.filter(item => item.id !== id)
      : current.map(item => item.id === id ? { ...item, quantity: amount } : item));
  };

  const removeItem = id => setItems(current => current.filter(item => item.id !== id));
  const clearCart = () => { setItems([]); setAppliedCode(null); setPromoMessage(""); };

  const { itemCount, total } = useMemo(() => ({
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0)
  }), [items]);

  const appliedPromo = useMemo(() => appliedCode ? findPromoCode(appliedCode) : null, [appliedCode]);
  const summary = useMemo(() => computeOrderSummary(items, appliedPromo), [items, appliedPromo]);

  const applyPromoCode = rawCode => {
    if (appliedCode) {
      setPromoMessage("A promo code is already applied. Please remove the current code before applying another one.");
      return { ok: false, reason: "already-applied" };
    }
    const match = findPromoCode(rawCode);
    if (!match) {
      setPromoMessage("That promo code isn’t valid.");
      return { ok: false, reason: "invalid" };
    }
    if (!summary.subtotal) {
      setPromoMessage("This code applies to priced items only.");
      return { ok: false, reason: "unpriced" };
    }
    setAppliedCode(match.code);
    setPromoMessage(`Code ${match.code} applied — ${match.value}% off.`);
    return { ok: true, code: match.code, value: match.value };
  };

  const removePromoCode = () => { setAppliedCode(null); setPromoMessage(""); };

  const value = useMemo(() => ({
    items, addItem, updateQuantity, removeItem, clearCart, itemCount, total,
    appliedCode, appliedPromo, summary, promoMessage, applyPromoCode, removePromoCode
  }), [items, itemCount, total, appliedCode, appliedPromo, summary, promoMessage]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
