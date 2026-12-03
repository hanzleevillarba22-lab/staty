// Chibi avatar builder: pure functions that turn a small config into an SVG string.
// Only palette indexes are stored, so the avatar can never contain arbitrary markup.

export interface ChibiConfig {
  g: number; // 0 = boy, 1 = girl
  hs: number; // hair style
  hc: number; // hair color
  sk: number; // skin tone
  of: number; // outfit
  oc: number; // outfit color
  ac: number; // accessory
  bg: number; // background color
}

export const SKIN_TONES = ['#FFE3CF', '#F8CFA9', '#E8AD7C', '#C98A5B', '#A66B43', '#6F4528'];
export const HAIR_COLORS = ['#2B2118', '#4E2F1A', '#8B5A2B', '#E0B050', '#C8453B', '#F08CB4', '#5F8CE6', '#C9CED8'];
export const OUTFIT_COLORS = ['#3B6FD8', '#E85D75', '#36B37E', '#F2B134', '#8E5BD9', '#F4F4F8', '#2F3A4A', '#FF8A4C'];
export const BG_COLORS = ['#DCE9FF', '#FFE3EC', '#E3F7E8', '#FFF1CC', '#EBDDFF', '#E4EAF2'];

export const HAIR_STYLES = ['Short', 'Spiky', 'Bob', 'Long', 'Ponytail', 'Twin Tails', 'Bun', 'Curly'];
export const OUTFITS = ['T-Shirt', 'Hoodie', 'School Uniform', 'Sailor Dress', 'Jacket', 'Barong / Terno'];
export const ACCESSORIES = ['None', 'Glasses', 'Bow', 'Cap', 'Headphones', 'Flower', 'Cat Ears'];

export const DEFAULT_CHIBI: ChibiConfig = { g: 1, hs: 2, hc: 1, sk: 1, of: 2, oc: 0, ac: 0, bg: 0 };

const LIMITS: Record<keyof ChibiConfig, number> = {
  g: 2,
  hs: HAIR_STYLES.length,
  hc: HAIR_COLORS.length,
  sk: SKIN_TONES.length,
  of: OUTFITS.length,
  oc: OUTFIT_COLORS.length,
  ac: ACCESSORIES.length,
  bg: BG_COLORS.length,
};

export function normalizeChibi(input: Partial<ChibiConfig> | null | undefined): ChibiConfig {
  const out = { ...DEFAULT_CHIBI };
  if (!input) return out;
  for (const key of Object.keys(LIMITS) as Array<keyof ChibiConfig>) {
    const v = Number(input[key]);
    if (Number.isInteger(v) && v >= 0 && v < LIMITS[key]) out[key] = v;
  }
  return out;
}

export const CHIBI_PREFIX = 'chibi:';

export function serializeChibi(cfg: ChibiConfig): string {
  return CHIBI_PREFIX + JSON.stringify(normalizeChibi(cfg));
}

