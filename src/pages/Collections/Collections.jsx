import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "../../components/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/ProductCard/ProductCardSkeleton.jsx";
import { categories } from "../../data/categories.js";
import { useBriefLoading } from "../../lib/useBriefLoading.js";

const PAGE_SIZE = 6;

export default function Collections({ products, onSelect, initialCategory = "all" }) {
  const [category, setCategory] = useState(initialCategory || "all");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const list = products.filter((product) => product.available !== false);
    const filtered = category === "all" ? [...list] : list.filter((product) => product.category === category);
    if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "price-low") filtered.sort((a, b) => (Number(a.price) || Infinity) - (Number(b.price) || Infinity));
    else filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return filtered;
  }, [products, category, sort]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const loading = useBriefLoading([category, sort, currentPage]);

  const changeCategory = (value) => { setCategory(value); setPage(1); };
  const changeSort = (value) => { setSort(value); setPage(1); };

  return (
    <main className="container section-pad">
      <span className="eyebrow">FIND YOUR FRAME</span>
      <h1 className="page-title">Our collections.</h1>
      <div className="toolbar">
        <div className="filter-list">
          <button className={category === "all" ? "filter active" : "filter"} onClick={() => changeCategory("all")}>All</button>
          {categories.map((item) => (
            <button className={category === item.id ? "filter active" : "filter"} key={item.id} onClick={() => changeCategory(item.id)}>{item.label}</button>
          ))}
        </div>
        <select value={sort} onChange={(event) => changeSort(event.target.value)} aria-label="Sort products">
          <option value="featured">Featured first</option>
          <option value="name">Name A–Z</option>
          <option value="price-low">Price: low to high</option>
        </select>
      </div>
      {loading
        ? <div className="product-grid">{Array.from({ length: Math.min(PAGE_SIZE, visible.length) || PAGE_SIZE }, (_, index) => <ProductCardSkeleton key={index}/>)}</div>
        : pageItems.length
          ? <div className="product-grid">{pageItems.map((product) => <ProductCard key={product.id} product={product} onSelect={onSelect} />)}</div>
          : <p className="empty-state">There are no products in this collection yet.</p>}
      {!loading && visible.length > PAGE_SIZE && (
        <nav className="pagination" aria-label="Collection pages">
          <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1} aria-label="Previous page"><ChevronLeft size={18} /></button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
            <button key={number} className={currentPage === number ? "current" : ""} onClick={() => setPage(number)}>{number}</button>
          ))}
          <button onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={currentPage === pageCount} aria-label="Next page"><ChevronRight size={18} /></button>
        </nav>
      )}
    </main>
  );
}
