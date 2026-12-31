// Flat-style drawings of the 10 animals, as inline SVG on a 300 x 300 grid.
//
// Each drawing has a <g class="hit"> group: invisible, generous shapes over
// the part the question asks about (the dog's tail, the cat's whiskers...).
// A tap inside a hit shape is a correct answer. Hit shapes are kept large
// (radius 40+ on this grid, about 2 cm on a phone) because young kids
// don't tap precisely.

const SHADOW = '<ellipse cx="150" cy="276" rx="92" ry="10" fill="#000" opacity=".12"/>';
const EYE = (x, y, r = 7) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#2B2118"/><circle cx="${x + 2.5}" cy="${y - 2.5}" r="${r / 3}" fill="#fff"/>`;
const SMILE = (y) =>
  `<path d="M150 ${y} L150 ${y + 8} M150 ${y + 8} Q142 ${y + 16} 134 ${y + 10} M150 ${y + 8} Q158 ${y + 16} 166 ${y + 10}" stroke="#2B2118" stroke-width="3" fill="none" stroke-linecap="round"/>`;

const ART = {
  perro: {
    draw: `${SHADOW}
      <path d="M200 236 Q250 222 244 176" stroke="#C9813A" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M95 272 Q90 186 150 181 Q210 186 205 272 Z" fill="#E0A458"/>
      <path d="M126 272 Q126 216 150 213 Q174 216 174 272 Z" fill="#F6E3C3"/>
      <rect x="110" y="238" width="28" height="38" rx="14" fill="#E0A458"/>
      <rect x="162" y="238" width="28" height="38" rx="14" fill="#E0A458"/>
      <rect x="111" y="174" width="78" height="14" rx="7" fill="#D64545"/>
      <circle cx="150" cy="197" r="8" fill="#F2C14E"/>
      <ellipse cx="88" cy="118" rx="22" ry="44" fill="#8B5A2B" transform="rotate(18 88 118)"/>
      <ellipse cx="212" cy="118" rx="22" ry="44" fill="#8B5A2B" transform="rotate(-18 212 118)"/>
      <circle cx="150" cy="113" r="62" fill="#E0A458"/>
      <ellipse cx="177" cy="99" rx="22" ry="20" fill="#C9813A"/>
      <ellipse cx="150" cy="139" rx="34" ry="26" fill="#F6E3C3"/>
      ${EYE(127, 101, 8)}${EYE(173, 101, 8)}
      <ellipse cx="150" cy="127" rx="11" ry="8" fill="#2B2118"/>
      ${SMILE(135)}
      <path d="M144 149 Q150 166 156 149 Z" fill="#F28B9B"/>`,
    hit: `<circle cx="236" cy="206" r="46"/>`,
  },

  gato: {
    draw: `${SHADOW}
      <path d="M200 252 Q262 252 252 192 Q248 172 232 178" stroke="#7D8894" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M100 272 Q94 166 150 158 Q206 166 200 272 Z" fill="#9AA5B1"/>
      <ellipse cx="150" cy="226" rx="26" ry="40" fill="#E9EDF1"/>
      <ellipse cx="128" cy="270" rx="16" ry="9" fill="#E9EDF1"/>
      <ellipse cx="172" cy="270" rx="16" ry="9" fill="#E9EDF1"/>
      <polygon points="100,84 110,30 142,64" fill="#9AA5B1"/>
      <polygon points="109,72 115,44 133,64" fill="#F2B8C6"/>
      <polygon points="200,84 190,30 158,64" fill="#9AA5B1"/>
      <polygon points="191,72 185,44 167,64" fill="#F2B8C6"/>
      <circle cx="150" cy="110" r="56" fill="#9AA5B1"/>
      <path d="M150 56 L150 74 M136 58 L139 72 M164 58 L161 72" stroke="#7D8894" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="150" cy="132" rx="26" ry="18" fill="#E9EDF1"/>
      <ellipse cx="128" cy="104" rx="8" ry="11" fill="#3BAA6B"/><ellipse cx="128" cy="104" rx="3" ry="9" fill="#1E2A22"/>
      <ellipse cx="172" cy="104" rx="8" ry="11" fill="#3BAA6B"/><ellipse cx="172" cy="104" rx="3" ry="9" fill="#1E2A22"/>
      <path d="M144 124 L156 124 L150 131 Z" fill="#E98A9A"/>
      <path d="M150 131 Q144 139 138 135 M150 131 Q156 139 162 135" stroke="#2B2118" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M122 130 L80 122 M122 137 L80 140 M178 130 L220 122 M178 137 L220 140" stroke="#2B2118" stroke-width="2.5" stroke-linecap="round"/>`,
    hit: `<ellipse cx="150" cy="133" rx="84" ry="32"/>`,
  },

  ardilla: {
    draw: `${SHADOW}
      <path d="M186 262 Q264 250 254 170 Q248 108 198 98 Q236 130 224 172 Q214 212 176 232 Z" fill="#C46A2E"/>
      <path d="M208 122 Q244 152 232 200" stroke="#E08A4A" stroke-width="10" fill="none" stroke-linecap="round"/>
      <ellipse cx="145" cy="220" rx="48" ry="54" fill="#D9803F"/>
      <ellipse cx="140" cy="230" rx="28" ry="38" fill="#F3D9B8"/>
      <ellipse cx="120" cy="272" rx="20" ry="8" fill="#B5622A"/>
      <ellipse cx="166" cy="272" rx="20" ry="8" fill="#B5622A"/>
      <ellipse cx="116" cy="104" rx="10" ry="17" fill="#D9803F" transform="rotate(-15 116 104)"/>
      <ellipse cx="162" cy="102" rx="10" ry="17" fill="#D9803F" transform="rotate(15 162 102)"/>
      <circle cx="140" cy="140" r="40" fill="#D9803F"/>
      <ellipse cx="140" cy="157" rx="17" ry="12" fill="#F3D9B8"/>
      ${EYE(125, 136, 6)}${EYE(155, 136, 6)}
      <circle cx="140" cy="151" r="4.5" fill="#2B2118"/>
      <ellipse cx="140" cy="194" rx="12" ry="14" fill="#8B5A2B"/>
      <path d="M128 186 Q140 176 152 186 Z" fill="#6E4520"/>
      <ellipse cx="126" cy="196" rx="8" ry="6" fill="#B5622A"/>
      <ellipse cx="154" cy="196" rx="8" ry="6" fill="#B5622A"/>`,
    hit: `<ellipse cx="226" cy="180" rx="52" ry="84"/>`,
  },

  murcielago: {
    draw: `
      <path d="M130 130 Q80 80 22 104 Q36 130 30 160 Q52 150 66 172 Q84 160 100 186 Q116 170 132 190 Z" fill="#4A4060"/>
      <path d="M170 130 Q220 80 278 104 Q264 130 270 160 Q248 150 234 172 Q216 160 200 186 Q184 170 168 190 Z" fill="#4A4060"/>
      <path d="M132 140 L40 110 M132 150 L62 166 M134 162 L100 184 M168 140 L260 110 M168 150 L238 166 M166 162 L200 184" stroke="#6E6386" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="150" cy="172" rx="38" ry="52" fill="#6E6386"/>
      <ellipse cx="150" cy="186" rx="22" ry="32" fill="#9A8FB0"/>
      <path d="M138 222 l-4 14 M146 224 l0 14 M154 224 l0 14 M162 222 l4 14" stroke="#4A4060" stroke-width="4" stroke-linecap="round"/>
      <polygon points="112,96 104,44 138,80" fill="#6E6386"/><polygon points="116,86 111,58 131,78" fill="#E7A9C0"/>
      <polygon points="188,96 196,44 162,80" fill="#6E6386"/><polygon points="184,86 189,58 169,78" fill="#E7A9C0"/>
      <circle cx="150" cy="112" r="40" fill="#6E6386"/>
      ${EYE(134, 108, 7)}${EYE(166, 108, 7)}
      <ellipse cx="150" cy="122" rx="6" ry="4" fill="#2B2118"/>
      <path d="M136 132 Q150 144 164 132" stroke="#2B2118" stroke-width="3" fill="none" stroke-linecap="round"/>
      <polygon points="140,135 145,136 142,144" fill="#fff"/><polygon points="155,136 160,135 158,144" fill="#fff"/>
      <circle cx="124" cy="124" r="7" fill="#E7A9C0" opacity=".5"/><circle cx="176" cy="124" r="7" fill="#E7A9C0" opacity=".5"/>`,
    hit: `<ellipse cx="70" cy="142" rx="62" ry="50"/><ellipse cx="230" cy="142" rx="62" ry="50"/>`,
  },

  buho: {
    draw: `
      <rect x="56" y="266" width="188" height="11" rx="5" fill="#7A5A3A"/>
      <polygon points="96,114 90,68 126,98" fill="#8C6A4F"/>
      <polygon points="204,114 210,68 174,98" fill="#8C6A4F"/>
      <ellipse cx="150" cy="180" rx="72" ry="92" fill="#8C6A4F"/>
      <path d="M80 168 Q64 220 92 254 Q102 210 96 168 Z" fill="#6E5039"/>
      <path d="M220 168 Q236 220 208 254 Q198 210 204 168 Z" fill="#6E5039"/>
      <ellipse cx="150" cy="216" rx="46" ry="50" fill="#E8D3B0"/>
      <path d="M128 196 l7 7 l7 -7 M158 196 l7 7 l7 -7 M143 222 l7 7 l7 -7" stroke="#C9A97E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="122" cy="138" r="30" fill="#F3E6D0"/><circle cx="178" cy="138" r="30" fill="#F3E6D0"/>
      <circle cx="122" cy="138" r="18" fill="#F2C14E"/><circle cx="178" cy="138" r="18" fill="#F2C14E"/>
      ${EYE(122, 138, 10)}${EYE(178, 138, 10)}
      <path d="M142 160 L158 160 L150 176 Z" fill="#E8A33A"/>
      <path d="M124 266 l-6 8 M130 266 l0 9 M136 266 l6 8 M164 266 l-6 8 M170 266 l0 9 M176 266 l6 8" stroke="#E8A33A" stroke-width="4" stroke-linecap="round"/>`,
    hit: `<circle cx="122" cy="138" r="40"/><circle cx="178" cy="138" r="40"/>`,
  },

  leon: {
    draw: `${SHADOW}
      <path d="M204 246 Q256 240 250 198" stroke="#D9A441" stroke-width="12" fill="none" stroke-linecap="round"/>
      <circle cx="250" cy="192" r="11" fill="#A0522D"/>
      <path d="M98 272 Q94 196 150 190 Q206 196 202 272 Z" fill="#E8B44F"/>
      <rect x="110" y="236" width="28" height="38" rx="14" fill="#E8B44F"/>
      <rect x="162" y="236" width="28" height="38" rx="14" fill="#E8B44F"/>
      <circle cx="150" cy="112" r="76" fill="#B8642A"/>
      <circle cx="220" cy="112" r="24" fill="#B8642A"/><circle cx="200" cy="162" r="24" fill="#B8642A"/>
      <circle cx="150" cy="182" r="24" fill="#B8642A"/><circle cx="100" cy="162" r="24" fill="#B8642A"/>
      <circle cx="80" cy="112" r="24" fill="#B8642A"/><circle cx="100" cy="62" r="24" fill="#B8642A"/>
      <circle cx="150" cy="42" r="24" fill="#B8642A"/><circle cx="200" cy="62" r="24" fill="#B8642A"/>
      <circle cx="112" cy="76" r="14" fill="#F0C060"/><circle cx="188" cy="76" r="14" fill="#F0C060"/>
      <circle cx="150" cy="114" r="52" fill="#F0C060"/>
      <ellipse cx="150" cy="136" rx="28" ry="20" fill="#FBE3B0"/>
      ${EYE(130, 106)}${EYE(170, 106)}
      <path d="M140 124 L160 124 L150 135 Z" fill="#6B3A2A"/>
      ${SMILE(135)}`,
    // A ring around the face: the mane, not the face itself.
    hit: `<path fill-rule="evenodd" d="M46 112 a104 104 0 1 0 208 0 a104 104 0 1 0 -208 0 Z M100 114 a50 50 0 1 1 100 0 a50 50 0 1 1 -100 0 Z"/>`,
  },

  serpiente: {
    draw: `${SHADOW}
      <ellipse cx="150" cy="250" rx="94" ry="26" fill="#4E9A3E"/>
      <ellipse cx="150" cy="244" rx="88" ry="22" fill="#6BBF59"/>
      <ellipse cx="150" cy="220" rx="72" ry="22" fill="#4E9A3E"/>
      <ellipse cx="150" cy="214" rx="66" ry="18" fill="#7CCB63"/>
      <ellipse cx="156" cy="192" rx="50" ry="18" fill="#4E9A3E"/>
      <ellipse cx="156" cy="187" rx="44" ry="14" fill="#6BBF59"/>
      <circle cx="96" cy="246" r="6" fill="#F2C14E"/><circle cx="150" cy="252" r="6" fill="#F2C14E"/><circle cx="204" cy="246" r="6" fill="#F2C14E"/>
      <circle cx="116" cy="216" r="5" fill="#F2C14E"/><circle cx="184" cy="216" r="5" fill="#F2C14E"/>
      <path d="M186 188 Q214 150 180 118 Q160 100 150 84" stroke="#6BBF59" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M186 188 Q214 150 180 118 Q160 100 150 84" stroke="#D6EFB0" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="136" cy="74" rx="38" ry="28" fill="#6BBF59"/>
      ${EYE(124, 64, 6.5)}${EYE(150, 62, 6.5)}
      <path d="M112 86 Q122 92 132 86" stroke="#2B2118" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="112" cy="76" r="6" fill="#F2A0A0" opacity=".5"/>
      <path d="M102 84 L80 88 M80 88 L68 80 M80 88 L68 96" stroke="#D64545" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    hit: `<circle cx="80" cy="88" r="44"/>`,
  },

  mono: {
    draw: `${SHADOW}
      <path d="M196 252 Q264 252 256 190 Q252 150 222 156 Q204 160 214 178" stroke="#7A4E2D" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="150" cy="220" rx="50" ry="52" fill="#8B5A35"/>
      <ellipse cx="150" cy="230" rx="30" ry="36" fill="#E8C9A0"/>
      <ellipse cx="118" cy="268" rx="20" ry="9" fill="#E8C9A0"/>
      <ellipse cx="182" cy="268" rx="20" ry="9" fill="#E8C9A0"/>
      <path d="M106 200 Q86 236 112 252" stroke="#8B5A35" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M194 200 Q214 236 188 252" stroke="#8B5A35" stroke-width="18" fill="none" stroke-linecap="round"/>
      <circle cx="96" cy="118" r="20" fill="#8B5A35"/><circle cx="96" cy="118" r="11" fill="#E8C9A0"/>
      <circle cx="204" cy="118" r="20" fill="#8B5A35"/><circle cx="204" cy="118" r="11" fill="#E8C9A0"/>
      <circle cx="150" cy="118" r="52" fill="#8B5A35"/>
      <ellipse cx="136" cy="114" rx="22" ry="24" fill="#E8C9A0"/>
      <ellipse cx="164" cy="114" rx="22" ry="24" fill="#E8C9A0"/>
      <ellipse cx="150" cy="140" rx="32" ry="22" fill="#E8C9A0"/>
      ${EYE(136, 110, 6.5)}${EYE(164, 110, 6.5)}
      <circle cx="145" cy="134" r="2.5" fill="#5A3A22"/><circle cx="155" cy="134" r="2.5" fill="#5A3A22"/>
      <path d="M136 146 Q150 156 164 146" stroke="#5A3A22" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    hit: `<ellipse cx="236" cy="206" rx="46" ry="64"/>`,
  },

  quetzal: {
    draw: `
      <path d="M150 150 Q140 220 118 292 Q132 294 140 272 Q152 220 160 150 Z" fill="#2F9E6E"/>
      <path d="M158 150 Q166 220 178 290 Q190 288 184 268 Q174 214 168 150 Z" fill="#3BB37A"/>
      <rect x="40" y="148" width="220" height="10" rx="5" fill="#7A5A3A"/>
      <ellipse cx="66" cy="142" rx="14" ry="7" fill="#6BBF59" transform="rotate(-20 66 142)"/>
      <ellipse cx="236" cy="142" rx="14" ry="7" fill="#6BBF59" transform="rotate(20 236 142)"/>
      <ellipse cx="156" cy="110" rx="34" ry="44" fill="#2F9E6E"/>
      <ellipse cx="160" cy="128" rx="22" ry="24" fill="#D64545"/>
      <path d="M168 94 Q198 118 182 156 Q166 128 160 98 Z" fill="#237A55"/>
      <path d="M136 52 Q150 28 170 50 Q156 44 146 56 Z" fill="#3BB37A"/>
      <circle cx="150" cy="72" r="26" fill="#3BB37A"/>
      ${EYE(142, 70, 5)}
      <path d="M124 76 L136 69 L136 83 Z" fill="#F2C14E"/>
      <path d="M146 148 l-3 8 M154 148 l0 8 M162 148 l3 8" stroke="#E8A33A" stroke-width="3.5" stroke-linecap="round"/>`,
    hit: `<ellipse cx="150" cy="226" rx="52" ry="70"/>`,
  },

  oso: {
    draw: `${SHADOW}
      <ellipse cx="150" cy="174" rx="56" ry="24" fill="#7A5233"/>
      <path d="M88 272 Q84 180 150 172 Q216 180 212 272 Z" fill="#8B5E3C"/>
      <ellipse cx="150" cy="232" rx="36" ry="36" fill="#B88A5E"/>
      <ellipse cx="112" cy="260" rx="24" ry="14" fill="#7A5233"/>
      <ellipse cx="188" cy="260" rx="24" ry="14" fill="#7A5233"/>
      <path d="M100 268 l-2 9 M110 270 l0 9 M120 268 l2 9 M180 268 l-2 9 M190 270 l0 9 M200 268 l2 9" stroke="#F3E6D0" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="106" cy="74" r="18" fill="#8B5E3C"/><circle cx="106" cy="74" r="9" fill="#B88A5E"/>
      <circle cx="194" cy="74" r="18" fill="#8B5E3C"/><circle cx="194" cy="74" r="9" fill="#B88A5E"/>
      <circle cx="150" cy="112" r="54" fill="#8B5E3C"/>
      <ellipse cx="150" cy="134" rx="28" ry="22" fill="#B88A5E"/>
      ${EYE(130, 104, 6.5)}${EYE(170, 104, 6.5)}
      <ellipse cx="150" cy="124" rx="11" ry="8" fill="#2B2118"/>
      ${SMILE(132)}`,
    hit: `<ellipse cx="110" cy="264" rx="42" ry="28"/><ellipse cx="190" cy="264" rx="42" ry="28"/>`,
  },
};