export function parseChibi(value: string | null | undefined): ChibiConfig | null {
  if (!value || !value.startsWith(CHIBI_PREFIX)) return null;
  try {
    return normalizeChibi(JSON.parse(value.slice(CHIBI_PREFIX.length)));
  } catch {
    return null;
  }
}

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) =>
    Math.max(0, Math.min(255, Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// ---------- hair ----------
function hairParts(style: number, h: string, hd: string, tie: string): { back: string; front: string } {
  const bangs = `<path d="M44 90 C38 48 68 32 100 32 C132 32 162 48 156 90 C150 76 142 66 128 62 C116 74 86 76 72 64 C58 70 50 80 44 90 Z" fill="${h}"/>`;
  switch (style) {
    case 0: // short
      return {
        back: '',
        front: `<path d="M42 94 C36 46 68 30 100 30 C132 30 164 46 158 94 C154 80 146 68 134 62 C122 70 108 66 100 58 C92 70 78 72 66 62 C54 70 46 82 42 94 Z" fill="${h}"/>`,
      };
    case 1: // spiky
      return {
        back: '',
        front: `<path d="M42 92 C38 60 46 46 56 40 L58 24 L74 38 L84 16 L98 36 L112 14 L120 36 L138 22 L140 40 C152 48 160 66 158 92 C152 80 146 70 134 64 C122 72 108 66 100 58 C92 70 78 72 66 64 C54 72 46 80 42 92 Z" fill="${h}"/>`,
      };
    case 2: // bob
      return {
        back: `<path d="M38 96 C34 44 66 28 100 28 C134 28 166 44 162 96 L164 148 C164 156 150 158 144 150 L56 150 C50 158 36 156 36 148 Z" fill="${h}"/>`,
        front: `<path d="M44 92 C40 52 66 36 100 36 C134 36 160 52 156 92 C148 78 140 68 126 64 C114 76 86 76 74 64 C60 70 50 80 44 92 Z" fill="${h}"/><path d="M70 64 C84 74 116 74 130 64" stroke="${hd}" stroke-width="2" fill="none" opacity=".35"/>`,
      };
    case 3: // long straight
      return {
        back: `<path d="M38 96 C32 42 66 26 100 26 C134 26 168 42 162 96 L170 196 L136 196 L130 140 L70 140 L64 196 L30 196 Z" fill="${h}"/>`,
        front: bangs,
      };
    case 4: // ponytail
      return {
        back: `<path d="M140 52 C176 44 190 80 178 112 C172 130 160 140 150 134 C162 116 164 92 146 78 Z" fill="${h}"/>`,
        front: `<path d="M42 94 C36 46 68 30 100 30 C132 30 164 46 158 94 C152 78 142 66 126 62 C108 74 76 70 62 60 C52 68 46 80 42 94 Z" fill="${h}"/><circle cx="142" cy="60" r="7" fill="${tie}"/>`,
      };
    case 5: // twin tails
      return {
        back: `<path d="M44 78 C14 74 6 118 22 150 C30 164 44 162 46 148 C36 130 40 108 52 100 Z" fill="${h}"/><path d="M156 78 C186 74 194 118 178 150 C170 164 156 162 154 148 C164 130 160 108 148 100 Z" fill="${h}"/>`,
        front: `${bangs}<circle cx="46" cy="82" r="7" fill="${tie}"/><circle cx="154" cy="82" r="7" fill="${tie}"/>`,
      };
    case 6: // bun
      return {
        back: `<circle cx="100" cy="24" r="22" fill="${h}"/><circle cx="100" cy="24" r="22" fill="none" stroke="${hd}" stroke-width="2" opacity=".3"/>`,
        front: `<path d="M44 92 C40 54 66 36 100 36 C134 36 160 54 156 92 C148 78 140 68 128 62 C114 72 86 72 72 62 C58 68 50 80 44 92 Z" fill="${h}"/><rect x="82" y="38" width="36" height="7" rx="3.5" fill="${tie}"/>`,
      };
    default: // curly
      return {
        back: `<g fill="${h}"><circle cx="48" cy="72" r="24"/><circle cx="152" cy="72" r="24"/><circle cx="62" cy="46" r="26"/><circle cx="138" cy="46" r="26"/><circle cx="100" cy="38" r="28"/><circle cx="40" cy="102" r="16"/><circle cx="160" cy="102" r="16"/></g>`,
        front: `<g fill="${h}"><circle cx="70" cy="56" r="20"/><circle cx="100" cy="50" r="22"/><circle cx="130" cy="56" r="20"/><circle cx="52" cy="76" r="12"/><circle cx="148" cy="76" r="12"/></g>`,
      };
  }
}

// ---------- outfit ----------
function outfitParts(outfit: number, oc: string, skin: string): { base: string; art: string; hood: string } {
  const cream = '#F4EAD5';
  const dark = shade(oc, -0.18);
  switch (outfit) {
    case 0: // t-shirt
      return { base: oc, hood: '', art: `<path d="M84 142 Q100 160 116 142 Z" fill="${skin}"/>` };
    case 1: // hoodie
      return {
        base: oc,
        hood: `<ellipse cx="100" cy="142" rx="46" ry="17" fill="${dark}"/>`,
        art:
          `<path d="M84 143 Q100 158 116 143 Z" fill="${skin}"/>` +
          `<path d="M76 184 Q100 176 124 184 L128 200 L72 200 Z" fill="${dark}" opacity=".55"/>` +
          `<path d="M93 150 L92 168 M107 150 L108 168" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` +
          `<circle cx="92" cy="169" r="2.6" fill="#fff"/><circle cx="108" cy="169" r="2.6" fill="#fff"/>`,
      };
    case 2: // school uniform
      return {
        base: oc,
        hood: '',
        art:
          `<path d="M86 143 L100 172 L114 143 Z" fill="#fff"/>` +
          `<path d="M86 143 L98 160 L80 158 Z M114 143 L102 160 L120 158 Z" fill="#fff" stroke="${dark}" stroke-width="1.2"/>` +
          `<path d="M100 160 L95 170 L100 192 L105 170 Z" fill="#D9435B"/>` +
          `<path d="M80 158 L98 182 M120 158 L102 182" stroke="${dark}" stroke-width="2" opacity=".6"/>` +
          `<circle cx="90" cy="186" r="2" fill="#fff"/><circle cx="110" cy="186" r="2" fill="#fff"/>`,
      };
    case 3: // sailor dress
      return {
        base: oc,
        hood: '',
        art:
          `<path d="M70 150 L100 180 L130 150 L140 164 L100 194 L60 164 Z" fill="#fff"/>` +
          `<path d="M66 160 L100 190 L134 160" stroke="${dark}" stroke-width="2" fill="none"/>` +
          `<path d="M100 176 L86 168 L86 184 Z M100 176 L114 168 L114 184 Z" fill="#E0445E"/><circle cx="100" cy="176" r="4" fill="#C93450"/>`,
      };
    case 4: // jacket
      return {
        base: oc,
        hood: '',
        art:
          `<path d="M84 143 Q100 156 116 143 Z" fill="${skin}"/>` +
          `<path d="M82 142 L100 160 L118 142 L124 150 L100 172 L76 150 Z" fill="${dark}"/>` +
          `<path d="M100 164 L100 200" stroke="#fff" stroke-width="2.5"/>` +
          `<path d="M58 182 H142" stroke="#fff" stroke-width="4" opacity=".85"/>`,
      };
    default: // barong / terno
      return {
        base: cream,
        hood: '',
        art:
          `<path d="M84 143 Q100 156 116 143 Z" fill="${skin}"/>` +
          `<path d="M82 142 L100 164 L118 142 L112 140 L100 154 L88 140 Z" fill="#fff" stroke="${oc}" stroke-width="2"/>` +
          `<path d="M100 164 L100 200" stroke="${oc}" stroke-width="2" opacity=".7"/>` +
          `<g fill="${oc}"><circle cx="100" cy="174" r="2.2"/><circle cx="100" cy="186" r="2.2"/></g>` +
          `<path d="M72 160 Q78 172 76 196 M128 160 Q122 172 124 196" stroke="${oc}" stroke-width="1.6" fill="none" opacity=".55"/>`,
      };
  }
}

// ---------- accessories ----------
function accessory(ac: number, oc: string, h: string): { under: string; over: string } {
  switch (ac) {
    case 1:
      return {
        under: '',
        over: `<g fill="rgba(255,255,255,.25)" stroke="#2B2B33" stroke-width="3"><circle cx="76" cy="100" r="15"/><circle cx="124" cy="100" r="15"/></g><path d="M91 99 H109" stroke="#2B2B33" stroke-width="3"/><path d="M61 98 L50 94 M139 98 L150 94" stroke="#2B2B33" stroke-width="3" stroke-linecap="round"/>`,
      };
    case 2:
      return {
        under: '',
        over: `<g transform="translate(132 50) rotate(18)"><path d="M0 0 L-22 -13 L-22 13 Z M0 0 L22 -13 L22 13 Z" fill="${oc}"/><circle r="6" fill="${shade(oc, -0.2)}"/></g>`,
      };
    case 3:
      return {
        under: '',
        over: `<path d="M44 66 C44 30 70 20 100 20 C130 20 156 30 156 66 Z" fill="${oc}"/><path d="M44 66 H156 C168 66 178 72 178 78 C160 74 140 72 100 72 C70 72 54 72 44 70 Z" fill="${shade(oc, -0.2)}"/><circle cx="100" cy="20" r="5" fill="${shade(oc, -0.2)}"/>`,
      };
    case 4:
      return {
        under: '',
        over: `<path d="M42 100 C32 40 60 22 100 22 C140 22 168 40 158 100" stroke="#2F3340" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="30" y="86" width="20" height="34" rx="9" fill="${oc}"/><rect x="150" y="86" width="20" height="34" rx="9" fill="${oc}"/>`,
      };
    case 5:
      return {
        under: '',
        over: `<g transform="translate(138 52)"><g fill="#FFD1E0"><circle cx="0" cy="-9" r="7"/><circle cx="9" cy="-3" r="7"/><circle cx="6" cy="8" r="7"/><circle cx="-6" cy="8" r="7"/><circle cx="-9" cy="-3" r="7"/></g><circle r="5" fill="#FFC53D"/></g>`,
      };
    case 6:
      return {
        under: `<path d="M48 62 L52 22 L82 44 Z M152 62 L148 22 L118 44 Z" fill="${h}"/><path d="M54 52 L56 32 L72 44 Z M146 52 L144 32 L128 44 Z" fill="#FFB7C9"/>`,
        over: '',
      };
    default:
      return { under: '', over: '' };
  }
}

export function buildChibiSvg(input: Partial<ChibiConfig>): string {
  const c = normalizeChibi(input);
  const skin = SKIN_TONES[c.sk];
  const skinShade = shade(skin, -0.1);
  const h = HAIR_COLORS[c.hc];
  const hd = shade(h, -0.3);
  const oc = OUTFIT_COLORS[c.oc];
  const bg = BG_COLORS[c.bg];
  const girl = c.g === 1;

  const hair = hairParts(c.hs, h, hd, shade(oc, 0));
  const out = outfitParts(c.of, oc, skin);
  const acc = accessory(c.ac, oc, h);
  const sleeve = out.base;
  const sleeveDark = shade(sleeve, -0.12);

  const lashes = girl
    ? `<path d="M68 90 L62 86 M70 87 L66 81 M132 90 L138 86 M130 87 L134 81" stroke="#2A2230" stroke-width="2.4" stroke-linecap="round"/>`
    : '';
  const brows = `<path d="M66 80 Q77 74 88 79 M112 79 Q123 74 134 80" stroke="${hd}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;

  const eye = (cx: number) =>
    `<ellipse cx="${cx}" cy="100" rx="9.5" ry="12.5" fill="#2A2230"/>` +
    `<ellipse cx="${cx}" cy="105" rx="6.5" ry="6.5" fill="#6B4B63" opacity=".75"/>` +
    `<circle cx="${cx - 3.4}" cy="94.5" r="4" fill="#fff"/><circle cx="${cx + 3.6}" cy="107" r="2" fill="#fff"/>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Chibi avatar">` +
    `<rect width="200" height="200" fill="${bg}"/>` +
    acc.under +
    hair.back +
    out.hood +
    `<rect x="90" y="128" width="20" height="18" rx="6" fill="${skinShade}"/>` +
    `<ellipse cx="55" cy="176" rx="12" ry="24" transform="rotate(10 55 176)" fill="${sleeve}"/>` +
    `<ellipse cx="145" cy="176" rx="12" ry="24" transform="rotate(-10 145 176)" fill="${sleeve}"/>` +
    `<circle cx="50" cy="198" r="9" fill="${skin}"/><circle cx="150" cy="198" r="9" fill="${skin}"/>` +
    `<path d="M54 200 C52 160 68 142 100 142 C132 142 148 160 146 200 Z" fill="${sleeve}"/>` +
    `<path d="M54 200 C52 160 68 142 100 142" stroke="${sleeveDark}" stroke-width="1.5" fill="none" opacity=".5"/>` +
    out.art +
    `<circle cx="46" cy="102" r="8" fill="${skin}"/><circle cx="154" cy="102" r="8" fill="${skin}"/>` +
    `<ellipse cx="100" cy="92" rx="54" ry="48" fill="${skin}"/>` +
    `<ellipse cx="64" cy="118" rx="9" ry="5.5" fill="#FF8FA3" opacity="${girl ? 0.6 : 0.4}"/>` +
    `<ellipse cx="136" cy="118" rx="9" ry="5.5" fill="#FF8FA3" opacity="${girl ? 0.6 : 0.4}"/>` +
    eye(76) +
    eye(124) +
    lashes +
    brows +
    `<path d="M100 108 q-2 4 0 5" stroke="${skinShade}" stroke-width="2" stroke-linecap="round" fill="none"/>` +
    `<path d="M91 121 Q100 130 109 121" stroke="#9A4A45" stroke-width="3" stroke-linecap="round" fill="none"/>` +
    hair.front +
    acc.over +
    `</svg>`
  );
}
