/** Kesimdagi sxema: devor, yelim, izolyatsiya plitasi va dyubel-zont */
export function InstallDiagram({ labels }: { labels: { wall: string; insulation: string; glue: string; anchor: string; cap: string } }) {
  return (
    <svg viewBox="0 0 640 380" className="h-auto w-full" role="img" aria-label={`${labels.insulation}, ${labels.wall}`}>
      <rect x="400" y="30" width="220" height="320" fill="#C9CBF9" />
      <g stroke="#FFFFFF" strokeWidth="3">
        {[90, 150, 210, 270].map((y) => (
          <line key={y} x1="400" y1={y} x2="620" y2={y} />
        ))}
        <line x1="510" y1="30" x2="510" y2="90" />
        <line x1="455" y1="90" x2="455" y2="150" />
        <line x1="565" y1="90" x2="565" y2="150" />
        <line x1="510" y1="150" x2="510" y2="210" />
        <line x1="455" y1="210" x2="455" y2="270" />
        <line x1="565" y1="210" x2="565" y2="270" />
        <line x1="510" y1="270" x2="510" y2="350" />
      </g>
      <rect x="386" y="30" width="14" height="320" fill="#8E8CF6" />
      <rect x="210" y="30" width="176" height="320" fill="#FFFFFF" stroke="#C9CBF9" />
      <g stroke="#E3E4FB" strokeWidth="2" fill="none">
        <path d="M210 60 Q300 54 386 64" />
        <path d="M210 100 Q300 108 386 98" />
        <path d="M210 140 Q300 134 386 144" />
        <path d="M210 260 Q300 268 386 258" />
        <path d="M210 300 Q300 294 386 304" />
      </g>
      <rect x="196" y="30" width="14" height="320" fill="#E3E4FB" />
      <rect x="208" y="150" width="10" height="80" rx="3" fill="#FFFFFF" stroke="#0803EB" strokeWidth="2.5" />
      <rect x="218" y="182" width="252" height="16" fill="#FFFFFF" stroke="#0803EB" strokeWidth="2.5" />
      <path d="M410 182 l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 6 6 M410 198 l8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 6 -6" fill="none" stroke="#F20608" strokeWidth="2.5" />
      <line x1="206" y1="190" x2="462" y2="190" stroke="#0B0A3A" strokeWidth="4" />
      <rect x="198" y="182" width="10" height="16" rx="2" fill="#0B0A3A" />
      <g fontFamily="Montserrat, Arial, sans-serif" fontWeight="700" fontSize="14" fill="#0B0A3A">
        <text x="510" y="22" textAnchor="middle">{labels.wall}</text>
        <text x="298" y="22" textAnchor="middle">{labels.insulation}</text>
        <text x="393" y="372" textAnchor="middle" fontSize="13">{labels.glue}</text>
        <line x1="208" y1="150" x2="150" y2="112" stroke="#0803EB" strokeWidth="1.5" />
        <text x="12" y="104" fill="#0803EB" fontWeight="800">{labels.cap}</text>
        <line x1="440" y1="205" x2="440" y2="236" stroke="#F20608" strokeWidth="1.5" />
        <rect x="360" y="236" width="160" height="28" rx="6" fill="#FFFFFF" />
        <text x="440" y="255" textAnchor="middle" fill="#D90409" fontWeight="800" fontSize="13">{labels.anchor}</text>
      </g>
    </svg>
  );
}
