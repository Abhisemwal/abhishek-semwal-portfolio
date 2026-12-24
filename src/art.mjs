const paths = {
  moon: 'M21 13A9 9 0 1 1 11 3a7.5 7.5 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  check: 'M5 12l5 5L20 6',
  phone: 'M5 3h3l2 5-2 2a14 14 0 0 0 6 6l2-2 5 2v3q0 3-4 2C10 19 5 14 3 7Q2 3 5 3Z',
  dashboard: 'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
  replay: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  out: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  menu: 'M3 7h18M3 16h18',
  close: 'M5 5l14 14M5 19 19 5',
  checklist: 'M9 4H5.5A1.5 1.5 0 0 0 4 5.5v15A1.5 1.5 0 0 0 5.5 22h13a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 18.5 4H15M9 2h6v5H9zM8 14l3 3 5-6',
  bug: 'M6.5 10a5.5 5.5 0 0 1 11 0v5a5.5 5.5 0 0 1-11 0zM7 10h10m-5 1v9M8 6 5 3m11 3 3-3M6 9 2 7m4 6H1m5 4-4 2m16-10 4-2m-4 6h5m-5 4 4 2',
  chart: 'M3 4v16h18M6 7l5 5 3-3 7 7m-6 0h6v-6',
  award: 'M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM8 15l-1 7 5-3 5 3-1-7m-7-6 2 2 4-4',
  web: 'M2 4h20v16H2zM2 9h20M6 6.5h.2m3 0h.2M8 14l3 3 5-5',
  chat: 'M5 4h14a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2h-9l-6 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm3 7h.1m4 0h.1m4 0h.1',
  cloud: 'M6 18h12a4.5 4.5 0 0 0 .5-9 7 7 0 0 0-13.4.5A4.3 4.3 0 0 0 6 18z',
  api: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4v16l13-8z',
  up: 'M12 20V4m-7 7 7-7 7 7'
};
export const icon = (name) => `<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

// Reusable bug sprite and the final celebration.
export const artwork = `
<svg aria-hidden="true" class="insect-def" width="0" height="0">
  <symbol id="insect" viewBox="0 0 100 100">
    <g stroke="#181816" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">
      <path d="M27 46 14 39 14 29M26 56 10 58 6 65M31 72 17 79 18 87M74 46 87 39 87 29M75 56 91 58 95 65M70 72 84 79 83 87M41 28Q41 16 31 10M60 27Q61 16 71 10"/>
      <circle cx="30" cy="9" r="3" fill="#181816"/><circle cx="72" cy="9" r="3" fill="#181816"/>
      <path fill="#181816" d="M31 41C28 12 72 12 70 41Z"/>
      <path fill="#ff594d" d="M24 49C24 28 76 28 77 49V62C77 100 23 100 24 62Z"/>
      <path d="M25 55H76M50 56V86"/>
      <path d="M36 44l5 2m24-2-5 2" stroke="#fff" stroke-width="4"/>
      <path d="M34 65l1 2m30-2 1 2" stroke-width="7"/>
    </g>
  </symbol>
</svg>
<svg class="sprinkles" viewBox="0 0 600 540" aria-hidden="true" fill="none" stroke-width="9">
  <path stroke="#f25039" d="M43 152l18 14m21 101 8-15m47-166 17-11m-29 281-4-28m92-164-15-18m315 111-6-23m55 108-14 14m-64-25-6 15m-46-153-11 18m-10 148 15 18"/>
  <path stroke="#297054" d="M101 143l-9 17m54 48-18-13m9 94 14-19m-85 96-11-17m184-246 14 8m-67 272-23-13m237-43 4-19m72-78 18 21m64 58-21-9m-43 107-16 9"/>
  <path stroke="#191919" d="M103 218l16 8m52 7-10 18m23-154 5 20m-91 282-6-16m362-95 8 17m90-165-15 12m-25 161-14-10m-123-175 7 13"/>
</svg>`;

