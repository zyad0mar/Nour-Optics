import { ArrowRight, Eye, Glasses, Sun, Contact } from "lucide-react";
import ProductCard from "../../components/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/ProductCard/ProductCardSkeleton.jsx";
import SectionTitle from "../../components/SectionTitle/SectionTitle.jsx";
import AnimatedLogo from "../../components/AnimatedLogo/AnimatedLogo.jsx";
import { useBriefLoading } from "../../lib/useBriefLoading.js";

const serviceItems = [
  { icon: Glasses, title: "Prescription eyewear", text: "Frames selected for everyday comfort and personal style." },
  { icon: Sun, title: "Sunglasses", text: "A considered range for clear, comfortable days outdoors." },
  { icon: Contact, title: "Contact lenses", text: "Lens options and guidance to help find the right fit." },
  { icon: Eye, title: "Lens guidance", text: "Support in choosing lenses for your prescription and routine." }
];

export default function Home({ products, navigate, onSelect }) {
  const featured = products.filter(product => product.featured && product.available !== false).slice(0, 6);
  const loading = useBriefLoading([]);
  return <>
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">NOUR OPTICS · EVERYDAY EYEWEAR</span>
          <h1>A clearer view.<br/><em>A style of your own.</em></h1>
          <p>Explore thoughtfully selected frames, sunglasses and optical essentials, with personal guidance at every step.</p>
          <button className="button button-dark" onClick={() => navigate("collections")}>Explore the collection <ArrowRight size={17}/></button>
        </div>
        <div className="hero-art">
          <AnimatedLogo />
        </div>
      </div>
    </section>

    <section className="container section-pad">
      <SectionTitle eyebrow="A CAREFULLY CHOSEN EDIT" title="Frames for the way you see." description="Find an everyday pair, a new favourite for sunny days, or lenses suited to your needs."/>
      {loading
        ? <div className="product-grid">{Array.from({ length: 6 }, (_, index) => <ProductCardSkeleton key={index}/>)}</div>
        : featured.length > 0
          ? <div className="product-grid">{featured.map(product => <ProductCard key={product.id} product={product} onSelect={onSelect}/>)}</div>
          : <p className="empty-state">Our featured collection is being prepared.</p>}
      <div className="center"><button className="button button-outline" onClick={() => navigate("collections")}>View all products</button></div>
    </section>

    <section className="section-pad soft-bg">
      <div className="container">
        <SectionTitle eyebrow="WHAT WE OFFER" title="Good vision, thoughtful care." description="A little help choosing the right eyewear makes all the difference."/>
        <div className="service-grid">{serviceItems.map(({icon:Icon,title,text}) =>
          <article className="service-card" key={title}><Icon size={24}/><h3>{title}</h3><p>{text}</p></article>
        )}</div>
        <div className="center"><button className="button button-outline" onClick={() => navigate("services")}>Discover our services</button></div>
      </div>
    </section>
  </>;
}
