import React from 'react';
import { IllustrationId } from '../types/gift';

interface Props {
  id: IllustrationId;
  captionTag?: string;
  className?: string;
}

const SVG_FONT =
  "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif";

const GRADIENT_STOPS: Record<IllustrationId, Array<{ offset: string; color: string }>> = {
  'lover-midnight': [
    { offset: '0%', color: '#26293B' },
    { offset: '65%', color: '#3B3A54' },
    { offset: '100%', color: '#6D4B4B' },
  ],
  'lover-station': [
    { offset: '0%', color: '#F5C9B0' },
    { offset: '55%', color: '#E69173' },
    { offset: '100%', color: '#63453B' },
  ],
  'lover-cat': [
    { offset: '0%', color: '#FAF0E2' },
    { offset: '100%', color: '#EAD6BE' },
  ],
  'lover-fireworks': [
    { offset: '0%', color: '#1E2436' },
    { offset: '70%', color: '#383044' },
    { offset: '100%', color: '#7C433B' },
  ],
  'friend-ddl': [
    { offset: '0%', color: '#23313B' },
    { offset: '100%', color: '#4A555E' },
  ],
  'friend-canteen': [
    { offset: '0%', color: '#FBEBD6' },
    { offset: '100%', color: '#F1CFA9' },
  ],
  'friend-campus': [
    { offset: '0%', color: '#3C4E5A' },
    { offset: '65%', color: '#5C706B' },
    { offset: '100%', color: '#2C5E4F' },
  ],
  'friend-sea': [
    { offset: '0%', color: '#F7D5B9' },
    { offset: '52%', color: '#EE9B7B' },
    { offset: '100%', color: '#3E6B6B' },
  ],
  'family-coat': [
    { offset: '0%', color: '#DCE4E8' },
    { offset: '100%', color: '#F5ECE1' },
  ],
  'family-parcel': [
    { offset: '0%', color: '#F5E6D3' },
    { offset: '100%', color: '#E5CAA8' },
  ],
  'family-kitchen': [
    { offset: '0%', color: '#F4DEC2' },
    { offset: '100%', color: '#D99B72' },
  ],
  'family-envelope': [
    { offset: '0%', color: '#F8ECDD' },
    { offset: '100%', color: '#E8CEB2' },
  ],
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSceneMarkup(id: IllustrationId, captionTag?: string): string {
  const catLabel = escapeXml((captionTag || 'Zzz').slice(0, 6));
  const ddlLabel = escapeXml((captionTag || 'NIGHT').slice(0, 5));

  switch (id) {
    case 'lover-midnight':
      return `<g>
        <circle cx="255" cy="48" r="18" fill="#FDE8C8"/>
        <circle cx="263" cy="44" r="15" fill="#2A2C40"/>
        <circle cx="62" cy="42" r="1.8" fill="#FFFDF9" opacity="0.8"/>
        <circle cx="115" cy="30" r="1.3" fill="#FFFDF9" opacity="0.7"/>
        <circle cx="195" cy="54" r="1.6" fill="#FFFDF9" opacity="0.8"/>
        <path d="M0 178 L34 178 L34 134 L68 134 L68 165 L102 165 L102 118 L146 118 L146 155 L192 155 L192 126 L236 126 L236 160 L278 160 L278 136 L320 136 L320 240 L0 240 Z" fill="#1D1F2E"/>
        <rect x="114" y="132" width="8" height="10" fill="#F8C87A" rx="1"/>
        <rect x="128" y="148" width="8" height="10" fill="#E06D53" rx="1"/>
        <rect x="206" y="140" width="8" height="10" fill="#F8C87A" rx="1"/>
        <rect x="0" y="196" width="320" height="44" fill="#3A2A22"/>
        <path d="M138 156 L168 156 L164 202 L142 202 Z" fill="#FFFDF9"/>
        <path d="M140 166 L166 166 L164 202 L142 202 Z" fill="#D4A484"/>
        <rect x="135" y="152" width="36" height="6" rx="3" fill="#E06D53"/>
        <line x1="158" y1="136" x2="154" y2="156" stroke="#4A3728" stroke-width="3" stroke-linecap="round"/>
        <path d="M145 144 Q140 134 147 125" stroke="#FFFDF9" stroke-width="1.6" fill="none" opacity="0.65"/>
        <path d="M167 142 Q173 132 166 123" stroke="#FFFDF9" stroke-width="1.6" fill="none" opacity="0.65"/>
      </g>`;
    case 'lover-station':
      return `<g>
        <circle cx="160" cy="116" r="42" fill="#FFF3D9" opacity="0.88"/>
        <path d="M0 148 Q95 126 190 146 T320 138 L320 175 L0 175 Z" fill="#9E6856" opacity="0.7"/>
        <rect x="0" y="168" width="320" height="72" fill="#4A3728"/>
        <line x1="0" y1="176" x2="320" y2="176" stroke="#E8B87D" stroke-width="3" stroke-dasharray="10 6"/>
        <path d="M18 166 Q65 118 148 118 L242 118 L242 166 Z" fill="#FFFDF9"/>
        <path d="M34 148 L242 148 L242 155 L28 155 Z" fill="#E06D53"/>
        <rect x="108" y="128" width="36" height="14" rx="4" fill="#3B4958"/>
        <rect x="156" y="128" width="36" height="14" rx="4" fill="#3B4958"/>
        <rect x="202" y="128" width="28" height="14" rx="4" fill="#3B4958"/>
        <circle cx="272" cy="144" r="7" fill="#FFFDF9"/>
        <path d="M262 178 L266 154 L278 154 L282 178 Z" fill="#E06D53"/>
        <rect x="286" y="164" width="12" height="16" rx="2" fill="#C9924A"/>
      </g>`;
    case 'lover-cat':
      return `<g>
        <polygon points="0,0 180,0 280,240 0,240" fill="#FFFDF9" opacity="0.45"/>
        <ellipse cx="160" cy="176" rx="96" ry="34" fill="#2C5E4F"/>
        <ellipse cx="160" cy="170" rx="88" ry="28" fill="#3B7765"/>
        <ellipse cx="158" cy="154" rx="52" ry="32" fill="#E6924D"/>
        <path d="M138 128 Q144 142 138 150" stroke="#B85F24" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M156 125 Q162 140 156 149" stroke="#B85F24" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M174 128 Q180 142 174 150" stroke="#B85F24" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="114" cy="148" r="24" fill="#EB9C58"/>
        <polygon points="96,133 100,112 114,127" fill="#E6924D"/>
        <polygon points="116,127 130,112 134,133" fill="#E6924D"/>
        <path d="M101 148 Q106 152 111 148" stroke="#4A3728" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M119 148 Q124 152 129 148" stroke="#4A3728" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <circle cx="115" cy="155" r="2.5" fill="#E06D53"/>
        <path d="M206 158 Q232 158 228 176 Q220 190 190 184" stroke="#E6924D" stroke-width="13" fill="none" stroke-linecap="round"/>
        <rect x="202" y="42" width="84" height="28" rx="14" fill="#FFFDF9" stroke="#E5D8C8"/>
        <text x="244" y="61" text-anchor="middle" fill="#4A3728" font-size="12" font-weight="bold" font-family="${SVG_FONT}">${catLabel}</text>
      </g>`;
    case 'lover-fireworks':
      return `<g>
        <g stroke="#F8C87A" stroke-width="2" stroke-linecap="round">
          <line x1="92" y1="68" x2="92" y2="38"/><line x1="92" y1="68" x2="116" y2="48"/>
          <line x1="92" y1="68" x2="122" y2="72"/><line x1="92" y1="68" x2="112" y2="94"/>
          <line x1="92" y1="68" x2="66" y2="90"/><line x1="92" y1="68" x2="62" y2="66"/>
          <line x1="92" y1="68" x2="70" y2="44"/>
        </g>
        <g stroke="#E06D53" stroke-width="2.2" stroke-linecap="round">
          <line x1="224" y1="84" x2="224" y2="48"/><line x1="224" y1="84" x2="254" y2="58"/>
          <line x1="224" y1="84" x2="260" y2="88"/><line x1="224" y1="84" x2="246" y2="114"/>
          <line x1="224" y1="84" x2="196" y2="112"/><line x1="224" y1="84" x2="188" y2="82"/>
          <line x1="224" y1="84" x2="198" y2="56"/>
        </g>
        <circle cx="92" cy="68" r="5" fill="#FFFDF9"/>
        <circle cx="224" cy="84" r="6" fill="#FFFDF9"/>
        <path d="M0 192 Q160 176 320 192 L320 240 L0 240 Z" fill="#231D29"/>
        <circle cx="144" cy="146" r="10" fill="#FFFDF9"/>
        <path d="M132 192 L136 160 L152 160 L156 192 Z" fill="#4A3728"/>
        <circle cx="176" cy="150" r="9.5" fill="#FFFDF9"/>
        <path d="M164 192 L168 163 L184 163 L188 192 Z" fill="#E06D53"/>
        <path d="M150 172 L170 172" stroke="#F8C87A" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    case 'friend-ddl':
      return `<g>
        <rect x="0" y="168" width="320" height="72" fill="#6E523E"/>
        <polygon points="75,54 32,168 158,168" fill="#FDE6B8" opacity="0.22"/>
        <path d="M56 54 L94 54 L86 38 L64 38 Z" fill="#E06D53"/>
        <path d="M75 38 L52 96 L52 168" stroke="#D9C3AE" stroke-width="5" fill="none" stroke-linecap="round"/>
        <rect x="116" y="110" width="96" height="58" rx="4" fill="#FFFDF9" stroke="#2D353C" stroke-width="4"/>
        <rect x="104" y="166" width="120" height="6" rx="2" fill="#D8CFC4"/>
        <line x1="128" y1="126" x2="196" y2="126" stroke="#8C7362" stroke-width="3"/>
        <line x1="128" y1="138" x2="176" y2="138" stroke="#E06D53" stroke-width="3"/>
        <line x1="128" y1="150" x2="188" y2="150" stroke="#8C7362" stroke-width="3"/>
        <rect x="238" y="142" width="26" height="26" rx="4" fill="#FFFDF9"/>
        <path d="M264 148 Q274 148 274 155 Q274 162 264 162" stroke="#FFFDF9" stroke-width="3" fill="none"/>
        <circle cx="262" cy="56" r="24" fill="#FFFDF9" opacity="0.92"/>
        <text x="262" y="61" text-anchor="middle" fill="#B84A32" font-size="11.5" font-weight="bold" font-family="${SVG_FONT}">${ddlLabel}</text>
      </g>`;
    case 'friend-canteen':
      return `<g>
        <rect x="0" y="140" width="320" height="100" fill="#E6CCB2"/>
        <ellipse cx="160" cy="148" rx="74" ry="22" fill="#FFFDF9" stroke="#2C5E4F" stroke-width="4"/>
        <path d="M86 148 Q94 206 160 206 Q226 206 234 148 Z" fill="#2C5E4F"/>
        <ellipse cx="160" cy="148" rx="64" ry="15" fill="#F2BA5A"/>
        <circle cx="142" cy="146" r="7" fill="#FFFDF9"/>
        <circle cx="168" cy="149" r="8" fill="#FFFDF9"/>
        <circle cx="185" cy="144" r="5" fill="#E06D53"/>
        <line x1="94" y1="90" x2="138" y2="146" stroke="#4A3728" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="106" y1="86" x2="146" y2="144" stroke="#4A3728" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="224" y1="92" x2="180" y2="146" stroke="#E06D53" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="236" y1="96" x2="188" y2="146" stroke="#E06D53" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M135 112 Q128 96 138 82" stroke="#FFFDF9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M164 108 Q172 90 162 74" stroke="#FFFDF9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M192 114 Q186 98 196 84" stroke="#FFFDF9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </g>`;
    case 'friend-campus':
      return `<g>
        <ellipse cx="160" cy="215" rx="220" ry="72" fill="#B85B46"/>
        <ellipse cx="160" cy="222" rx="176" ry="52" fill="#2C5E4F"/>
        <ellipse cx="160" cy="215" rx="200" ry="62" fill="none" stroke="#FFFDF9" stroke-width="2" opacity="0.65"/>
        <line x1="64" y1="46" x2="64" y2="148" stroke="#D8CFC4" stroke-width="4"/>
        <rect x="46" y="34" width="36" height="14" rx="3" fill="#FFFDF9"/>
        <circle cx="64" cy="41" r="24" fill="#FFFDF9" opacity="0.18"/>
        <circle cx="142" cy="134" r="9" fill="#FFFDF9"/>
        <path d="M131 174 L135 146 L149 146 L153 174 Z" fill="#F2C894"/>
        <circle cx="176" cy="136" r="9" fill="#FFFDF9"/>
        <path d="M165 174 L169 148 L183 148 L187 174 Z" fill="#E06D53"/>
        <path d="M210 88 Q245 80 278 90" stroke="#FFFDF9" stroke-width="2" fill="none" opacity="0.55" stroke-linecap="round"/>
        <path d="M224 102 Q254 96 286 104" stroke="#FFFDF9" stroke-width="2" fill="none" opacity="0.4" stroke-linecap="round"/>
      </g>`;
    case 'friend-sea':
      return `<g>
        <circle cx="160" cy="128" r="36" fill="#FFF6DC"/>
        <rect x="0" y="132" width="320" height="108" fill="#2C5E4F"/>
        <path d="M124 148 L196 148 M136 162 L184 162 M146 176 L174 176" stroke="#F8D59B" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
        <path d="M0 194 L320 178 L320 240 L0 240 Z" fill="#4A3728"/>
        <path d="M72 68 Q80 60 88 68 Q96 60 104 68" stroke="#4A3728" stroke-width="2.2" fill="none"/>
        <path d="M218 54 Q224 47 230 54 Q236 47 242 54" stroke="#4A3728" stroke-width="2" fill="none"/>
        <circle cx="144" cy="156" r="8" fill="#FFFDF9"/>
        <rect x="136" y="166" width="16" height="22" rx="4" fill="#E06D53"/>
        <circle cx="176" cy="154" r="8" fill="#FFFDF9"/>
        <rect x="168" y="164" width="16" height="22" rx="4" fill="#F2C894"/>
      </g>`;
    case 'family-coat':
      return `<g>
        <circle cx="48" cy="44" r="3" fill="#FFFDF9"/>
        <circle cx="98" cy="72" r="2.5" fill="#FFFDF9"/>
        <circle cx="226" cy="48" r="3" fill="#FFFDF9"/>
        <circle cx="272" cy="84" r="2.5" fill="#FFFDF9"/>
        <circle cx="160" cy="34" r="2" fill="#FFFDF9"/>
        <path d="M108 98 Q160 124 212 98 L218 134 Q160 156 102 134 Z" fill="#E06D53"/>
        <rect x="164" y="122" width="38" height="82" rx="6" fill="#C95940"/>
        <line x1="168" y1="146" x2="198" y2="146" stroke="#FFFDF9" stroke-width="3" opacity="0.6"/>
        <line x1="168" y1="164" x2="198" y2="164" stroke="#FFFDF9" stroke-width="3" opacity="0.6"/>
        <line x1="169" y1="204" x2="169" y2="218" stroke="#C95940" stroke-width="3"/>
        <line x1="179" y1="204" x2="179" y2="218" stroke="#C95940" stroke-width="3"/>
        <line x1="189" y1="204" x2="189" y2="218" stroke="#C95940" stroke-width="3"/>
        <line x1="198" y1="204" x2="198" y2="218" stroke="#C95940" stroke-width="3"/>
        <rect x="64" y="54" width="84" height="30" rx="15" fill="#FFFDF9"/>
        <text x="106" y="74" text-anchor="middle" fill="#4A3728" font-size="13" font-weight="bold" font-family="${SVG_FONT}">天冷加衣</text>
      </g>`;
    case 'family-parcel':
      return `<g>
        <rect x="82" y="92" width="156" height="106" rx="8" fill="#C9924A" stroke="#4A3728" stroke-width="2.5"/>
        <line x1="160" y1="92" x2="160" y2="198" stroke="#E06D53" stroke-width="14" opacity="0.85"/>
        <line x1="82" y1="138" x2="238" y2="138" stroke="#E06D53" stroke-width="10" opacity="0.85"/>
        <rect x="100" y="106" width="86" height="44" rx="4" fill="#FFFDF9" stroke="#8C7362"/>
        <line x1="110" y1="120" x2="174" y2="120" stroke="#4A3728" stroke-width="2.5"/>
        <line x1="110" y1="132" x2="156" y2="132" stroke="#8C7362" stroke-width="2"/>
        <ellipse cx="144" cy="84" rx="18" ry="10" fill="#E06D53"/>
        <ellipse cx="176" cy="84" rx="18" ry="10" fill="#E06D53"/>
        <circle cx="160" cy="86" r="7" fill="#B84A32"/>
        <text x="160" y="222" text-anchor="middle" fill="#4A3728" font-size="13" font-weight="bold" font-family="${SVG_FONT}">家里寄来的味道</text>
      </g>`;
    case 'family-kitchen':
      return `<g>
        <line x1="160" y1="0" x2="160" y2="42" stroke="#4A3728" stroke-width="3"/>
        <path d="M126 64 Q160 30 194 64 Z" fill="#E06D53"/>
        <polygon points="126,64 194,64 256,196 64,196" fill="#FFF8E2" opacity="0.28"/>
        <rect x="0" y="170" width="320" height="70" fill="#6E4F3A"/>
        <ellipse cx="160" cy="144" rx="50" ry="16" fill="#B84A32"/>
        <path d="M110 144 Q112 192 160 192 Q208 192 210 144 Z" fill="#4A3728"/>
        <ellipse cx="160" cy="144" rx="42" ry="11" fill="#F2C879"/>
        <path d="M142 124 Q134 108 144 94" stroke="#FFFDF9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M176 122 Q184 106 174 92" stroke="#FFFDF9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </g>`;
    case 'family-envelope':
      return `<g>
        <rect x="66" y="72" width="188" height="122" rx="10" fill="#FFFDF9" stroke="#C9924A" stroke-width="2.5"/>
        <path d="M66 76 L160 142 L254 76" fill="none" stroke="#E06D53" stroke-width="2.5"/>
        <circle cx="160" cy="142" r="18" fill="#E06D53"/>
        <text x="160" y="147" text-anchor="middle" fill="#FFFDF9" font-size="14" font-weight="bold" font-family="${SVG_FONT}">安</text>
        <circle cx="88" cy="48" r="4" fill="#E06D53" opacity="0.65"/>
        <circle cx="236" cy="52" r="5" fill="#2C5E4F" opacity="0.55"/>
        <text x="160" y="218" text-anchor="middle" fill="#4A3728" font-size="13" font-weight="bold" font-family="${SVG_FONT}">平平安安 · 吃饱穿暖</text>
      </g>`;
  }
}

export function buildPolaroidSvgString(
  id: IllustrationId,
  captionTag?: string
): string {
  const stops = GRADIENT_STOPS[id]
    .map((s) => `<stop offset="${s.offset}" stop-color="${s.color}"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>
    <rect width="320" height="240" fill="url(#bg)"/>
    ${getSceneMarkup(id, captionTag)}
    <text x="306" y="228" text-anchor="end" fill="#FFFDF9" opacity="0.72" font-size="10" font-family="monospace" letter-spacing="1">FILM · 35MM</text>
  </svg>`;
}

export const PolaroidIllustration: React.FC<Props> = ({
  id,
  captionTag,
  className = '',
}) => {
  const svgMarkup = buildPolaroidSvgString(id, captionTag);
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

  return (
    <img
      src={src}
      alt={id}
      draggable={false}
      className={`w-full h-full block select-none object-cover ${className}`}
    />
  );
};