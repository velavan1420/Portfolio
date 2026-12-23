import { useId } from "react";

export function VelNavMark({ className = "brand-vel-nav", width = 38, height = 42 }) {
  const uid = useId();
  const goldId = `velNavGold-${uid}`;
  const featherId = `velNavFeather-${uid}`;

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 84 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldId} x1="16" y1="4" x2="48" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B3" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={featherId} x1="36" y1="42" x2="76" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      {/* Peacock Feather extending gracefully from upper-right side */}
      <path
        d="M36 44C44 32 54 18 68 10C66 24 56 36 42 44Z"
        fill={`url(#${featherId})`}
        fillOpacity="0.92"
      />
      <path d="M44 34L54 27M48 28L59 22M41 38L49 34" stroke="#34D399" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M36 44C46 31 56 20 64 14" stroke="#F59E0B" strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="61" cy="18" rx="4.8" ry="6.8" transform="rotate(32 61 18)" fill="#F59E0B" />
      <ellipse cx="61" cy="18" rx="3" ry="4.3" transform="rotate(32 61 18)" fill="#06B6D4" />
      <ellipse cx="61" cy="18" rx="1.6" ry="2.4" transform="rotate(32 61 18)" fill="#090909" />

      {/* Vel ONLY flipped upside down (spearhead UP, handle DOWN); peacock feather stays as-is */}
      <g transform="rotate(180 32 48)">
        <path d="M32 4C35 8 37 12 35 16H29C27 12 29 8 32 4Z" fill={`url(#${goldId})`} />
        <rect x="29.5" y="16" width="5" height="24" rx="2" fill="#3B2A14" stroke="#F59E0B" strokeWidth="1" />
        <path d="M24 40H40L44 46H20L24 40Z" fill={`url(#${goldId})`} />
        <path d="M20 46C18 58 24 74 32 92C40 74 46 58 44 46H20Z" fill={`url(#${goldId})`} />
        <ellipse cx="32" cy="61" rx="3.4" ry="5.5" fill="#A61422" stroke="#FFF0B3" strokeWidth="0.9" />
      </g>
    </svg>
  );
}

export function VelHeroEmblem() {
  return (
    <svg
      className="hero-vel-svg"
      viewBox="0 0 200 340"
      width="116"
      height="198"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="velHeroGold" x1="30" y1="8" x2="110" y2="332" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF2BA" />
          <stop offset="35%" stopColor="#F59E0B" />
          <stop offset="70%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="velHeroShaft" x1="62" y1="48" x2="78" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5C441D" />
          <stop offset="50%" stopColor="#21170F" />
          <stop offset="100%" stopColor="#6D5122" />
        </linearGradient>
        <radialGradient id="velHeroRuby" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#FF762D" />
          <stop offset="55%" stopColor="#A61220" />
          <stop offset="100%" stopColor="#4A050B" />
        </radialGradient>
        <linearGradient id="velFeatherBody" x1="78" y1="158" x2="178" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="45%" stopColor="#0EA5E9" />
          <stop offset="85%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Graceful Peacock Feather (Mayil Iragu) extending from upper-right side */}
      <g>
        <path
          d="M78 162C94 124 118 72 162 32C176 48 164 86 134 120C114 142 94 156 78 162Z"
          fill="url(#velFeatherBody)"
          fillOpacity="0.92"
        />
        <path d="M98 138C118 124 136 108 152 92" stroke="#10B981" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M108 122C130 106 148 88 164 68" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M118 104C138 86 154 68 166 50" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M96 132C102 108 114 84 130 62" stroke="#34D399" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M76 164C102 122 130 78 158 40" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="148" cy="56" rx="14" ry="20" transform="rotate(34 148 56)" fill="#F59E0B" />
        <ellipse cx="148" cy="56" rx="9.5" ry="13.5" transform="rotate(34 148 56)" fill="#06B6D4" />
        <ellipse cx="148" cy="57" rx="5.5" ry="8.2" transform="rotate(34 148 57)" fill="#090909" />
        <circle cx="146" cy="52" r="1.8" fill="#FFF8DC" fillOpacity="0.85" />
      </g>

      {/* Vel ONLY flipped upside down (spearhead UP, handle DOWN); peacock feather stays as-is */}
      <g transform="rotate(180 70 170)">
        <path
          d="M70 8C75 18 80 26 77 35C82 38 82 44 76 47H64C58 44 58 38 63 35C60 26 65 18 70 8Z"
          fill="url(#velHeroGold)"
        />
        <rect x="61" y="47" width="18" height="6" rx="3" fill="#FFF0B3" />
        <rect x="64" y="53" width="12" height="72" fill="url(#velHeroShaft)" stroke="#F59E0B" strokeWidth="1.2" />

        <rect x="57" y="125" width="26" height="6" rx="3" fill="url(#velHeroGold)" />
        <circle cx="70" cy="143" r="11" fill="#78350F" stroke="#FFF0B3" strokeWidth="1.6" />
        <text
          x="70"
          y="148"
          textAnchor="middle"
          fill="#FFF4C7"
          fontSize="13"
          fontWeight="700"
          fontFamily="Georgia, serif"
          transform="rotate(180 70 143)"
        >
          ॐ
        </text>
        <rect x="55" y="156" width="30" height="6" rx="3" fill="url(#velHeroGold)" />

        <path d="M52 162H88C94 170 96 177 86 184H54C44 177 46 170 52 162Z" fill="url(#velHeroGold)" />

        <path
          d="M54 184C42 192 34 208 38 232C43 262 56 296 70 332C84 296 97 262 102 232C106 208 98 192 86 184H54Z"
          fill="url(#velHeroGold)"
        />
        <path d="M70 186V324" stroke="#FFF4C2" strokeWidth="2" strokeOpacity="0.82" />
        <path d="M55 212C45 218 44 234 54 244" stroke="#FFF0B3" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M85 212C95 218 96 234 86 244" stroke="#FFF0B3" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="70" cy="228" rx="8.5" ry="14" fill="url(#velHeroRuby)" stroke="#FFF0B3" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export function VelFallbackSvg() {
  return (
    <svg viewBox="0 0 120 320" width="96" height="256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="velFallbackGold" x1="20" y1="0" x2="100" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F7E292" />
          <stop offset="45%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6414" />
        </linearGradient>
      </defs>
      <path
        d="M60 10C78 48 92 78 86 108C82 126 71 136 66 142L66 154L74 160L64 168L63 306C63 310 57 310 57 306L56 168L46 160L54 154L54 142C49 136 38 126 34 108C28 78 42 48 60 10Z"
        fill="url(#velFallbackGold)"
      />
      <path d="M60 18L60 140" stroke="#FFF4C2" strokeWidth="1.6" strokeOpacity="0.75" />
    </svg>
  );
}

export function SectionIcon({ name, size = 24 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  };

  switch (name) {
    case "star":
      return (
        <svg {...props}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "code":
      return (
        <svg {...props}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "pulse":
      return (
        <svg {...props}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    case "monitor":
      return (
        <svg {...props}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );
    case "cart":
      return (
        <svg {...props}>
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      );
    case "coffee":
      return (
        <svg {...props}>
          <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
          <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
          <line x1="6" y1="1" x2="6" y2="4" />
          <line x1="10" y1="1" x2="10" y2="4" />
          <line x1="14" y1="1" x2="14" y2="4" />
        </svg>
      );
    case "graduation":
      return (
        <svg {...props}>
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      );
    case "layers":
      return (
        <svg {...props}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case "database":
      return (
        <svg {...props}>
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
      );
    default:
      return null;
  }
}
