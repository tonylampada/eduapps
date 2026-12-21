// The same coat and red scarf as the 3D Pipoca, simplified for small touch targets.
const dog = `<g stroke="#813922" fill="#ffb332" stroke-width="2">
  <path d="M15 20Q9 8 4 12Q2 20 7 24L12 27" />
  <path d="M6 13L8 19Q3 20 4 12Z" fill="#fff0c2" stroke="none"/>
  <path d="M33 17Q28 13 17 18Q7 20 11 32Q19 39 31 34Q40 25 33 17"/>
  <path d="M28 17L34 29L41 26L35 13Z" fill="#fe4751"/>
  <path d="M31 8Q42 1 49 12L55 13Q57 23 42 25L32 21Z"/>
  <path d="M29 9Q38 5 35 16Q27 26 23 19Q21 15 29 9Z" fill="#c65c25"/>
  <path d="M39 20Q44 13 53 15Q56 22 42 23Z" stroke="none" fill="#fff3d3"/>
  <circle cx="44" cy="12" r="2.1" fill="#322236" stroke="none"/>
  <ellipse cx="54" cy="14" rx="3.3" ry="2.7" fill="#3a273a" stroke="none"/>
</g>`;
const legs =
  '<path d="M15 29L6 38M26 31L39 37" stroke="#813922" stroke-width="10"/><path d="M15 29L6 38M26 31L39 37" stroke="#ffb332" stroke-width="6"/>';
