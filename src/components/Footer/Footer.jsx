export default function Footer({ navigate }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><div className="footer-brand"><span className="footer-mark">NOUR OPTICS</span></div><p>Eyewear chosen with care.<br/>A clearer view, every day.</p></div>
        <div><h4>Explore</h4><button onClick={() => navigate("about")}>About us</button><button onClick={() => navigate("services")}>Our services</button><button onClick={() => navigate("collections")}>Collections</button></div>
        <div><h4>Get in touch</h4><p>Questions about a frame or lens?</p><button className="footer-contact" onClick={() => navigate("contact")}>Contact Nour Optics</button></div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} Nour Optics. All rights reserved.</div>
    </footer>
  );
}
