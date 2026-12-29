// Original die-cut labels. Artwork uses a common 100-unit drawing surface.
const labels = {
  'Molevia AI': {
    note: 'A closer look in 3D',
    art: `<path fill="#b7a6ff" d="M50 2l9 15L75 7l1 18 18-1-9 17 13 9-15 10 10 16-18-1-2 18-14-10-10 15-9-15-16 10 1-18-18 1 9-16L2 50l15-9L7 24l18 1 1-18 15 10Z"/>
      <g fill="none" stroke-width="3.3"><ellipse cx="50" cy="50" rx="32" ry="12"/>
      <ellipse cx="50" cy="50" rx="32" ry="12" transform="rotate(60 50 50)"/>
      <ellipse cx="50" cy="50" rx="32" ry="12" transform="rotate(-60 50 50)"/></g>
      <circle cx="50" cy="50" r="5"/><circle cx="82" cy="50" r="4" fill="#fff190"/>`
  },
  EZPark: {
    note: 'Where did I park?',
    arrow: 'M107 22Q54 1 5 20M20 5L4 20 24 27',
    art: `<path fill="#ff784f" d="M5 17h90v21q-19 12 0 24v21H5V62q19-12 0-24Z"/>
      <path stroke-dasharray="4 4" d="M72 18v64"/>
      <circle cx="42" cy="50" r="24" fill="#fff1c6"/>
      <path fill-rule="evenodd" d="M32 65V35h12c16 0 16 21 0 21h-4v9Zm8-24v9h4c6 0 6-9 0-9Z"/>
      <path d="M79 24h10m-10 5h8m-8 43h8m-8 5h10"/>`
  },
  CHANDRA: {
    note: 'Same moon, different light',
    arrow: 'M106 14Q82 32 66 16T33 16L5 12M19 3L5 12 19 27',
    art: `<circle cx="49" cy="50" r="40" fill="#202139"/>
      <path fill="#fff7bf" d="M58 18a33 33 0 1 0 21 47Q39 67 58 18Z"/>
      <path d="M20 55q-29 24 5 17Q103 53 95 37q-2-4-15 0" fill="none" stroke="#ff8457" stroke-width="5"/>
      <path fill="#fff8d4" stroke="none" d="M68 20l3 11 10 3-10 3-3 11-3-11-11-3 11-3ZM50 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>`
  },
  KitchenFlow: {
    note: 'Straight to the kitchen!',
    art: `<path fill="#ceff88" d="M9 50a14 14 0 0 1 6-21 14 14 0 0 1 15-14 14 14 0 0 1 20-6 14 14 0 0 1 20 6 14 14 0 0 1 15 14 14 14 0 0 1 6 21 14 14 0 0 1-6 21 14 14 0 0 1-15 14 14 14 0 0 1-20 6 14 14 0 0 1-20-6 14 14 0 0 1-15-14A14 14 0 0 1 9 50Z"/>
      <path fill="none" stroke-width="4" d="M36 42c10-7-9-10 0-18m14 18c10-7-9-10 0-18m14 18c10-7-9-10 0-18"/>
      <path d="M20 51h60Q72 74 57 74v5H43v-5Q28 74 20 51Z"/><path fill="none" stroke="#ceff88" stroke-width="3" d="M41 61q9 11 18 0"/>`
  },
  'Placement Eligibility Checker': {
    note: 'Check the fine print',
    arrow: 'M107 22C78 9 53 32 4 12M20 4L4 12 16 26',
    art: `<path fill="#fff6e3" d="M14 5h54l18 18v72H14Z"/><path fill="#ff7453" d="M68 5v18h18Z"/>
      <path d="M26 24h28M26 35h43M26 46h28M26 57h15M26 68h15" stroke-width="4"/>
      <circle cx="68" cy="69" r="25" fill="#bcaaff"/><path d="m54 69 10 10 16-20" fill="none" stroke-width="7"/>`
  },
  'Student Grade Manager': {
    note: 'How did I do?',
    art: `<path fill="#ffe577" d="M50 2l13 31 34 3-26 22 7 34-28-18-29 18 8-34L3 36l34-3Z"/>
      <path d="M42 42v9m16-9v9M39 57q11 14 22 0" stroke-width="4" fill="none"/>
      <path d="M5 11l12 9M14 4l7 12M83 17l9-10" stroke-width="3"/>`
  },
  'Expense Tracker': {
    note: 'Where did it all go?',
    arrow: 'M107 12L82 23 68 10 43 24 37 11 4 21M15 5L4 21 24 28',
    art: `<path fill="#ffdbec" d="M13 7l8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5v85l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5Z"/>
      <path d="M24 25h42M24 35h27m7 0h8M24 45h27m7 0h8M24 55h42M24 70h19" stroke-width="3"/>
      <circle cx="72" cy="69" r="22" fill="#ffef84"/><path d="M62 57h20m-20 7h20M66 57c16 0 15 15-2 15l12 11" fill="none" stroke-width="3"/>`
  }
}

export function stationery(name) {
  const label = labels[name]
  if (!label) return ''
  return `<span class="decal" aria-hidden="true">
    <svg viewBox="0 0 100 100" fill="#111" stroke="#111" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${label.art}</svg>
  </span>
  <span class="scribble" aria-hidden="true">
    <svg class="pencil-arrow" viewBox="0 0 110 36" fill="none">
      <path pathLength="1" d="${label.arrow || 'M106 22C73-9 44 4 52 18S89 9 49 11Q33 12 5 28M19 10Q10 20 4 29L29 31'}"/>
    </svg>
    <span class="note-text">${label.note}</span>
    <svg class="pencil-line" viewBox="0 0 150 12" fill="none">
      <path pathLength="1" d="M2 8Q68-1 147 4Q88 4 35 10"/>
    </svg>
  </span>`
}