const icons = {
  pipa: `<path d="M31 40C35 51 19 50 18 59" stroke="#473165"/><path d="M22 48L32 57L34 49L21 56Z" fill="#ff6086" stroke="#b82759"/><g transform="rotate(21 37 22)"><path d="M37 2L58 18L37 47L16 18Z" fill="#ffc738"/><path d="M16 18H37V2Z" fill="#12b19b"/><path d="M37 47V18H58Z" fill="#a874f1"/><path d="M37 47V18H16Z" fill="#fe5645"/><path d="M37 2L58 18L37 47L16 18Z" stroke="#532d5e"/><path d="M37 5V43M20 18H54" stroke="white" stroke-width="1.5"/></g>`,
  balao: `<path d="M21 38L26 55H38L43 38" stroke="#843c26"/><path d="M23 43C-18 -10 82 -10 41 43Z" fill="#ff4959" stroke="#af2b4e"/><path d="M26 42C7 -8 57 -8 38 42Z" fill="#ffe25b"/><path d="M30 42Q32 -28 34 42Z" fill="#f8941b"/><path d="M23 50H41L39 60H25Z" fill="#f49324" stroke="#8a4629"/>`,
  chuva: `<path d="M14 36C-1 36 0 15 16 17C19 0 45 2 46 18C64 12 66 36 50 36Z" fill="#b6ddff" stroke="#4d689d"/><path d="M22 18Q26 9 35 13" stroke="white" stroke-width="4"/><path d="M18 44L13 52M35 44L27 58M50 44L45 52" stroke="#018ad2" stroke-width="6"/>`,
  patinho: `<path d="M35 30C22 39 14 33 8 28C0 42 11 58 30 58Q58 58 50 32C63 10 36 1 28 16Q24 24 35 30Z" fill="#ffe345" stroke="#e69315"/><path d="M48 21L61 24L48 30Z" fill="#ff902c" stroke="#cc5116"/><circle cx="43" cy="18" r="3.2" fill="#402341"/><circle cx="42" cy="17" r="1" fill="white"/><path d="M17 38C27 43 38 32 38 44C36 54 16 50 17 38" fill="#ffb72d"/><circle cx="37" cy="24" r="2.9" fill="#ff9f44"/>`,
  estacao: `<g stroke="#334460"><path d="M11 19H31V43H11Z" fill="#18bab0"/><path d="M8 13H34V19H8Z" fill="#ffb13e"/><path d="M17 25H25V33H17Z" fill="white"/><path d="M41 32L37 19H51L47 32" fill="#ffca3d"/><path d="M31 30H54V46H31Z" fill="#fd5240"/><path d="M6 42H55L60 50H6Z" fill="#ffac37"/><g fill="#63daff" stroke-width="5"><circle cx="19" cy="49" r="9"/><circle cx="44" cy="50" r="7"/></g></g><g fill="#96bbcf"><circle cx="44" cy="11" r="4"/><circle cx="54" cy="7" r="5"/></g>`,
  banda: `<path d="M8 26Q32 12 56 26V49Q32 63 8 49Z" fill="#ed375d" stroke="#853255"/><path d="M9 30L18 52L31 35L44 52L55 30" stroke="#ffd545" stroke-width="4"/><ellipse cx="32" cy="25" rx="24" ry="9" fill="#fff8d1" stroke="#e39113"/><path d="M6 7L23 21M58 6L40 21" stroke="#87432e" stroke-width="4"/><g fill="#ffad2a" stroke="#9a4a24"><circle cx="24" cy="22" r="5"/><circle cx="39" cy="22" r="5"/></g>`,
  dia: `<path d="M32 4V10M32 54V60M4 32H10M54 32H60M12 12L17 17M47 47L52 52M12 52L17 47M47 17L52 12" stroke="#f89114" stroke-width="5"/><circle cx="32" cy="32" r="16" fill="#ffdf43" stroke="#ed8d19"/><path d="M22 28Q24 22 30 22" stroke="white" stroke-width="3"/>`,
  noite: `<path d="M28 7C-4 14 6 62 36 57Q53 55 57 37C37 48 17 27 28 7Z" fill="#ffdf56" stroke="#ec8f21"/><path d="M46 5Q47 15 56 16Q47 17 46 27Q45 17 36 16Q45 15 46 5Z" fill="#9471eb" stroke="#6948b6"/>`,
  corre: `<g stroke="#1697ba" stroke-width="4"><path d="M3 12H20M5 21H15M4 52H37"/></g><g transform="translate(4 7)">${legs}${dog}</g>`,
  pula: `<path d="M6 55Q30 44 57 54M9 45L6 40M18 42L16 35" stroke="#0ea586" stroke-width="4"/><g transform="translate(0 16) rotate(-18 4 20)">${legs}${dog}</g>`,
  pega: `<circle cx="32" cy="32" r="25" fill="#fe4f40" stroke="#b92d36"/><path d="M15 15Q40 13 49 49M9 39Q30 42 40 9" stroke="#fff3c8" stroke-width="6"/><path d="M17 21L20 18" stroke="white" stroke-width="5"/>`,
  late: `<g transform="translate(-4 14) rotate(-14 24 23)"><path d="M17 30V39M30 30V39" stroke="#813922" stroke-width="10"/><path d="M17 30V39M30 30V39" stroke="#ffb332" stroke-width="6"/>${dog}<path d="M50 24Q51 34 45 28L44 25" fill="#fc6883" stroke="#813922"/></g><path d="M47 10L50 4M54 16L60 13M55 23L61 25" stroke="#f56525" stroke-width="4"/>`,
  senta: `<g transform="translate(0 9)"><path d="M34 31L39 43M16 35L23 43" stroke="#813922" stroke-width="11"/><path d="M34 31L39 43M16 35L23 43" stroke="#ffb332" stroke-width="7"/><g transform="rotate(-19 29 25)">${dog}</g><path d="M18 29Q7 35 14 44H27Q30 36 21 36" fill="#ffb332" stroke="#813922" stroke-width="2"/></g>`,
  deita: `<path d="M5 49Q32 42 59 49L56 55H7Z" stroke="#684cb6" fill="#aa83ef"/><g transform="translate(5 9) rotate(19 24 23)">${dog}</g><path d="M8 17H17L8 26H17M23 5H30L23 12H30" stroke="#684cb6" stroke-width="3.5"/>`,
  danca: `<g stroke="#8036bb" stroke-width="4"><path d="M20 47V16L51 8V39M20 24L51 16" fill="#cf8bfb"/><g fill="#bb61f4"><ellipse cx="13" cy="48" rx="9" ry="7"/><ellipse cx="44" cy="40" rx="9" ry="7"/></g></g><path d="M9 5V15M4 10H14M30 44V54M25 49H35" stroke="#ff9e25" stroke-width="4"/>`,
  denovo: `<path d="M11 24A22 22 0 1 1 13 44" stroke="#008c92" stroke-width="9"/><path d="M4 10L9 29L27 21Z" fill="#008c92" stroke="#008c92"/><path d="M28 24L41 33L28 42Z" fill="#ff9821" stroke="#ff9821"/>`,
  casa: `<path d="M12 30V55H52V30L32 9Z" fill="#ffcc63" stroke="#af5b28"/><path d="M4 31L32 6L60 31L54 37L32 18L10 37Z" fill="#ff5a48" stroke="#b83331"/><path d="M25 55V40A7 7 0 0 1 39 40V55Z" fill="#8c4428"/>`,
  bosque: `<path d="M16 54V32M42 57V30" stroke="#925137" stroke-width="8"/><path d="M16 7L2 41H32Z" fill="#9cd945" stroke="#487a2f"/><path d="M41 4L28 23H34L20 44H61L49 23H54Z" fill="#26ba82" stroke="#076957"/>`,
  agua: `<path d="M32 4Q53 30 53 40A21 20 0 0 1 11 40Q11 30 32 4Z" fill="#45c9ff" stroke="#0379bd"/><path d="M19 40Q19 36 24 30" stroke="white" stroke-width="6"/>`,
  cogumelo: `<path d="M21 29Q7 65 40 56Q49 54 41 27Z" fill="#ffe3ae" stroke="#915234"/><path d="M5 31C7 1 55 -8 59 31Q62 41 32 35Q2 41 5 31Z" fill="#ff4b59" stroke="#af2035"/><g fill="white"><circle cx="19" cy="25" r="5"/><circle cx="33" cy="15" r="6"/><circle cx="48" cy="26" r="4"/></g>`,
  piano: `<g stroke="#333469"><rect x="3" y="12" width="58" height="41" rx="5" fill="white"/><path d="M18 12V53M32 12V53M46 12V53"/><path d="M18 14V35M32 14V35M46 14V35" stroke-width="9"/></g>`,
  quintal: `<circle cx="45" cy="19" r="13" fill="#ffc628" stroke="#ed9029"/><path d="M4 51Q14 19 40 37Q58 30 60 51Z" fill="#8ad542" stroke="#498529"/><path d="M18 47V24" stroke="#18744d" stroke-width="5"/><path d="M18 12Q27 5 26 18Q42 24 26 28Q25 43 15 30Q1 38 9 25Q-2 14 13 17Q10 4 18 12" fill="#ff6890" stroke="#cc3654"/><circle cx="18" cy="22" r="6" fill="#ffe336"/>`,
};

export function icon(cmd) {
  return `<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${icons[cmd] ?? icons.quintal}</svg>`;
}
