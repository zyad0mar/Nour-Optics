import { useEffect, useState } from "react";
import { Menu, X, ShoppingBag, ChevronDown } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { useCartFeedback } from "../../context/CartFeedbackContext.jsx";
import { categories } from "../../data/categories.js";

const links = [["Home", "home"], ["About", "about"]];

export default function Header({ page, navigate, onOpenCart }) {
  const [open, setOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [bumping, setBumping] = useState(false);
  const { itemCount } = useCart();
  const { cartIconRef, cartBumpKey } = useCartFeedback();

  const go = (target, parameter = null) => {
    navigate(target, parameter);
    setOpen(false);
    setCollectionsOpen(false);
  };

  useEffect(() => {
    if (cartBumpKey === 0) return;
    setBumping(true);
    const timer = setTimeout(() => setBumping(false), 500);
    return () => clearTimeout(timer);
  }, [cartBumpKey]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button className="brand" onClick={() => go("home")} aria-label="Nour Optics home">
          <span className="brand-name">NOUR<span>OPTICS</span></span>
        </button>

        <div className="header-right">
          <button className="menu-toggle" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>

          <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
            {links.slice(0, 2).map(([label, target]) => (
              <button key={target} className={page === target ? "nav-link active" : "nav-link"} onClick={() => go(target)}>{label}</button>
            ))}

            <div className={`collections-nav ${collectionsOpen ? "is-expanded" : ""}`}>
              <button
                type="button"
                className={page === "collections" ? "nav-link active collections-trigger" : "nav-link collections-trigger"}
                onClick={() => {
                  if (window.matchMedia("(max-width: 650px)").matches) {
                    setCollectionsOpen((value) => !value);
                  } else {
                    go("collections");
                  }
                }}
                aria-expanded={collectionsOpen}
                aria-haspopup="true"
              >
                Collection <ChevronDown size={14} />
              </button>
              <div className="collections-dropdown">
                {categories.map((category) => (
                  <button key={category.id} type="button" onClick={() => go("collections", category.id)}>
                    {category.label}
                  </button>
                ))}
              </div>
            </div>

            <button className={page === "services" ? "nav-link active" : "nav-link"} onClick={() => go("services")}>Service</button>
            <button className={page === "contact" ? "nav-link active" : "nav-link"} onClick={() => go("contact")}>Contact</button>
          </nav>

          {/* Kept outside .main-nav so the cart icon stays visible on mobile
              (including Android) even while the hamburger menu is collapsed. */}
          <button className={bumping ? "cart-nav cart-bump" : "cart-nav"} onClick={() => { setOpen(false); onOpenCart?.(); }} ref={cartIconRef} aria-label={`Cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}>
            <ShoppingBag size={17} /> <span className="cart-label">Cart</span> <span>{itemCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
