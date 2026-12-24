// Each shard is cut from the same sprite that drops into the punch.
const edge = [[-56,-56],[-8,-56],[56,-56],[56,-7],[56,56],[6,56],[-56,56],[-56,11]];
const pieces = edge.map(([x,y],i) => {
  const [u,v] = edge[(i+1) % edge.length];
  return `<clipPath id="piece-${i}"><path d="M-5 2 L${x} ${y} ${u} ${v}Z"/></clipPath>
    <g class="piece"><use href="#sprite" clip-path="url(#piece-${i})"/></g>`;
}).join('');

export const targets = `
<svg class="collisions" viewBox="0 0 600 540" aria-hidden="true" stroke="#171715" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <symbol id="missing" viewBox="0 0 100 100">
      <rect x="5" y="12" width="90" height="76" rx="10" fill="#ff6453" stroke-width="5"/>
      <path d="M7 32H93" stroke-width="5"/>
      <path d="M17 22h.1m10 0h.1m10 0h.1" stroke-width="5"/>
      <text x="50" y="73" text-anchor="middle" font-size="38" font-weight="800" fill="white" stroke-width="1.4">404</text>
    </symbol>
    <symbol id="alert" viewBox="0 0 100 100">
      <path d="M42 14Q50 1 58 14L95 78Q101 92 85 92H15Q-1 92 5 78Z" fill="#ff594d" stroke-width="5"/>
      <path d="M50 34v24m0 16v1" stroke-width="11" stroke="white"/>
    </symbol>
    <symbol id="duplicate" viewBox="0 0 100 100">
      <g stroke-width="5">
        <rect x="20" y="8" width="68" height="78" rx="8" fill="#ff594d" transform="rotate(10 55 48)"/>
        <rect x="9" y="16" width="68" height="78" rx="8" fill="white"/>
        <path d="M20 31H63m-43 9h24"/>
      </g>
      <text x="43" y="81" text-anchor="middle" font-size="38" font-weight="800" fill="#ff594d" stroke-width="1.4">×2</text>
    </symbol>
    <symbol id="server" viewBox="0 0 100 100">
      <g stroke-width="5" fill="#733bd1">
        <rect x="5" y="10" width="90" height="80" rx="13"/>
        <path d="M7 32H93M19 21h.1m11 0h.1m11 0h.1"/>
      </g>
      <text x="50" y="74" text-anchor="middle" font-size="38" font-weight="800" fill="#fff" stroke="none">500</text>
    </symbol>
    <symbol id="timeout" viewBox="0 0 100 100">
      <g stroke-width="6">
        <circle cx="50" cy="51" r="43" fill="#ffdb42"/>
        <path d="M50 23v28l17 11" fill="none"/>
        <circle cx="78" cy="76" r="19" fill="#cc223d" stroke-width="4"/>
        <path d="m72 70 12 12m0-12-12 12" stroke="#fff" stroke-width="4"/>
      </g>
    </symbol>
    <symbol id="image-error" viewBox="0 0 100 100">
      <g stroke-width="5">
        <rect x="5" y="9" width="88" height="74" rx="9" fill="white"/>
        <circle cx="28" cy="29" r="9" fill="#ffda39"/>
        <path d="m8 68 18-18 11 10 23-28 31 33v14H8Z" fill="#71baf2"/>
        <circle cx="74" cy="70" r="22" fill="#b11b32"/>
        <path d="m66 62 16 16m0-16L66 78" stroke="#fff"/>
      </g>
    </symbol>
    <g id="sprite"><use id="defect" href="#insect" x="-50" y="-50" width="100" height="100"/></g>
  </defs>
  <g class="rain">
    ${['insect','server','timeout','missing','image-error','alert'].map(id=>`<g><path d="M-17-62v-26M0-75v-45M17-60v-20" stroke-width="5" opacity=".5"/><use href="#${id}" x="-50" y="-50" width="100" height="100"/></g>`).join('')}
  </g>
  <g class="falling">
    <path d="M-28-57v-38M-8-71v-63M19-59v-39M31-66v-12" stroke-width="4" stroke-dasharray="46 9"/>
    <use href="#sprite"/>
  </g>
  <g class="fragments">${pieces}</g>
  <g class="strike">
    <path d="M-83-7l25-5-17-32 40 13-6-31 31 23 17-36 16 39 33-21-8 35 40-8-24 25 32 21-42 1 10 32-37-13-10 25-24-29-37 24 6-35-52 5 31-24Z" fill="#ff6247" stroke-width="4"/>
    <path d="M-73 19l29-18-16-25 36 10 6-24 17 20 20-23 6 21 38-8-16 22 24 16-40 3 6 24-28-16-19 18-9-22-32 12 9-15Z" fill="#fff7cb" stroke="none"/>
    <text x="0" y="13" text-anchor="middle" paint-order="stroke" stroke="white" stroke-width="5" fill="#171715">POW!</text>
  </g>
</svg>`;
