import "./Intro.css";

/** A one-time brand reveal shown on the initial page load. */
export default function Intro() {
  return (
    <div className="brand-intro" aria-label="Nour Optics" role="presentation">
      <div className="brand-intro-orb" aria-hidden="true" />
      <div className="brand-intro-lockup">
        <svg className="brand-intro-mark" viewBox="0 0 190 120" role="img" aria-label="N O">
          <path className="intro-letter intro-letter-n" d="M18 96 V22 L75 96 V22" />
          <circle className="intro-o-disc" cx="137" cy="60" r="43" />
          <ellipse className="intro-letter intro-letter-o" cx="137" cy="60" rx="20" ry="31" />
        </svg>
        <div className="brand-intro-name">NOUR <span>OPTICS</span></div>
        <div className="brand-intro-caption">TIMELESS EYEWEAR</div>
      </div>
    </div>
  );
}
