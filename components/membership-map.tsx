// Projected to the same 540 × 700 coordinate space as the Natural Earth coastline.
const routes = [
  [173, 480, 132, 322, 255, 286], [173, 480, 233, 373, 298, 442],
  [173, 480, 240, 525, 358, 417], [173, 480, 182, 603, 300, 594],
  [255, 286, 206, 255, 246, 194], [255, 286, 329, 208, 283, 165],
  [255, 286, 352, 265, 357, 345], [298, 442, 323, 409, 358, 417],
  [358, 417, 364, 373, 412, 420], [358, 417, 327, 499, 391, 531],
  [300, 594, 394, 530, 420, 587], [412, 420, 490, 491, 420, 587],
  [391, 531, 445, 522, 420, 587],
];

export function MembershipMap() {
  return (
    <div className="membership-atlas" aria-hidden="true">
      <svg viewBox="0 0 540 700" fill="none">
        <defs>
          <radialGradient id="palawan-light">
            <stop stopColor="#fff3ac" /><stop offset=".23" stopColor="#ffb23e" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffb23e" stopOpacity="0" />
          </radialGradient>
          <pattern id="atlas-grid" width="39" height="40" patternUnits="userSpaceOnUse">
            <path d="M0 40V0H39" stroke="#8bcaf4" strokeOpacity=".2" />
          </pattern>
          <radialGradient id="atlas-fade"><stop offset=".54" stopColor="white" /><stop offset="1" /></radialGradient>
          <mask id="atlas-mask"><circle cx="270" cy="350" r="385" fill="url(#atlas-fade)" /></mask>
        </defs>
        <g mask="url(#atlas-mask)">
          <rect x="-110" width="760" height="700" fill="url(#atlas-grid)" />
          {[95, 184, 275, 357, 457].map(r => <circle key={r} cx="173" cy="480" r={r} stroke="#e0b66f" strokeOpacity=".25" />)}
        </g>
        <image href="/media/philippines.svg" width="540" height="700" />
        <g className="atlas-routes">
          {routes.map(([x, y, cx, cy, endX, endY], i) => (
            <path key={i} d={`M${x} ${y}Q${cx} ${cy} ${endX} ${endY}`} stroke="#ffd785" strokeWidth="1.6" pathLength="1" strokeDasharray="1" />
          ))}
        </g>
        <g className="atlas-nodes">
          {routes.map(([, , , , x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="11" fill="url(#palawan-light)" />
              <circle cx={x} cy={y} r="3.5" fill="#fff3cb" />
            </g>
          ))}
        </g>
        <circle className="atlas-beacon" cx="173" cy="480" r="51" fill="url(#palawan-light)" />
        <circle cx="173" cy="480" r="14" stroke="#ffd583" />
        <circle cx="173" cy="480" r="6" fill="#fffbe1" />
        <path d="M160 470L123 438H20" stroke="#ffd583" />
        <text x="19" y="427" fill="#ffdc96">Palawan</text>
        <g className="atlas-labels" fill="#d7ebff">
          <text x="134" y="282">Manila</text><text x="377" y="400">Cebu</text><text x="435" y="601">Davao</text>
        </g>
      </svg>
    </div>
  );
}
