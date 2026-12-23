import "./Intro.css";

/** A one-time brand reveal shown on the initial page load. */
export default function Intro() {
  return (
    <div className="brand-intro" aria-label="Nour Optics" role="presentation">
      <svg className="intro-filter-defs" aria-hidden="true" focusable="false">
        <filter id="intro-venom-warp" x="-35%" y="-90%" width="170%" height="280%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.16"
            numOctaves="2"
            seed="8"
            result="threads"
          >
            <animate
              attributeName="baseFrequency"
              begin="1.95s"
              dur="1.25s"
              values="0.012 0.16;0.022 0.42;0.035 0.7"
              fill="freeze"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="threads" scale="0" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" begin="1.95s" dur="1.25s" values="0;5;24;38" fill="freeze" />
          </feDisplacementMap>
        </filter>
      </svg>

      <div className="brand-intro-lockup">
        <svg className="brand-intro-mark" viewBox="0 0 190 120" role="img" aria-label="N O">
          <path className="intro-letter intro-letter-n" d="M18 96 V22 L75 96 V22" />
          <circle className="intro-o-disc" cx="137" cy="60" r="43" />
          <ellipse className="intro-letter intro-letter-o" cx="137" cy="60" rx="20" ry="31" />
        </svg>
        <div className="brand-intro-name" aria-label="Nour Optics">NOUR <span>OPTICS</span></div>
        <div className="brand-intro-caption">TIMELESS EYEWEAR</div>
      </div>
    </div>
  );
}
