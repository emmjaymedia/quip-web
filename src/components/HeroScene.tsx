"use client";

import { usePeriod, type Period } from "@/lib/timeOfDay";

type Scene = {
  sky: [string, string, string];
  hillBack: string;
  hillFront: string;
  stars: number;
  body: "moon" | "sun";
  bodyY: number;
  window: string;
  label: string;
};

const SCENES: Record<"night" | "dawn" | "day" | "dusk", Scene> = {
  night: { sky: ["#13213F", "#5142B3", "#C6BEF2"], hillBack: "#C6BEF2", hillFront: "#5142B3", stars: 1, body: "moon", bodyY: 115, window: "#FCD45C", label: "A small house under a starry night sky, its window lit" },
  dawn: { sky: ["#8072DB", "#F9B38D", "#FFF2C7"], hillBack: "#E2DEF9", hillFront: "#8072DB", stars: 0.25, body: "sun", bodyY: 210, window: "#FFE8A2", label: "A small house at dawn as the sun rises" },
  day: { sky: ["#A9C6EE", "#D6E4F6", "#F5F0E8"], hillBack: "#BDD7C7", hillFront: "#4F8A6C", stars: 0, body: "sun", bodyY: 105, window: "#E2DEF9", label: "A small house on green hills on a clear day" },
  dusk: { sky: ["#413493", "#EE8556", "#FFE8D6"], hillBack: "#C6BEF2", hillFront: "#5142B3", stars: 0.45, body: "sun", bodyY: 195, window: "#FCD45C", label: "A small house at sunset, its window glowing" },
};

const sceneFor = (p: Period) => (p === "late" || p === "night" ? "night" : p === "dawn" ? "dawn" : p === "day" ? "day" : "dusk");

const T = { transition: "fill 1.6s var(--quip-easing-drift), stop-color 1.6s var(--quip-easing-drift), opacity 1.6s var(--quip-easing-drift)" };

export function HeroScene() {
  const period = usePeriod();
  const s = SCENES[period ? sceneFor(period) : "night"];
  return (
    <svg
      viewBox="0 0 560 420"
      role="img"
      aria-label={s.label}
      className="h-auto w-full transition-opacity duration-700"
      style={{ opacity: period ? 1 : 0 }}
    >
      <defs>
        <linearGradient id="hs-sky" x1="280" y1="40" x2="280" y2="368" gradientUnits="userSpaceOnUse">
          <stop style={{ ...T, stopColor: s.sky[0] }} />
          <stop offset="0.62" style={{ ...T, stopColor: s.sky[1] }} />
          <stop offset="1" style={{ ...T, stopColor: s.sky[2] }} />
        </linearGradient>
        <radialGradient id="hs-glow">
          <stop stopColor="#FFF2C7" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FCD45C" stopOpacity="0" />
        </radialGradient>
        <clipPath id="hs-blob">
          <path d="M72 101C111 48 194 35 274 40C352 32 445 47 483 100C523 155 530 233 502 293C474 355 390 378 281 377C173 381 90 358 55 304C19 249 32 155 72 101Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#hs-blob)">
        <rect x="0" y="0" width="560" height="420" fill="url(#hs-sky)" />
        <g style={{ ...T, opacity: s.stars }} fill="#FBF8F3">
          <path d="M142 112C144 120 145 122 152 124C145 126 144 128 142 135C140 128 138 126 132 124C139 122 140 120 142 112Z" />
          <path d="M314 80C315 86 317 88 322 89C317 91 315 92 314 98C312 92 311 91 306 89C311 88 312 86 314 80Z" />
          <circle cx="219" cy="102" r="2.5" /><circle cx="354" cy="166" r="2" /><circle cx="451" cy="187" r="2.5" /><circle cx="190" cy="160" r="1.5" />
        </g>
        {/* moon */}
        <g style={{ ...T, opacity: s.body === "moon" ? 1 : 0 }}>
          <path d="M410 84C391 84 378 99 379 117C380 135 396 148 414 145C425 143 433 136 437 127C422 132 408 126 401 114C395 103 399 91 410 84Z" fill="#FBF8F3" />
        </g>
        {/* sun */}
        <g style={{ ...T, opacity: s.body === "sun" ? 1 : 0, transform: `translateY(${s.bodyY - 115}px)`, transition: `${T.transition}, transform 1.6s var(--quip-easing-drift)` }}>
          <circle cx="410" cy="115" r="58" fill="url(#hs-glow)" />
          <circle cx="410" cy="115" r="24" fill="#FCD45C" />
        </g>
        <path style={{ ...T, fill: s.hillBack }} d="M27 286C102 271 137 231 207 243C271 253 301 281 358 258C412 236 467 232 533 267V388H27V286Z" />
        <path style={{ ...T, fill: s.hillFront }} d="M24 324C99 308 153 270 217 266C286 258 333 287 389 293C443 299 485 286 537 300V393H24V324Z" />
        {/* house */}
        <path d="M294 160C294 157.333 295.333 156 298 156H311C313.667 156 315 157.333 315 160V195H294V160Z" fill="#EE8556" />
        <path d="M265 186L317 211V270C317 273.333 315.333 275 312 275H265V186Z" fill="#C6BEF2" />
        <path d="M216 211L260 172L292 211V274H220C217.333 274 216 272.333 216 269V211Z" fill="#FBF8F3" />
        <path d="M207 207L251 163C255 159 259.333 158.333 264 161L321 198C324.333 200 325.333 203 324 207L322 214C321.333 216 319.667 216.333 317 215L263 181C261 179.667 259 180 257 182L216 218C213.333 220.667 211 220.667 209 218L205 214C203.667 212 204.333 209.667 207 207Z" fill="#13213F" />
        <path d="M236 244V222C236 211 243 204 253 204C263 204 270 211 270 222V244C270 246 269 247 267 247H239C237 247 236 246 236 244Z" fill="#EE8556" />
        <path style={{ ...T, fill: s.window }} d="M241 241V222C241 214 246 209 253 209C260 209 265 214 265 222V241H241Z" />
        <path d="M251 209H255V241H251V209Z" fill="#FBF8F3" />
        <path d="M241 225H265V229H241V225Z" fill="#FBF8F3" />
        <rect x="233" y="244" width="40" height="5" rx="2.5" fill="#EE8556" />
        <path d="M299 274V245C299 242.333 300.333 241.333 303 242L309 244C311 244.667 312 246.333 312 249V274H299Z" fill="#13213F" />
        <circle cx="308" cy="260" r="1.5" fill="#FCD45C" />
        <path style={{ ...T, fill: s.hillBack }} d="M296 274H314L319 280H295C293.667 280 293.334 279.333 294 278L296 274Z" />
        <path style={{ ...T, fill: s.hillBack }} d="M298 280H314C325 290 327 302 308 312C289 322 273 325 288 335C301 344 327 349 340 379L300 384C295 363 268 357 258 343C240 320 278 313 294 303C308 294 304 288 298 280Z" />
        <path d="M123 335C113 328 106 316 110 313C114 310 122 322 126 330C123 313 125 301 130 302C136 303 130 324 131 330C137 319 146 313 149 317C152 322 140 330 137 336L123 335Z" fill="#13213F" />
        <path d="M399 343C390 336 385 326 389 324C393 322 399 331 403 337C401 324 404 312 408 314C413 316 407 333 408 338C414 330 422 328 424 331C426 335 416 341 413 344L399 343Z" fill="#13213F" />
      </g>
    </svg>
  );
}
