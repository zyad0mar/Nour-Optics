import "./Intro.css";

/** A one-time brand reveal shown on the initial page load. */
export default function Intro() {
  return (
    <div className="brand-intro" aria-label="Nour Optics" role="presentation">
      <div className="brand-intro-lockup">
        <svg className="brand-intro-mark" viewBox="0 0 190 120" role="img" aria-label="N O">
          <path className="intro-letter intro-letter-n" d="M18 96 V22 L75 96 V22" />
          <circle className="intro-o-disc" cx="137" cy="60" r="43" />
          <ellipse className="intro-letter intro-letter-o" cx="137" cy="60" rx="20" ry="31" />
        </svg>
        <div className="brand-intro-name">NOUR <span>OPTICS</span></div>
        <div className="brand-intro-caption">TIMELESS EYEWEAR</div>
      </div>

      <svg className="intro-orbit-lines" viewBox="0 0 620 360" aria-hidden="true">
        <path className="orbit-line orbit-line-one" d="M52 190 C105 48 220 32 315 92 C405 150 492 122 568 52" />
        <path className="orbit-line orbit-line-two" d="M34 238 C132 328 250 320 330 238 C414 152 498 194 590 278" />
        <path className="orbit-line orbit-line-three" d="M92 70 C168 8 270 18 352 90 C430 160 470 270 570 304" />
      </svg>
    </div>
  );
}
