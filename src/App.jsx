import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "./components/Header/Header.jsx";
import Footer from "./components/Footer/Footer.jsx";
import Home from "./pages/Home/Home.jsx";
import Collections from "./pages/Collections/Collections.jsx";
import ProductDetails from "./pages/ProductDetails/ProductDetails.jsx";
import Cart from "./pages/Cart/Cart.jsx";
import Checkout from "./pages/Checkout/Checkout.jsx";
import { InfoPage } from "./pages/Info.jsx";
import { products } from "./data/products.js";
import Intro from "./components/Intro/Intro.jsx";
import CartDrawer from "./components/CartDrawer/CartDrawer.jsx";

function getRoute() {
  const [page, parameter] = window.location.hash.replace(/^#\/?/, "").split("/");
  return {
    page: page || "home",
    parameter: parameter || null,
    id: page === "product" && parameter ? Number(parameter) : null,
  };
}

export default function App() {
  const [route,setRoute] = useState(getRoute);
  const [introVisible, setIntroVisible] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setIntroVisible(false), reducedMotion ? 250 : 3100);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    const change = () => setRoute(getRoute());
    window.addEventListener("hashchange",change);
    return () => window.removeEventListener("hashchange",change);
  }, []);

  const navigate = useCallback((page, parameter = null) => {
    window.location.hash = parameter == null ? `#/${page}` : `#/${page}/${parameter}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  const selectProduct = useCallback(id => navigate("product",id), [navigate]);

  const selected = useMemo(
    () => products.find((product) => product.id === route.id && product.available !== false),
    [route.id]
  );

  let view;
  switch(route.page) {
    case "collections": view = <Collections products={products} onSelect={selectProduct} initialCategory={route.parameter || "all"} />; break;
    case "product": view = <ProductDetails product={selected} navigate={navigate}/>; break;
    case "cart": view = <Cart navigate={navigate}/>; break;
    case "checkout": view = <Checkout navigate={navigate}/>; break;
    case "about":
    case "services":
    case "contact": view = <InfoPage type={route.page}/>; break;
    default: view = <Home products={products} navigate={navigate} onSelect={selectProduct}/>;
  }

  return <>
    {introVisible && <Intro />}
    <div className={introVisible ? "site-shell site-shell-intro" : "site-shell site-shell-ready"}>
      <Header page={route.page} navigate={navigate} onOpenCart={() => setCartOpen(true)}/>
      <div key={`${route.page}-${route.id ?? ""}-${route.parameter ?? ""}`}>{view}</div>
      <Footer navigate={navigate}/>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} navigate={navigate}/>
    </div>
  </>;
}
