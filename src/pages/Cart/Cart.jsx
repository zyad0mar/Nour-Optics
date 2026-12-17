import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { getCategoryLabel } from "../../data/categories.js";
export default function Cart({ navigate }) {
 const {items,updateQuantity,removeItem,total}=useCart();
 return <main className="container section-pad"><span className="eyebrow">YOUR SELECTION</span><h1 className="page-title">Shopping cart.</h1>
 {!items.length?<div className="empty-state"><p>Your cart is currently empty.</p><button className="button button-dark" onClick={()=>navigate("collections")}>Explore collections</button></div>:
 <><div className="cart-list">{items.map(item=><article className="cart-row" key={item.id}><div className="cart-thumb"><img src={item.images?.[0]} alt={item.name} onError={e=>e.currentTarget.style.display="none"}/></div>
 <div className="cart-product"><b>{item.name}</b><span>{getCategoryLabel(item.category)} · {item.type}</span></div><div className="quantity"><button onClick={()=>updateQuantity(item.id,item.quantity-1)} aria-label="Decrease"><Minus size={14}/></button><span>{item.quantity}</span><button onClick={()=>updateQuantity(item.id,item.quantity+1)} aria-label="Increase"><Plus size={14}/></button></div>
 <button className="remove-button" onClick={()=>removeItem(item.id)} aria-label="Remove item"><Trash2 size={17}/></button></article>)}</div>
 <div className="cart-summary"><p>Prices are confirmed by the store when your order is reviewed.</p><button className="button button-dark" onClick={()=>navigate("checkout")}>Continue to checkout</button></div></>}</main>;
}