// Papá's face, drawn from his photo: short, wavy dark hair swept back with
// a little gray, black rectangular glasses, no beard. It stands in
// for him wherever the app shows who is talking.
const PAPA_FACE = `
  <path d="M58 300 Q66 238 150 230 Q234 238 242 300 Z" fill="#F4F4F2"/>
  <path d="M124 232 Q150 250 176 232" stroke="#E1E1DC" stroke-width="6" fill="none"/>
  <rect x="128" y="186" width="44" height="50" rx="16" fill="#C98E5E"/>
  <ellipse cx="86" cy="142" rx="14" ry="22" fill="#D39B6A"/><ellipse cx="214" cy="142" rx="14" ry="22" fill="#D39B6A"/>
  <ellipse cx="150" cy="134" rx="64" ry="80" fill="#D9A577"/>
  <path d="M94 160 Q98 216 150 216 Q202 216 206 160 Q192 200 150 202 Q108 200 94 160 Z" fill="#B98A63" opacity=".35"/>
  <path d="M84 132 Q72 78 100 58 Q114 40 138 44 Q154 30 174 40 Q200 38 210 62 Q224 88 216 128 Q210 98 194 90 Q166 76 130 82 Q104 88 92 120 Z" fill="#2B2622"/>
  <path d="M104 66 Q118 54 132 64 Q146 50 162 62 Q178 50 194 64" stroke="#5A5652" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M114 80 Q128 70 142 78 Q158 66 176 78" stroke="#7A7672" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M102 112 Q118 104 136 109 M164 109 Q182 104 198 112" stroke="#2B2622" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${EYE(121, 137, 5)}${EYE(179, 137, 5)}
  <rect x="102" y="123" width="38" height="29" rx="7" fill="#fff" fill-opacity=".18" stroke="#1A1A1A" stroke-width="6"/>
  <rect x="160" y="123" width="38" height="29" rx="7" fill="#fff" fill-opacity=".18" stroke="#1A1A1A" stroke-width="6"/>
  <path d="M140 133 L160 133 M102 129 L82 127 M198 129 L218 127" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/>
  <path d="M150 146 Q144 168 150 172 Q156 172 160 168" stroke="#B47F53" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M128 188 Q150 200 172 186" stroke="#8C4F3A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const papaSvg = () => `<svg class="art face" viewBox="0 0 300 300" aria-label="papá">${PAPA_FACE}</svg>`;

// The full <svg> for one animal. withHits adds the invisible tap zones.
function animalSvg(id, withHits = true) {
  const a = ART[id];
  if (!a) return "";
  const hits = withHits ? `<g class="hit" fill="transparent">${a.hit}</g>` : "";
  return `<svg class="art" viewBox="0 0 300 300" aria-hidden="true">${a.draw}${hits}</svg>`;
}
