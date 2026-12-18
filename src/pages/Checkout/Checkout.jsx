import { useState } from "react";
import { CheckCircle2, Minus, Plus, X } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { supabase } from "../../lib/supabase.js";

const formatMoney = price => price == null ? "On request" : `${Number(price).toLocaleString("en-EG")} EGP`;

export default function Checkout({ navigate }) {
  const { items, clearCart, updateQuantity, removeItem, total } = useCart();
  const [form,setForm] = useState({name:"",phone:"",city:"",address:"",notes:""});
  const [status,setStatus] = useState("");
  const [success,setSuccess] = useState(false);
  const [busy,setBusy] = useState(false);

  const update = event => setForm(current => ({...current,[event.target.name]:event.target.value}));

  const submit = async event => {
    event.preventDefault();
    setStatus("");
    if (!items.length) return setStatus("Your cart is empty.");
    if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      return setStatus("Please complete your name, phone number, city and address.");
    }
    if (!supabase) return setStatus("Online ordering is not connected. Please contact the store.");

    setBusy(true);
    try {
      const payload = {
        customer: {
          name: form.name.trim(), phone: form.phone.trim(), city: form.city.trim(),
          address: form.address.trim(), notes: form.notes.trim()
        },
        items: items.map(({id,name,category,type,quantity,price}) => ({id,name,category,type,quantity,price}))
      };
      const {data,error} = await supabase.functions.invoke("place-order",{body:payload});
      if (error) throw error;
      if (!data?.success) throw new Error(data?.message || "We could not submit your order.");
      clearCart();
      setSuccess(true);
    } catch (error) {
      console.error("Checkout submission failed:",error);
      setStatus("We couldn’t send your order just now. Please check your details and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return <main className="container section-pad success-page">
      <CheckCircle2 size={48}/>
      <span className="eyebrow">ORDER RECEIVED</span>
      <h1 className="page-title">Thank you.</h1>
      <p>Your order has been sent to Nour Optics. We’ll be in touch to confirm the details.</p>
      <button className="button button-dark" onClick={() => navigate("home")}>Back to home</button>
    </main>;
  }

  return (
    <main className="container section-pad checkout-layout">
      <div><span className="eyebrow">A FEW DETAILS</span><h1 className="page-title">Checkout.</h1>
        <form className="checkout-form" onSubmit={submit}>
          <label>Full name<input name="name" autoComplete="name" value={form.name} onChange={update} required maxLength="120"/></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={update} required maxLength="40"/></label>
          <label>City<input name="city" autoComplete="address-level2" value={form.city} onChange={update} required maxLength="100"/></label>
          <label>Full address<textarea name="address" autoComplete="street-address" rows="3" value={form.address} onChange={update} required maxLength="500"/></label>
          <label>Additional notes (optional)<textarea name="notes" rows="3" value={form.notes} onChange={update} maxLength="1000"/></label>
          {status && <p className="form-status form-error" role="alert">{status}</p>}
          <button className="button button-dark checkout-submit" disabled={busy || !items.length}>{busy ? "Sending your order…" : "Place order"}</button>
        </form>
      </div>
      <aside className="order-summary"><h2>Your selection</h2>
        {items.length ? <>
          <div className="order-summary-list">
            {items.map(item => (
              <div className="order-summary-row" key={item.id}>
                <div className="order-summary-thumb">
                  <img src={item.images?.[0]} alt={item.name} onError={event => { event.currentTarget.style.display = "none"; }}/>
                </div>
                <div className="order-summary-details">
                  <b>{item.name}</b>
                  <span>{formatMoney(item.price)}</span>
                  <div className="quantity quantity-sm">
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${item.name} quantity`}><Minus size={12}/></button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`}><Plus size={12}/></button>
                  </div>
                </div>
                <div className="order-summary-right">
                  <button type="button" className="order-summary-remove" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name} from order`}><X size={15}/></button>
                  <b className="order-summary-subtotal">{item.price == null ? "—" : formatMoney(Number(item.price) * item.quantity)}</b>
                </div>
              </div>
            ))}
          </div>
          <div className="order-summary-total"><span>Total</span><b>{formatMoney(total)}</b></div>
        </> : <p className="empty-state">Your cart is empty.</p>}
        <small>Our team will confirm availability and final pricing with you.</small>
      </aside>
    </main>
  );
}
