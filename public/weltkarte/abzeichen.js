'use strict';
// Medaillen als Vektorgrafik: Rand in Bronze, Silber oder Gold, farbige Emaille, weißes Motiv.
window.MEDAILLEN = (() => {
  const W = '#fff', S = 'rgba(255,255,255,.55)';
  const stern = (x, y, r, f = W) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; p += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; } return `<path d="${p}z" fill="${f}"/>`; };
  const kreis = n => Array.from({length: n}, (_, i) => i * 360 / n);
  const text = (t, y, g) => `<text x="50" y="${y}" font-family="Outfit,Arial,sans-serif" font-weight="800" font-size="${g}" text-anchor="middle" fill="#fff">${t}</text>`;
  const welle = y => `<path d="M27 ${y}q4-4 7.7 0t7.7 0 7.7 0 7.7 0 7.7 0 7.7 0" fill="none" stroke="${S}" stroke-width="2.6" stroke-linecap="round"/>`;
  const lorbeer = [-1, 1].map(s => kreis(9).slice(0, 6).map((_, i) => { const a = (100 + i * 25) * Math.PI / 180, x = 50 - s * 28 * Math.sin(a - Math.PI / 2 + Math.PI / 2) , y = 50 - 28 * Math.cos(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.5" ry="5.4" fill="#ffe3a0" transform="rotate(${s * (180 - (100 + i * 25) + 62)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')).join('');
  const zahl = n => text(n, n === '100' ? 56 : 58, n === '100' ? 24 : 30) + '<path d="M40 67h20" stroke="#fff" stroke-width="1.200"/>';
  const eu = n => kreis(12).map(a => stern(50 + 25 * Math.sin(a * Math.PI / 180), 50 - 25 * Math.cos(a * Math.PI / 180), 4, '#ffdf6b')).join('') + text(n, n === '100' ? 56 : 57, n === '100' ? 18 : 21);
  const palme = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2 26Q-4 10 2-2L5-1Q1 12 4 26z" fill="${S}"/>${[-158, -118, -72, -30, 8].map(r => `<path d="M3-2Q13-10 24 0Q13-3 3-2z" fill="#fff" transform="rotate(${r} 3 -2)"/>`).join('')}</g>`;
  const M = {
    turk: ['#1aa6a0', '#0a5a63', 'g', `<path d="M29 68V55q21-5 42 0v13z" fill="${W}"/><path d="M26 55Q33 38 45 35h10q12 3 19 20-24-7-48 0z" fill="${S}"/><path d="M44 35q6-7 12 0z" fill="${W}"/><path d="M45 68V58h10v10z" fill="#0a5a63"/><path d="M32 60h10M58 60h10" stroke="#1aa6a0" stroke-width="2"/>`],
    deutsch: ['#5b8def', '#1f3f93', 'g', `<path d="M23 68 43 34l10 17 5-7 19 24z" fill="${S}"/><path d="M43 34l8.5 14.5-5-2-4 4-4-4-4.500 2z" fill="${W}"/><path d="M58 44l7 9-4-1-3 3-3-4-2 0z" fill="${W}"/>`],
    balkan: ['#e0884a', '#8d3b1c', 'g', `<path d="M23 60 50 41l27 19v9h-8Q67 51 50 51T31 69h-8z" fill="${W}"/><path d="M23 60 50 41l27 19" fill="none" stroke="${S}" stroke-width="3"/>${welle(74)}`],
    nord: ['#6fc7ee', '#1c5d94', 'g', kreis(6).map(r => `<path d="M50 50V27M50 35l-6-5M50 35l6-5M50 42l-4-3.500M50 42l4-3.500" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" transform="rotate(${r} 50 50)"/>`).join('')],
    golf: ['#efb04b', '#a35a12', 'g', `<path d="M26 61h48l-7 9H34z" fill="${W}"/><path d="M50 28q21 12 18 30H50z" fill="${W}"/><path d="M46 37v21H30q3-13 16-21z" fill="${S}"/>${welle(76)}`],
    soa: ['#35b37e', '#0d5f45', 'g', `<path d="M50 25l3 8h-6z" fill="${W}"/><path d="M40 41q8-2 10-9 2 7 10 9zM35 53q11-3 15-11 4 8 15 11zM29 66q15-4 21-12 6 8 21 12z" fill="${W}"/><path d="M33 68h34v4H33z" fill="${S}"/>`],
    eu50: ['#3c63c9', '#152a78', 'b', eu('50')], eu80: ['#3c63c9', '#152a78', 's', eu('80')], eu100: ['#3c63c9', '#152a78', 'g', eu('100')],
    kont: ['#ef6a4c', '#8f1f14', 'g', `<circle cx="50" cy="50" r="23" fill="none" stroke="${S}" stroke-width="2.500"/>${kreis(8).map(r => `<path d="M50 29v4" stroke="#fff" stroke-width="2.200" transform="rotate(${r} 50 50)"/>`).join('')}<path d="M63 35 54 54 46 46z" fill="${W}"/><path d="M37 65l9-19 8 8z" fill="#ffd2c4"/><circle cx="50" cy="50" r="2.600" fill="#8f1f14"/>`],
    l10: ['#4d9b6a', '#1c5236', 'b', zahl('10')], l25: ['#3a8fb0', '#144a64', 's', zahl('25')], l50: ['#8a5cc7', '#43217a', 'g', zahl('50')], l100: ['#3a3f4c', '#0d1018', 'g', zahl('100')],
    mittel: ['#2aa7d8', '#0b4f8a', 'g', `<path d="M44 28h12v4l-2 3q12 6 10 18-2 11-10 17v3h-8v-3q-8-6-10-17-2-12 10-18l-2-3z" fill="${W}"/><path d="M45 35q-13 0-10 14M55 35q13 0 10 14" fill="none" stroke="${S}" stroke-width="3"/><path d="M36.500 50h27M37.500 56h25" stroke="#0b4f8a" stroke-width="2.200"/>`],
    seide: ['#2c8fc9', '#123f7c', 'g', `<path d="M34 72V36h32v36H58V56q0-8-8-13-8 5-8 13v16z" fill="${W}"/><path d="M26 72V36h5v36zM69 72V36h5v36z" fill="${S}"/><path d="M25 36q3.500-8 7 0zM68 36q3.500-8 7 0z" fill="${W}"/>`],
    afrika: ['#f08a3c', '#9c2f10', 'g', `<circle cx="62" cy="42" r="11" fill="#ffdf6b"/><path d="M27 46q7-10 20-9 12-3 18 8-19 4-38 1z" fill="${W}"/><path d="M46 46q1 14-4 23h9q-3-9 1-23zM48 57l-9-11h4l6 7z" fill="${W}"/><path d="M26 69h48v3H26z" fill="${S}"/>`],
    suedam: ['#e9b52c', '#a2430f', 'g', `${kreis(12).map(r => `<path d="M50 25l4 10h-8z" fill="${r % 60 ? S : W}" transform="rotate(${r} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="13" fill="${W}"/><circle cx="50" cy="50" r="7.500" fill="#d98718"/>`],
    karibik: ['#25c2b4', '#0a6c8a', 'g', `${palme(48, 42, 1)}<path d="M30 70q20-9 40 0z" fill="${W}"/>${welle(76)}`],
    inseln: ['#4a86e0', '#17307a', 'g', `<path d="M45 40h10l3 27H42z" fill="${W}"/><path d="M44.300 47h11.400l.7 6H43.600z" fill="#e2552f"/><path d="M44 32h12v8H44zM50 25l7 7H43z" fill="${W}"/><path d="M47 34h6v4h-6z" fill="#ffdf6b"/><path d="M42 34 27 29v10zM58 34l15-5v10z" fill="${S}"/><path d="M31 70q19-8 38 0z" fill="${S}"/>${welle(75)}`],
    zwerg: ['#b0436e', '#5c1238', 'g', `<path d="M33 70V40h-2v-9h5v4h4v-4h5v4h10v-4h5v4h4v-4h5v9h-2v30H56V60q0-6-6-6t-6 6v10z" fill="${W}"/><path d="M39 44h4v7h-4zM57 44h4v7h-4z" fill="#5c1238"/>`],
    wunder: ['#d8745a', '#7a2430', 'g', `<path d="M50 27l25 13v4H25v-4z" fill="${W}"/><path d="M30 46h6v18h-6zM41.300 46h6v18h-6zM52.700 46h6v18h-6zM64 46h6v18h-6z" fill="${W}"/><path d="M26 66h48v5H26z" fill="${S}"/>`],
    tr27: ['#e0453a', '#83131a', 's', `<path d="M40 31h20q1 8-3 15t2 17q1 4-3 5H44q-4-1-3-5 6-10 2-17t-3-15z" fill="${S}"/><path d="M41 37h18q-1 5-3 9t2 17q1 3-2 3H44q-3 0-2-3 6-11 2-17-2-4-3-9z" fill="#b3261c"/><ellipse cx="50" cy="71" rx="17" ry="3.600" fill="${W}"/><path d="M40 31h20" stroke="#fff" stroke-width="2.500"/>`],
    tr81: ['#e8382f', '#8c0f16', 'g', `<path d="M55 31a20 20 0 1 0 0 38 16 16 0 1 1 0-38z" fill="${W}"/><g transform="rotate(-18 63 50)">${stern(63, 50, 9)}</g>`],
    de20: ['#4b4f5c', '#15171d', 'g', `<path d="M44 29h12v6H44zM28 37h44v5H28zM26 43h48v5H26z" fill="${W}"/><path d="M28 49h4v19h-4zM36 49h4v19h-4zM44 49h4v19h-4zM52 49h4v19h-4zM60 49h4v19h-4zM68 49h4v19h-4z" fill="${W}"/><path d="M25 69h50v3H25z" fill="#ffdf6b"/>`],
    pilger: ['#3f8a7a', '#123f37', 'g', `<path d="M34 71V47q0-15 16-20 16 5 16 20v24h-7V48q0-9-9-13-9 4-9 13v23z" fill="${W}"/><path d="M45 71V55q0-5 5-7 5 2 5 7v16z" fill="${S}"/>${stern(50, 20, 4.5)}<path d="M27 71h46v3H27z" fill="${W}"/>`],
    natur: ['#4f9a5c', '#164a24', 'g', `<circle cx="66" cy="33" r="6" fill="${S}"/><path d="M22 68 40 38l8 12 10-18 20 36z" fill="${W}"/><path d="M40 38l-5 8 5-2 4 3zM58 32l-5 9 5-2 4 3z" fill="#164a24"/>${welle(75)}`],
    ms10: ['#a8743a', '#4a2a0d', 's', `<path d="M50 22q11 0 11 11 0 8-11 20-11-12-11-20 0-11 11-11z" fill="${W}"/><circle cx="50" cy="33" r="4" fill="#4a2a0d"/>` + text('10', 72, 18)],
    ms25: ['#a8743a', '#4a2a0d', 'g', `<path d="M50 22q11 0 11 11 0 8-11 20-11-12-11-20 0-11 11-11z" fill="${W}"/><circle cx="50" cy="33" r="4" fill="#4a2a0d"/>` + text('25', 72, 18)],
    orte50: ['#6a6fe0', '#272a7c', 'g', `<path d="M27 70V48h10v22zM63 70V44h10v26z" fill="${S}"/><path d="M38 70V36h11v34zM51 70V42l5-11 5 11v28z" fill="${W}"/><path d="M41 41h5M41 47h5M41 53h5M41 59h5" stroke="#4a4ec0" stroke-width="2.200"/><path d="M25 70h50v3H25z" fill="${W}"/>`]
  };
  // Schlichter Stil (2026-12-22): dunkle Scheibe, feiner Metallring, Motiv als flache Linie in Metallfarbe. Kein Glanz, keine Zacken.
  const METALL = {g: '#d8bd84', s: '#c9ced3', b: '#c39066'}, GRUND = '#13252a';
  const hell = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > .6; };
  const svg = id => { const m = M[id], c = METALL[m[2]];
    const motiv = m[3].replace(/rgba\(255,255,255,\.55\)/g, c + '" opacity=".5').replace(/#[0-9a-f]{6}\b|#fff\b/gi, h => h.toLowerCase() === '#fff' || hell(h) ? c : GRUND)
      .replace(/font-family="[^"]*" font-weight="800"/g, 'font-family="Inter,Helvetica,Arial,sans-serif" font-weight="300"');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><circle cx="50" cy="50" r="47" fill="${GRUND}"/><circle cx="50" cy="50" r="45.500" fill="none" stroke="${c}" stroke-width="1.600"/><circle cx="50" cy="50" r="41.500" fill="none" stroke="${c}" stroke-width=".5" opacity=".45"/><g transform="translate(50 50) scale(.86) translate(-50 -50)">${motiv}</g></svg>`; };
  const fertig = {};
  return {bild: id => fertig[id] || (fertig[id] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(id))), ids: Object.keys(M)};
})();
