// HERO ILLYUSTRATSIYASI: original inline SVG — o'tirgan it va mushuk siluetlari, "Warm cream" ranglarida.
// Faqat bezak (aria-hidden): ma'no hero matnida berilgan.
import React from "react";

const C = {
  tint: "#FDE3D6",
  cream: "#F3E9DD",
  border: "#EADBCB",
  primary: "#E07A5F",
  primaryDark: "#C8553D",
  light: "#F4B39E",
  text: "#4A3426",
  bg: "#FBF7F2",
};

export default function HeroIllustration() {
  return (
    <svg
      className="pf-hero-art"
      viewBox="0 0 480 400"
      aria-hidden="true"
      focusable="false"
    >
      {/* Fon: yumshoq dog' va kichik bezaklar */}
      <path
        d="M96 92 C 150 30, 300 20, 380 70 C 450 112, 470 210, 430 290 C 392 364, 270 384, 180 360 C 92 338, 34 270, 44 196 C 50 150, 66 120, 96 92 Z"
        fill={C.tint}
      />
      <circle cx="420" cy="72" r="10" fill={C.cream} />
      <circle cx="64" cy="300" r="7" fill={C.cream} />
      {/* Yurakcha */}
      <path
        d="M300 96 C 300 84, 316 80, 322 92 C 328 80, 344 84, 344 96 C 344 112, 322 122, 322 126 C 322 122, 300 112, 300 96 Z"
        fill={C.primary}
        opacity="0.85"
      />

      {/* Yer soyasi */}
      <ellipse cx="262" cy="368" rx="186" ry="13" fill={C.border} />

      {/* === IT (chapda) === */}
      <path
        d="M112 318 C 84 306, 80 270, 98 256"
        fill="none"
        stroke={C.primaryDark}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <ellipse cx="170" cy="290" rx="68" ry="74" fill={C.primary} />
      <ellipse cx="196" cy="300" rx="34" ry="54" fill={C.light} />
      <rect x="168" y="318" width="26" height="52" rx="13" fill={C.primary} />
      <rect x="204" y="318" width="26" height="52" rx="13" fill={C.primary} />
      <ellipse cx="181" cy="368" rx="17" ry="8" fill={C.primaryDark} />
      <ellipse cx="217" cy="368" rx="17" ry="8" fill={C.primaryDark} />
      {/* Bo'yinbog' */}
      <path d="M160 228 Q 204 250 246 226" fill="none" stroke={C.text} strokeWidth="9" strokeLinecap="round" />
      <circle cx="204" cy="244" r="7" fill={C.tint} stroke={C.text} strokeWidth="3" />
      {/* Bosh */}
      <ellipse cx="160" cy="176" rx="19" ry="40" fill={C.primaryDark} transform="rotate(22 160 176)" />
      <ellipse cx="256" cy="176" rx="19" ry="40" fill={C.primaryDark} transform="rotate(-22 256 176)" />
      <circle cx="208" cy="180" r="52" fill={C.primary} />
      <ellipse cx="208" cy="204" rx="28" ry="21" fill={C.light} />
      <ellipse cx="208" cy="194" rx="9" ry="7" fill={C.text} />
      <path d="M208 201 L 208 210 M 199 212 Q 208 220 217 212" fill="none" stroke={C.text} strokeWidth="3" strokeLinecap="round" />
      <circle cx="188" cy="168" r="6" fill={C.text} />
      <circle cx="228" cy="168" r="6" fill={C.text} />
      <circle cx="190" cy="166" r="2" fill={C.bg} />
      <circle cx="230" cy="166" r="2" fill={C.bg} />

      {/* === MUSHUK (o'ngda) === */}
      <path
        d="M392 356 C 440 352, 452 296, 424 266 C 414 256, 404 260, 408 270"
        fill="none"
        stroke={C.primaryDark}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M318 366 C 300 330, 306 268, 346 252 C 386 268, 392 330, 376 366 Z"
        fill={C.primaryDark}
      />
      <ellipse cx="347" cy="314" rx="20" ry="40" fill={C.primary} opacity="0.55" />
      <ellipse cx="334" cy="366" rx="15" ry="8" fill={C.text} opacity="0.85" />
      <ellipse cx="362" cy="366" rx="15" ry="8" fill={C.text} opacity="0.85" />
      {/* Bosh */}
      <path d="M312 214 L 318 156 L 346 186 Z" fill={C.primaryDark} />
      <path d="M382 214 L 376 156 L 348 186 Z" fill={C.primaryDark} />
      <path d="M318 196 L 322 170 L 336 186 Z" fill={C.tint} />
      <path d="M376 196 L 372 170 L 358 186 Z" fill={C.tint} />
      <circle cx="347" cy="214" r="44" fill={C.primaryDark} />
      <ellipse cx="331" cy="210" rx="6" ry="8" fill={C.bg} />
      <ellipse cx="363" cy="210" rx="6" ry="8" fill={C.bg} />
      <ellipse cx="331" cy="211" rx="2.5" ry="6" fill={C.text} />
      <ellipse cx="363" cy="211" rx="2.5" ry="6" fill={C.text} />
      <path d="M341 226 L 353 226 L 347 233 Z" fill={C.tint} />
      <path
        d="M347 233 Q 341 240 335 236 M 347 233 Q 353 240 359 236"
        fill="none"
        stroke={C.tint}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M318 228 L 296 224 M 318 234 L 298 238 M 376 228 L 398 224 M 376 234 L 396 238"
        stroke={C.tint}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
