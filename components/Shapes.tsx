/** Small red square, yellow triangle and blue dot, used under headings. */
export function ShapeRow() {
  return (
    <div className="shape-row" aria-hidden="true">
      <span className="shape-square" />
      <span className="shape-triangle" />
      <span className="shape-dot" />
    </div>
  );
}

const RED = "#d9442b";
const YELLOW = "#f0b23a";
const BLUE = "#2f7fb8";
const INK = "#1d1d1b";

/** Four little geometric drawings tucked into the corners of the screen. */
export function Corners() {
  return (
    <div className="corners" aria-hidden="true">
      <svg className="corner tl" viewBox="0 0 36 36">
        <rect width="36" height="36" fill={YELLOW} />
        <rect width="18" height="18" fill={RED} />
        <rect x="18" y="18" width="18" height="18" fill={INK} />
        <line x1="0" y1="36" x2="36" y2="0" stroke={BLUE} strokeWidth="1.2" />
      </svg>
      <svg className="corner tr" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="17" fill="none" stroke={RED} strokeWidth="1.2" />
        <path d="M18 18 L35 18 A17 17 0 0 0 18 1 Z" fill={BLUE} />
        <path d="M18 18 L1 18 A17 17 0 0 0 18 35 Z" fill={YELLOW} />
      </svg>
      <svg className="corner bl" viewBox="0 0 36 36">
        <path d="M0 36 L18 0 L36 36 Z" fill="none" stroke={BLUE} strokeWidth="1.2" />
        <path d="M0 36 L9 18 L18 36 Z" fill={YELLOW} />
        <path d="M27 18 A9 9 0 0 1 36 36 L27 36 Z" fill={RED} />
      </svg>
      <svg className="corner br" viewBox="0 0 36 36">
        <rect width="36" height="36" fill={BLUE} />
        <path d="M0 0 L36 0 L0 36 Z" fill={RED} />
        <circle cx="18" cy="18" r="17" fill="none" stroke={YELLOW} strokeWidth="1.4" />
      </svg>
    </div>
  );
}

/** Red, yellow, blue and black squares. */
export function Mark({ className = "home-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" aria-hidden="true">
      <rect width="18" height="18" fill={RED} />
      <rect x="18" width="18" height="18" fill={YELLOW} />
      <rect y="18" width="18" height="18" fill={BLUE} />
      <rect x="18" y="18" width="18" height="18" fill={INK} />
    </svg>
  );
}

const SET = Array.from({ length: 12 }, (_, i) => i);

/** A slow ribbon of squares, triangles and dots running edge to edge. Two copies make the loop seamless. */
export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((copy) => (
          <div className="ticker-set" key={copy}>
            {SET.map((i) => (
              <span key={i} className="ticker-trio">
                <span className="shape-square" />
                <span className="shape-triangle" />
                <span className="shape-dot" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
