// ============================================================
// Quiz SVG visual clues — crisp offline vector art for TV image rounds
// ============================================================
//
// Zero external URLs so visual rounds load instantly on LAN TVs at any size.

export const QUIZ_VISUALS: Readonly<Record<string, string>> = {
  'vis-island-pag': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="vg1" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#2a1554"/><stop offset="100%" stop-color="#0d061a"/></radialGradient></defs>
    <rect width="320" height="180" rx="16" fill="url(#vg1)"/>
    <path d="M46 42 L74 34 L106 54 L132 58 L142 74 L178 86 L216 98 L254 120 L276 142 L260 152 L222 138 L194 114 L152 108 L138 92 L114 96 L94 74 L60 66 Z" fill="#63f2dc" fill-opacity="0.22" stroke="#63f2dc" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="154" cy="84" r="4" fill="#ffd9a0"/>
    <path d="M22 156 Q95 142 160 154 T298 152" fill="none" stroke="#58a6ff" stroke-opacity="0.35" stroke-width="2"/>
  </svg>`,
  'vis-island-brac': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="vg2" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#2a1554"/><stop offset="100%" stop-color="#0d061a"/></radialGradient></defs>
    <rect width="320" height="180" rx="16" fill="url(#vg2)"/>
    <path d="M48 92 Q78 52 152 54 Q230 56 274 88 Q266 116 218 122 L176 120 L162 146 L148 120 Q88 122 48 92 Z" fill="#ffd9a0" fill-opacity="0.22" stroke="#ffd9a0" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M156 122 L162 146 L168 122" fill="#ff6bb0" fill-opacity="0.8"/>
    <circle cx="162" cy="147" r="4" fill="#ff6bb0"/>
  </svg>`,
  'vis-arena': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <ellipse cx="160" cy="138" rx="118" ry="20" fill="#ffd9a0" fill-opacity="0.12" stroke="#ffd9a0" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M48 130 L48 56 Q160 36 272 56 L272 130" fill="#ffd9a0" fill-opacity="0.16" stroke="#ffd9a0" stroke-width="3"/>
    <g fill="#130824" stroke="#ffd9a0" stroke-width="2">
      <rect x="66" y="70" width="18" height="26" rx="9"/><rect x="96" y="66" width="18" height="26" rx="9"/>
      <rect x="126" y="63" width="18" height="26" rx="9"/><rect x="156" y="62" width="18" height="26" rx="9"/>
      <rect x="186" y="63" width="18" height="26" rx="9"/><rect x="216" y="66" width="18" height="26" rx="9"/>
      <rect x="242" y="70" width="18" height="26" rx="9"/>
      <rect x="66" y="104" width="18" height="24" rx="9"/><rect x="96" y="102" width="18" height="24" rx="9"/>
      <rect x="126" y="100" width="18" height="24" rx="9"/><rect x="156" y="99" width="18" height="24" rx="9"/>
      <rect x="186" y="100" width="18" height="24" rx="9"/><rect x="216" y="102" width="18" height="24" rx="9"/>
      <rect x="242" y="104" width="18" height="24" rx="9"/>
    </g>
  </svg>`,
  'vis-cravat': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <polygon points="140,26 180,26 172,56 148,56" fill="#ff6bb0" stroke="#ffd9a0" stroke-width="2.5"/>
    <polygon points="148,56 172,56 188,132 160,160 132,132" fill="#ff6bb0" fill-opacity="0.85" stroke="#ffd9a0" stroke-width="2.5"/>
    <path d="M142 74 L176 92 M138 102 L182 124" stroke="#ffd9a0" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  'vis-trams': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <path d="M135 28 L160 44 L185 28 M160 44 L160 56" fill="none" stroke="#ffd9a0" stroke-width="3" stroke-linecap="round"/>
    <rect x="78" y="56" width="164" height="84" rx="16" fill="#1e56d9" stroke="#79b8ff" stroke-width="3.5"/>
    <rect x="94" y="70" width="58" height="34" rx="6" fill="#12081f" stroke="#79b8ff" stroke-width="2"/>
    <rect x="168" y="70" width="58" height="34" rx="6" fill="#12081f" stroke="#79b8ff" stroke-width="2"/>
    <circle cx="104" cy="124" r="7" fill="#ffd9a0"/><circle cx="216" cy="124" r="7" fill="#ffd9a0"/>
    <line x1="50" y1="152" x2="270" y2="152" stroke="#8f7bb0" stroke-width="3"/>
  </svg>`,
  'vis-sea-organ': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <polygon points="36,120 284,120 264,142 56,142" fill="#f4ecff" fill-opacity="0.22" stroke="#cdbde6" stroke-width="2"/>
    <polygon points="50,98 270,98 256,118 64,118" fill="#f4ecff" fill-opacity="0.16" stroke="#cdbde6" stroke-width="2"/>
    <polygon points="66,78 254,78 242,96 78,96" fill="#f4ecff" fill-opacity="0.12" stroke="#cdbde6" stroke-width="2"/>
    <path d="M88 64 Q108 32 128 64 T168 64 T208 64 T242 64" fill="none" stroke="#63f2dc" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M52 154 Q112 142 160 154 T268 154" fill="none" stroke="#58a6ff" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  'vis-kuna': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <circle cx="160" cy="90" r="62" fill="#ffd9a0" fill-opacity="0.16" stroke="#ffd9a0" stroke-width="4"/>
    <circle cx="160" cy="90" r="48" fill="none" stroke="#ffd9a0" stroke-dasharray="6 5" stroke-width="2"/>
    <path d="M126 104 Q146 72 178 78 Q196 82 204 94 Q188 94 176 102 Q154 114 126 104 Z" fill="#ffd9a0" fill-opacity="0.85"/>
    <circle cx="188" cy="84" r="3" fill="#130824"/>
  </svg>`,
  'vis-checker': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <g transform="translate(100,24)">
      <rect x="0" y="0" width="30" height="30" fill="#ff4d5a"/><rect x="30" y="0" width="30" height="30" fill="#f4ecff"/><rect x="60" y="0" width="30" height="30" fill="#ff4d5a"/><rect x="90" y="0" width="30" height="30" fill="#f4ecff"/>
      <rect x="0" y="30" width="30" height="30" fill="#f4ecff"/><rect x="30" y="30" width="30" height="30" fill="#ff4d5a"/><rect x="60" y="30" width="30" height="30" fill="#f4ecff"/><rect x="90" y="30" width="30" height="30" fill="#ff4d5a"/>
      <rect x="0" y="60" width="30" height="30" fill="#ff4d5a"/><rect x="30" y="60" width="30" height="30" fill="#f4ecff"/><rect x="60" y="60" width="30" height="30" fill="#ff4d5a"/><rect x="90" y="60" width="30" height="30" fill="#f4ecff"/>
      <path d="M0 90 L120 90 Q116 124 60 134 Q4 124 0 90 Z" fill="#ff4d5a" fill-opacity="0.7" stroke="#ffd9a0" stroke-width="2.5"/>
    </g>
  </svg>`,
  'vis-eiffel': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <path d="M160 16 L160 32 M153 32 L167 32 L174 88 L192 132 L212 158 L190 158 Q160 116 130 158 L108 158 L128 132 L146 88 Z" fill="#ffd9a0" fill-opacity="0.18" stroke="#ffd9a0" stroke-width="3" stroke-linejoin="round"/>
    <line x1="138" y1="92" x2="182" y2="92" stroke="#ffd9a0" stroke-width="3"/>
    <line x1="126" y1="124" x2="194" y2="124" stroke="#ffd9a0" stroke-width="3"/>
    <line x1="66" y1="158" x2="254" y2="158" stroke="#8f7bb0" stroke-width="2.5"/>
  </svg>`,
  'vis-pisa': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <g transform="rotate(7 160 152)">
      <rect x="134" y="34" width="52" height="118" rx="4" fill="#f4ecff" fill-opacity="0.16" stroke="#ffd9a0" stroke-width="3"/>
      <rect x="142" y="20" width="36" height="16" rx="3" fill="#ffd9a0" fill-opacity="0.24" stroke="#ffd9a0" stroke-width="2.5"/>
      <line x1="134" y1="56" x2="186" y2="56" stroke="#ffd9a0" stroke-width="2"/>
      <line x1="134" y1="78" x2="186" y2="78" stroke="#ffd9a0" stroke-width="2"/>
      <line x1="134" y1="100" x2="186" y2="100" stroke="#ffd9a0" stroke-width="2"/>
      <line x1="134" y1="122" x2="186" y2="122" stroke="#ffd9a0" stroke-width="2"/>
    </g>
    <line x1="64" y1="154" x2="256" y2="154" stroke="#8f7bb0" stroke-width="2.5"/>
  </svg>`,
  'vis-pyramids': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <circle cx="246" cy="48" r="18" fill="#ffd9a0" fill-opacity="0.25" stroke="#ffd9a0" stroke-width="2"/>
    <polygon points="48,148 124,52 198,148" fill="#ffd9a0" fill-opacity="0.22" stroke="#ffd9a0" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="124,52 198,148 148,148" fill="#ffd9a0" fill-opacity="0.1"/>
    <polygon points="154,148 214,76 274,148" fill="#ff6bb0" fill-opacity="0.18" stroke="#ffd9a0" stroke-width="2.5" stroke-linejoin="round"/>
    <line x1="30" y1="148" x2="290" y2="148" stroke="#8f7bb0" stroke-width="2.5"/>
  </svg>`,
  'vis-stonehenge': `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="180" rx="16" fill="#130824"/>
    <g fill="#63f2dc" fill-opacity="0.16" stroke="#63f2dc" stroke-width="2.8" stroke-linejoin="round">
      <rect x="64" y="76" width="22" height="72" rx="3"/>
      <rect x="104" y="76" width="22" height="72" rx="3"/>
      <rect x="56" y="56" width="78" height="20" rx="3"/>
      <rect x="148" y="64" width="24" height="84" rx="3"/>
      <rect x="192" y="64" width="24" height="84" rx="3"/>
      <rect x="140" y="42" width="84" height="22" rx="3"/>
      <rect x="234" y="88" width="22" height="60" rx="3"/>
    </g>
    <line x1="34" y1="148" x2="286" y2="148" stroke="#8f7bb0" stroke-width="2.5"/>
  </svg>`,
}
