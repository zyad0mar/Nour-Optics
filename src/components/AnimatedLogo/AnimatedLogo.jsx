// Lightweight glasses-only hero animation. No logo artwork or decorative circles.
export default function AnimatedLogo() {
  return (
    <div className="hero-glasses" role="img" aria-label="Animated eyeglasses">
      <svg viewBox="0 0 560 250" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="frameMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#b9d4ef" />
            <stop offset="100%" stopColor="#6f9ac8" />
          </linearGradient>
          <linearGradient id="lensTint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8db7e2" stopOpacity=".30" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity=".04" />
          </linearGradient>
        </defs>
        <g className="glasses-frame" fill="none" stroke="url(#frameMetal)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
          <path className="glasses-left" d="M65 94 Q70 76 94 76 H214 Q242 76 246 105 L232 164 Q226 194 197 194 H112 Q83 194 76 166 Z" />
          <path className="glasses-right" d="M314 105 Q318 76 346 76 H466 Q490 76 495 94 L484 166 Q477 194 448 194 H363 Q334 194 328 164 Z" />
          <path className="glasses-bridge" d="M246 112 Q280 91 314 112" />
          <path d="M65 100 L38 91 Q24 88 15 98" />
          <path d="M495 100 L522 91 Q536 88 545 98" />
        </g>
        <g fill="url(#lensTint)" stroke="none">
          <path d="M84 91 H214 Q229 91 231 108 L219 160 Q214 180 194 180 H114 Q94 180 90 160 Z" />
          <path d="M346 91 H476 Q466 180 446 180 H366 Q346 180 341 160 L329 108 Q331 91 346 91 Z" />
        </g>
        <path className="lens-glint" d="M112 105 L104 137 M370 105 L362 137" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity=".65" />
      </svg>
      <span className="hero-glasses-brand">NOUR OPTICS</span>
      <span className="hero-glasses-caption">CRAFTED FOR YOUR EVERYDAY</span>
    </div>
  );
}
