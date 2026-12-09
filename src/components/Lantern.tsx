/** A single paper lantern with its glow, matching the Figma "Lantern" component. */
export function LanternGlyph({ className = "", size = 120 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={(size * 170) / 120} viewBox="0 0 120 170" fill="none" className={className} aria-hidden>
      <defs>
        <radialGradient id="lg-glow" cx="60" cy="100" r="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCD45C" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FCD45C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lg-body" x1="59" y1="74" x2="59" y2="126" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE08A" />
          <stop offset="1" stopColor="#ED8557" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="100" r="60" fill="url(#lg-glow)" />
      <path d="M45.1 74h28c4 0 5.7 2.3 5 7l-6 40c-.7 3.3-2.7 5-6 5h-14c-3.3 0-5.3-1.7-6-5l-6-40c-.7-4.7 1-7 5-7Z" fill="url(#lg-body)" />
      <ellipse cx="60" cy="119" rx="4" ry="5" fill="#FFF7D9" />
      <rect x="45" y="84" width="30" height="2" fill="#FFF5D9" fillOpacity="0.55" />
    </svg>
  );
}
