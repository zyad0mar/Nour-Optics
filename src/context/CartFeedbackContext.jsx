import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { playAddToCartSound } from "../lib/sound.js";

const CartFeedbackContext = createContext(null);
const SOUND_STORAGE_KEY = "nour-optics-sound-enabled";
const DEFAULT_MESSAGE = "تمت إضافة المنتج إلى السلة بنجاح";
const FLIGHT_DURATION = 620;
const TOAST_DURATION = 1300;

function readSoundPreference() {
  try {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY);
    return saved === null ? true : saved === "true";
  } catch {
    return true;
  }
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Provides a lightweight, purely-presentational layer on top of the cart:
 * a success toast, a small flying arrow indicator toward the cart icon, a cart
 * bounce, and an optional confirmation sound. It never reads or mutates cart
 * state itself (see CartContext for that), so existing cart logic is untouched.
 */
export function CartFeedbackProvider({ children }) {
  const cartIconRef = useRef(null);
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference);
  const [toast, setToast] = useState(null);
  const [flights, setFlights] = useState([]);
  const [cartBumpKey, setCartBumpKey] = useState(0);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch (error) {
      console.error("Could not save the sound preference:", error);
    }
  }, [soundEnabled]);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const toggleSound = useCallback(() => setSoundEnabled(current => !current), []);

  const bumpCart = useCallback(() => setCartBumpKey(current => current + 1), []);

  const showToast = useCallback((message) => {
    clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message: message || DEFAULT_MESSAGE });
    toastTimerRef.current = setTimeout(() => setToast(null), TOAST_DURATION);
  }, []);

  /**
   * Announces a successful add-to-cart with a lightweight arrow indicator,
   * cart bounce, success toast, and the existing confirmation sound.
   * originEl: the product area the arrow starts from (optional).
   * message: toast text override (optional).
   */
  const celebrateAdd = useCallback(({ originEl, message } = {}) => {
    const endRect = cartIconRef.current?.getBoundingClientRect();
    // On mobile the cart icon lives inside the closed hamburger menu and has
    // no visible position (width/height of 0); skip the flight in that case
    // rather than animating toward an invisible point.
    const cartIconVisible = endRect && endRect.width > 0 && endRect.height > 0;
    const canFly = Boolean(originEl) && cartIconVisible && !prefersReducedMotion();
    if (canFly) {
      const startRect = originEl.getBoundingClientRect();
      const id = `${Date.now()}-${Math.random()}`;
      const flight = {
        id,
        style: {
          "--start-x": `${startRect.left + startRect.width / 2}px`,
          "--start-y": `${startRect.top + startRect.height / 2}px`,
          "--dx": `${endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2)}px`,
          "--dy": `${endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2)}px`
        }
      };
      setFlights(current => [...current, flight]);
      setTimeout(() => {
        setFlights(current => current.filter(item => item.id !== id));
        bumpCart();
      }, FLIGHT_DURATION);
    } else {
      bumpCart();
    }

    showToast(message);
    if (soundEnabled) playAddToCartSound();
  }, [bumpCart, showToast, soundEnabled]);

  const value = useMemo(() => ({
    cartIconRef, celebrateAdd, soundEnabled, toggleSound, cartBumpKey
  }), [celebrateAdd, soundEnabled, toggleSound, cartBumpKey]);

  return (
    <CartFeedbackContext.Provider value={value}>
      {children}
      <div className="cart-toast-layer">
        {toast && (
          <div className="cart-toast" role="status" aria-live="polite" lang="ar" dir="rtl" key={toast.id}>
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
        )}
        {flights.map(flight => (
          <div className="fly-item" style={flight.style} key={flight.id} aria-hidden="true">
            <ArrowUpRight size={23} strokeWidth={2.5} />
          </div>
        ))}
      </div>
    </CartFeedbackContext.Provider>
  );
}

export function useCartFeedback() {
  const context = useContext(CartFeedbackContext);
  if (!context) throw new Error("useCartFeedback must be used inside CartFeedbackProvider");
  return context;
}
