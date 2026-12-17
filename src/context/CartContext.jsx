import { createContext, useContext, useEffect, useMemo, useState } from "react";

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Could not save the cart:", error);
    }
  }, [items]);

  const addItem = (product, quantity = 1) => {
    const amount = Math.max(1, Math.min(20, Number(quantity) || 1));
    setItems(current => {
      const existing = current.find(item => item.id === product.id);
      if (existing) {
        return current.map(item => item.id === product.id
          ? { ...item, quantity: Math.min(20, item.quantity + amount) }
          : item);
      }
      return [...current, { ...product, quantity: amount }];
    });
  };

  const updateQuantity = (id, quantity) => {
    const amount = Math.max(0, Math.min(20, Number(quantity) || 0));
    setItems(current => amount === 0
      ? current.filter(item => item.id !== id)
      : current.map(item => item.id === id ? { ...item, quantity: amount } : item));
  };

  const removeItem = id => setItems(current => current.filter(item => item.id !== id));
  const clearCart = () => setItems([]);

  const { itemCount, total } = useMemo(() => ({
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0)
  }), [items]);

  const value = useMemo(() => ({
    items, addItem, updateQuantity, removeItem, clearCart, itemCount, total
  }), [items, itemCount, total]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
