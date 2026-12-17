import { Glasses, Sun, Contact, Eye, Instagram, Mail, MessageCircle } from "lucide-react";

// Replace these sample contact values with the store's real accounts before launch.
const CONTACT = {
  email: "",
  instagram: "",
  whatsapp: ""
};

const services = [
  { icon: Glasses, title: "Prescription glasses", text: "Explore frame styles and lens options for your prescription and daily routine." },
  { icon: Sun, title: "Sunglasses", text: "Find a pair that suits your style while helping protect your eyes outdoors." },
  { icon: Contact, title: "Contact lenses", text: "Ask us about contact lens options and the guidance needed to wear them comfortably." },
  { icon: Eye, title: "Optical lens advice", text: "Get help understanding lens options, coatings and practical choices for everyday use." }
];

export function InfoPage({type}) {
  if (type === "contact") {
    const channels = [
      { icon: Mail, title: "Email", detail: CONTACT.email || "Store email to be added", href: CONTACT.email ? `mailto:${CONTACT.email}` : null },
      { icon: Instagram, title: "Instagram", detail: CONTACT.instagram ? "Visit our Instagram page" : "Instagram account to be added", href: CONTACT.instagram || null },
      { icon: MessageCircle, title: "WhatsApp", detail: CONTACT.whatsapp ? "Chat with our team" : "WhatsApp number to be added", href: CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp.replace(/\D/g,"")}` : null }
    ];
    return <main className="container section-pad">
      <span className="eyebrow">WE’RE HERE TO HELP</span><h1 className="page-title">Get in touch.</h1>
      <p className="long-copy">For product questions, availability or help choosing your next pair, reach out through one of our contact channels.</p>
      <div className="contact-grid">{channels.map(({icon:Icon,title,detail,href}) => {
        const content = <><Icon/><span><b>{title}</b><small>{detail}</small></span></>;
        return href
          ? <a className="contact-card" href={href} key={title} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{content}</a>
          : <div className="contact-card contact-card-muted" key={title}>{content}</div>;
      })}</div>
    </main>;
  }

  const about = type === "about";
  return <main className="container section-pad info-page">
    <span className="eyebrow">{about ? "ABOUT NOUR OPTICS" : "OPTICAL SERVICES"}</span>
    <h1 className="page-title">{about ? "A little more about how we see." : "The right care for your eyes."}</h1>
    {about ? <>
      <p className="long-copy">At Nour Optics, choosing eyewear should feel personal. We bring together considered frame styles and practical optical choices, helping you find something that feels right for your everyday life.</p>
      <p className="long-copy">Whether you are looking for prescription glasses, sunglasses or contact lenses, our focus is simple: clear information, thoughtful service and eyewear you enjoy wearing.</p>
      <button className="button button-dark" onClick={() => { window.location.hash = "#/collections"; window.scrollTo({top:0,behavior:"smooth"}); }}>Explore the collection</button>
    </> : <>
      <p className="long-copy">From choosing a frame to understanding your lens options, we can help you make a confident choice.</p>
      <div className="service-grid service-grid-page">{services.map(({icon:Icon,title,text}) =>
        <article className="service-card" key={title}><Icon size={24}/><h3>{title}</h3><p>{text}</p></article>
      )}</div>
    </>}
  </main>;
}
