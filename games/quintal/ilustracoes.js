// Keep the silhouettes and colors of the props in world.js and flight.js.
const illustrations = {
  bola: `
    <defs>
      <radialGradient id="ball" cx=".32" cy=".21" r=".81">
        <stop stop-color="#ff9662"/><stop offset=".39" stop-color="#ff5336"/>
        <stop offset=".72" stop-color="#f62c24"/><stop offset=".92" stop-color="#c51a28"/>
        <stop offset="1" stop-color="#ff583c"/>
      </radialGradient>
      <radialGradient id="bands" cx=".35" cy=".22" r=".8">
        <stop stop-color="white"/><stop offset=".6" stop-color="#fff6ce"/>
        <stop offset=".92" stop-color="#e9925d"/><stop offset="1" stop-color="#ffc483"/>
      </radialGradient>
      <clipPath id="sphere"><circle cx="80" cy="77" r="65"/></clipPath>
    </defs>
    <ellipse cx="81" cy="141" rx="60" ry="10" fill="url(#shadow)"/>
    <circle cx="80" cy="77" r="65" fill="url(#ball)" stroke="#cf3628" stroke-width="2"/>
    <g clip-path="url(#sphere)">
      <path transform="rotate(-31 80 77)" fill="url(#bands)"
        d="M10 61Q80 103 150 61V49Q80 87 10 49Z M10 92Q80 140 150 92V79Q80 126 10 79Z"/>
    </g>
    <path d="M31 54Q40 33 63 26" fill="none" stroke="#fff9da" stroke-opacity=".78" stroke-width="9" stroke-linecap="round"/>
    <circle cx="29" cy="66" r="3" fill="#fff2cb"/>
  `,
  balão: `
    <defs>
      <radialGradient id="latex" cx=".3" cy=".2" r=".85">
        <stop stop-color="#ffae99"/><stop offset=".33" stop-color="#ff435c"/>
        <stop offset=".63" stop-color="#fc0d42"/><stop offset=".88" stop-color="#c20b42"/>
        <stop offset="1" stop-color="#ff5167"/>
      </radialGradient>
    </defs>
    <ellipse cx="71" cy="151" rx="37" ry="5" fill="url(#shadow)" opacity=".45"/>
    <path d="M79 104C58 129 96 137 60 149" fill="none" stroke="#8b5a83" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M76 101L68 113Q75 119 85 116L82 102" fill="#f52949" stroke="#bd123b" stroke-width="2"/>
    <path d="M78 105C54 101 27 71 36 39C43 14 65 3 91 7C119 11 135 36 126 66C120 87 94 107 78 105Z"
      fill="url(#latex)" stroke="#dc1946" stroke-width="2"/>
    <path d="M48 46Q52 25 74 19" fill="none" stroke="#fff8e8" stroke-width="10" stroke-linecap="round" opacity=".88"/>
    <ellipse cx="48" cy="59" rx="3.2" ry="4" fill="#fff8e8" opacity=".75"/>
    <path d="M95 93Q116 80 121 59Q117 86 95 93" fill="#ffa290"/>
  `,
  pipa: `
    <defs>
      <linearGradient id="silk" x1="1" y1=".55" x2="0" y2=".4">
        <stop stop-color="#ff3948"/><stop offset=".2" stop-color="#ff9124"/>
        <stop offset=".4" stop-color="#ffc924"/><stop offset=".55" stop-color="#30ca86"/>
        <stop offset=".72" stop-color="#01aed9"/><stop offset=".87" stop-color="#8260ef"/>
        <stop offset="1" stop-color="#ff53ac"/>
      </linearGradient>
      <linearGradient id="light" x2=".3" y2="1">
        <stop stop-color="white" stop-opacity=".65"/><stop offset=".39" stop-color="white" stop-opacity="0"/>
        <stop offset="1" stop-color="#452a88" stop-opacity=".35"/>
      </linearGradient>
    </defs>
    <ellipse cx="79" cy="150" rx="51" ry="6" fill="url(#shadow)" opacity=".45"/>
    <path d="M66 107C44 150 34 64 5 106L11 115C33 74 48 164 75 113Z" fill="url(#silk)"/>
    <g transform="rotate(24 90 65)" stroke-linejoin="round">
      <path d="M90 2L145 56 90 135 35 56Z" stroke="#61539c" fill="#fff6d7" stroke-width="7"/>
      <path d="M90 2L145 56 90 59Z" fill="#ff4736"/>
      <path d="M90 59L145 56 90 135Z" fill="#ffbd14"/>
      <path d="M90 59L35 56 90 135Z" fill="#0cc6dc"/>
      <path d="M90 2L35 56 90 59Z" fill="#8761fb"/>
      <path d="M90 2L145 56 90 135 35 56Z" fill="url(#light)" stroke="#fff6d7" stroke-width="3.5"/>
      <path d="M90 2V135M35 56L90 59 145 56" fill="none" stroke="#fff6d7" stroke-width="2" opacity=".8"/>
      <circle cx="90" cy="61" r="13" fill="#53255c" opacity=".35"/>
      <circle cx="90" cy="58" r="10" fill="#ff3950" stroke="#fff6d7" stroke-width="5"/>
      <circle cx="87" cy="55" r="2.6" fill="#ffb2a0"/>
    </g>
  `,
};

export function picture(key) {
  // Namespace the paint servers so several questions can share a document.
  const art = illustrations[key];
  if (!art) return '';
  return `<svg viewBox="0 0 160 160" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="shadow">
      <stop stop-color="#8c512c" stop-opacity=".4"/><stop offset="1" stop-color="#8c512c" stop-opacity="0"/>
    </radialGradient></defs>${art}</svg>`
    .replaceAll('id="', `id="prop-${key}-`)
    .replaceAll('url(#', `url(#prop-${key}-`);
}
