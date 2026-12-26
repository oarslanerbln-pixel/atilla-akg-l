/* Spielgerüst: Laufen, Reden, Tasche, Krähe, Kamera, Ton. Was an einem Ort passiert, steht in szene-markt.js und szene-schloss.js. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s), ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const cv = $("#bild"), c = cv.getContext("2d"), leiste = $("#leiste"), bilder = {};
  let ton = false, ac = null, B = 0, H = 0, zeit = 0, letzte = 0, S = null, rede = null, tastatur = false, d = 1, laeuft = false;
  const kam = { x: 0, y: 0, h: 1000, ziel: null };   // linke obere Ecke und sichtbare Höhe, in Bildeinheiten
  const jonas = { x: 0, ab: 0, dir: 1, weg: 0, ziel: null, dann: null, get y() { return S.weg(this.x)[0] + this.ab; } };
  const kraehe = { x: 0, y: 0, flug: null, dir: 1, da: true, traegt: null };
  const teile = [];   // Blütenblätter, Federn, Nussschalen
  const M = () => H / kam.h, klemm = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Ton, im Gerät erzeugt ---------- */
  const tonAn = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
  function klang(f, dauer, laut, art = "sine", ab = 0, nach = f) {
    if (!ton) return;
    try {
      tonAn(); const t = ac.currentTime + ab, o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
      o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(nach, t + dauer); l.type = "lowpass"; l.frequency.value = f * 5;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
      o.connect(l).connect(g).connect(ac.destination); o.start(t); o.stop(t + dauer);
    } catch (e) { /* ohne Ton weiter */ }
  }
  const kraechzen = () => { klang(520, .22, .05, "sawtooth", 0, 330); klang(480, .25, .05, "sawtooth", .28, 300); };
  function tonStellen(an) { ton = an; $("#ton").textContent = ton ? "Ton an" : "Ton aus"; $("#ton").setAttribute("aria-pressed", ton); if (!ton) schweig(); }
  $("#ton").onclick = () => { tonStellen(!ton); klang(660, .15, .06); };

  /* ---------- Gesprochene Sätze: ein einziges Audio-Element, damit es auf dem Handy nach dem ersten Tippen erlaubt bleibt ---------- */
  const sprecher = new Audio(); sprecher.preload = "auto";
  const schweig = () => { sprecher.pause(); };
  function loslegen() { tonStellen(true); try { tonAn(); } catch (e) { /* ohne Klänge weiter */ } sprecher.src = "stimmen/still.mp3"; sprecher.play().catch(() => { /* dann stumm */ }); }   // beim ersten Tippen freischalten
  function sprich(text) {
    schweig(); const datei = window.STIMMEN?.[text]; if (!ton || !datei) return false;
    sprecher.src = `stimmen/${datei}.mp3`; sprecher.play().catch(() => { /* Text steht ja da */ }); return true;
  }

  /* ---------- Leiste: Gespräch oder Tasche ---------- */
  const stimme = { Jonas: 300, Uhrmacher: 210, Blumenfrau: 400, "Alter Mann": 180, Nachbarin: 430, Ida: 360 };
  function sag(zeilen, dann) {
    let i = 0; jonas.ziel = null;
    const zeige = () => {
      if (i >= zeilen.length) { rede = null; schweig(); tasche(); if (dann) dann(); return; }
      const [wer, was] = zeilen[i++]; rede = { wer, weiter: zeige, seit: zeit };
      leiste.innerHTML = `<button class="rede" aria-live="polite"><b class="${wer}">${wer}</b><span>${was}</span><i aria-hidden="true">▾</i></button>`;
      $(".rede").onclick = zeige; if (tastatur) $(".rede").focus({ preventScroll: true });
      if (!sprich(was)) klang(stimme[wer] || 330, .08, .04, "triangle");
    };
    zeige();
  }
  function tasche(neu) {
    const hat = S.tasche(); if (!hat.some((h) => h.id === S.wahl)) S.wahl = null;
    const w = hat.find((h) => h.id === S.wahl), text = w ? w.frage : hat.length ? S.hilfeTasche : S.hilfe;
    leiste.innerHTML = `<div class="tasche">${hat.map((h) => `<button class="fach${neu === h.id ? " neu" : ""}" data-d="${h.id}" aria-pressed="${S.wahl === h.id}" aria-label="${h.name}"><img alt="" src="bilder/${h.bild || h.id}.webp"></button>`).join("")}<p role="status">${text}</p></div>`;
    leiste.querySelectorAll(".fach").forEach((b) => b.onclick = () => { if (!frei()) return; S.wahl = S.wahl === b.dataset.d ? null : b.dataset.d; klang(500, .08, .05, "triangle"); tasche(); });
    $("#auftrag").textContent = S.auftrag(); nav();
  }
  addEventListener("keydown", () => { tastatur = true; }); addEventListener("pointerdown", () => { tastatur = false; }, true);
  const still = () => { leiste.innerHTML = ""; $("#auftrag").textContent = ""; };
  function nav() {
    $("#ziele").innerHTML = Object.keys(S.ziele).filter((z) => S.ziele[z].name && S.da(z)).map((id) => `<button data-z="${id}">${S.ziele[id].name}</button>`).join("");
    $("#ziele").querySelectorAll("button").forEach((b) => b.onclick = () => ansteuern(b.dataset.z));
  }
  const frei = () => !!S && S.an && !S.auftakt && !rede && !kam.ziel && !document.querySelector(".fenster");
  function fenster(html, name, art = "dialog") {
    const f = document.createElement("div"); f.className = "fenster"; f.setAttribute("role", art); f.setAttribute("aria-label", name); f.innerHTML = html; document.body.append(f);
    f.zu = () => { schweig(); f.remove(); }; if (tastatur) f.querySelector("button")?.focus({ preventScroll: true }); return f;
  }

  /* ---------- Laufen und Fliegen ---------- */
  function lauf(x, ab, dann, dir) {
    x = klemm(x, S.von(), S.bis()); const band = S.weg(x)[1];
    jonas.ziel = [x, klemm(ab, -band, band)]; jonas.dann = dann || null; jonas.blick = dir || 0;
  }
  function ansteuern(id) { if (!frei() || !S.da(id) || S.vorher?.(id)) return; const b = S.bei(id); if (!b) return S.ankunft(id); lauf(b[0], b[1], () => S.ankunft(id), b[2]); }
  function fliege(x, y, dann, leise) { if (!leise) kraechzen(); kraehe.flug = { von: [kraehe.x, kraehe.y], nach: [x, y], t: 0, d: Math.max(1, Math.hypot(x - kraehe.x, y - kraehe.y) / 750), dann }; kraehe.dir = x > kraehe.x ? 1 : -1; }
  function streu(x, y, farben, n = 14) { if (!ruhig) for (let i = 0; i < n; i++) teile.push({ x, y, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 220, f: farben[i % farben.length], t: 0, w: Math.random() * 6 }); }

  /* ---------- Kamera ---------- */
  function kamSoll() {
    const z = kam.ziel, h = Math.min(z?.h || S.sicht, S.hoehe, S.breite * H / B), b = h * B / H, x = z ? z.x : jonas.x + jonas.dir * b * .08, y = z ? z.y : S.blickY ? S.blickY(h) : S.hoehe;
    return [klemm(x - b / 2, 0, S.breite - b), klemm(y - h / 2, 0, S.hoehe - h), h];
  }
  function masse() {
    const r = $("#buehne").getBoundingClientRect(); d = Math.min(3, devicePixelRatio || 1); if (!r.width || !S) return;
    B = r.width; H = r.height; cv.width = B * d; cv.height = H * d; [kam.x, kam.y, kam.h] = kamSoll();
  }
  addEventListener("resize", masse);

  /* ---------- Zeichnen ---------- */
  const schatten = (x, y, b) => { c.save(); c.globalAlpha = .17; c.fillStyle = "#3a3440"; c.beginPath(); c.ellipse(x, y - 3, b, b * .13, 0, 0, 7); c.fill(); c.restore(); };
  function figur(n, x, y, h, { dir = 1, wer = "", dreh = 0 } = {}) {
    const i = bilder[n], b = h * i.width / i.height, spricht = rede && rede.wer === wer && !ruhig;
    const s = ruhig ? 1 : 1 + Math.sin(zeit * 1.9 + x) * .004 + (spricht ? Math.abs(Math.sin(zeit * 9)) * .012 : 0);
    c.save(); c.translate(x, y); c.scale(dir, s); c.rotate(dreh); c.drawImage(i, -b / 2, -h, b, h); c.restore();
  }
  function punkt(x, y) {   // kleiner Tuschekringel über allem, was man antippen kann
    if (!frei()) return; const r = 9 + (ruhig ? 0 : Math.sin(zeit * 3 + x) * 2);
    c.save(); c.lineWidth = 4; c.strokeStyle = "#a8432f"; c.fillStyle = "rgba(252,244,226,.9)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.restore();
  }
  const papier = (x, y, w) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = "#fbf0d4"; c.strokeStyle = "#2b2a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(-34, -14); c.lineTo(28, -20); c.lineTo(36, 14); c.lineTo(-26, 20); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#2f4f94"; c.lineWidth = 2; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(-20, i * 8 + 2); c.lineTo(20, i * 8 - 3); c.stroke(); } c.restore(); };
  function maleJonas() {
    const h = S.jonasHoehe(jonas.y), i = bilder.jonas, b = i.width / 6, n = jonas.ziel ? Math.floor(jonas.weg) % 6 : 5, k = h / i.height, spricht = rede && rede.wer === "Jonas" && !ruhig;
    const s = jonas.ziel || ruhig ? 1 : 1 + Math.sin(zeit * 2.1) * .004 + (spricht ? Math.abs(Math.sin(zeit * 9)) * .012 : 0);
    schatten(jonas.x, jonas.y, h * .177); c.save(); c.translate(jonas.x, jonas.y); c.scale(jonas.dir, s); c.drawImage(i, n * b, 0, b, i.height, -b * k / 2, -h, b * k, h); c.restore();
  }
  function maleKraehe() {
    if (!kraehe.da) return; const h = S.kraeheHoehe;
    if (kraehe.flug) {
      const s = ruhig ? 1 : .72 + Math.abs(Math.sin(zeit * 13)) * .4, b = h * 1.43; c.save(); c.translate(kraehe.x, kraehe.y - h * .43); c.scale(kraehe.dir, s); c.drawImage(bilder.flug, -b / 2, -b * .47, b, b * .94); c.restore();
      if (kraehe.traegt === "seite") papier(kraehe.x + kraehe.dir * 82, kraehe.y - 36, .3 * kraehe.dir); else if (kraehe.traegt) figur(kraehe.traegt, kraehe.x + kraehe.dir * h * .6, kraehe.y + h * .35, h * .95);
    } else { const hops = ruhig ? 0 : Math.max(0, Math.sin(zeit * 1.3) - .93) * 130; figur(S.kraeheBild || "kraehe", kraehe.x, kraehe.y - hops, h, { dir: kraehe.x < jonas.x ? -1 : 1 }); }
  }
  function takt(ms) { const dt = Math.min(.05, (ms - letzte) / 1000 || 0); letzte = ms; zeit += dt; rechne(dt); male(); requestAnimationFrame(takt); }
  function rechne(dt) {
    if (jonas.ziel) {
      const [zx, za] = jonas.ziel, dx = zx - jonas.x, da = za - jonas.ab, steil = S.weg(jonas.x + Math.sign(dx) * 10)[0] - S.weg(jonas.x)[0], D = Math.hypot(dx, da), g = S.jonasHoehe(jonas.y) / 350, s = 430 * g * dt / Math.hypot(1, dx ? steil / 10 : 0), vor = Math.floor(jonas.weg / 3);
      if (Math.abs(dx) > 4) jonas.dir = dx > 0 ? 1 : -1;
      if (D <= s) { jonas.x = zx; jonas.ab = za; jonas.ziel = null; jonas.weg = 0; if (jonas.blick) jonas.dir = jonas.blick; const f = jonas.dann; jonas.dann = null; if (f) f(); }
      else { jonas.x += dx / D * s; jonas.ab += da / D * s; jonas.weg += 430 * g * dt / (41 * g); if (Math.floor(jonas.weg / 3) !== vor) klang(170, .06, .07, "triangle", 0, 70); }
    }
    if (kraehe.flug) { const f = kraehe.flug; f.t += dt / f.d; const t = Math.min(1, f.t), e = t * t * (3 - 2 * t); kraehe.x = f.von[0] + (f.nach[0] - f.von[0]) * e; kraehe.y = f.von[1] + (f.nach[1] - f.von[1]) * e - Math.sin(t * Math.PI) * 130 * S.kraeheHoehe / 105; if (t === 1) { kraehe.flug = null; if (f.dann) f.dann(); } }
    S.rechne?.(dt);
    for (let i = teile.length; i--;) { const p = teile[i]; p.t += dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.w += dt * 5; if (p.t > 1.6) teile.splice(i, 1); }
    const [x, y, h] = kamSoll(), k = Math.min(1, dt * (kam.ziel ? 2.4 : 4)); kam.x += (x - kam.x) * k; kam.y += (y - kam.y) * k; kam.h += (h - kam.h) * k;
  }
  function male() {
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = "#f6efdc"; c.fillRect(0, 0, B, H); c.save(); c.scale(M(), M()); c.translate(-kam.x, -kam.y);
    c.drawImage(bilder[S.bild], 0, 0, S.breite, S.hoehe);
    const L = [[jonas.y, maleJonas]]; S.dinge((y, f) => L.push([y, f])); L.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
    maleKraehe(); S.vorn?.();
    for (const p of teile) { c.save(); c.globalAlpha = Math.min(1, (1.6 - p.t) * 2); c.translate(p.x, p.y); c.rotate(p.w); c.fillStyle = p.f; c.beginPath(); c.ellipse(0, 0, 9, 5, 0, 0, 7); c.fill(); c.restore(); }
    S.punkte((x, y) => punkt(x, y)); c.restore();
  }

  /* ---------- Antippen ---------- */
  const kasten = (n, x, y, h, mehr = 0) => { const i = bilder[n], b = h * i.width / i.height / 2; return [x - b, y - h - mehr, x + b, y + 8]; };
  const feldKraehe = () => { const h = S.kraeheHoehe; return [kraehe.x - h * .7, kraehe.y - h * 1.35, kraehe.x + h * .7, kraehe.y + 10]; };
  const feldJonas = () => { const h = S.jonasHoehe(jonas.y); return [jonas.x - h * .15, jonas.y - h, jonas.x + h * .15, jonas.y - h * .12]; };
  let kitzel = 0; const KITZEL = ["Ja? Ich warte auf dich.", "He, das kitzelt!", "Tipp lieber dahin, wo ich hinlaufen soll."];
  cv.addEventListener("pointerdown", (e) => {
    if (!S?.an) return; if (rede) { if (zeit - rede.seit > .25) rede.weiter(); return; } if (!frei()) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / M() + kam.x, y = (e.clientY - r.top) / M() + kam.y, p = 12 / M();
    const drin = ([a, b, f, g]) => x > a - p && x < f + p && y > b - p && y < g + p, id = S.reihe().find((i) => S.da(i) && drin(S.feld(i)));
    if (id) return ansteuern(id);
    if (S.ohneZiel?.(x, y)) return;
    if (!jonas.ziel && drin(feldJonas())) { S.wahl = null; return sag([["Jonas", KITZEL[kitzel++ % 3]]]); }
    const [wy, band] = S.weg(klemm(x, S.von(), S.bis())); lauf(x, klemm(y - wy, -band, band));
  });

  /* ---------- Orte laden und wechseln ---------- */
  const unterwegs = {};
  const lade = (namen) => Promise.all(namen.map((n) => unterwegs[n] ||= new Promise((ja, nein) => { const i = new Image(); i.onload = ja; i.onerror = () => { delete unterwegs[n]; nein(); }; i.src = `bilder/${n}.webp`; bilder[n] = i; })));
  const G = { c, jonas, kraehe, kam, bilder, klang, kraechzen, sprich, sag, tasche, still, nav, fenster, lauf, fliege, streu, figur, schatten, papier, kasten, feldKraehe, frei, $, ruhig, zeit: () => zeit, rede: () => rede, gehe };
  const SZENEN = {}; for (const [n, f] of Object.entries(window.SZENEN)) SZENEN[n] = f(G);
  function merke(n) { try { localStorage.setItem("jonas-marburg", n); } catch (e) { /* dann eben nicht */ } }
  async function gehe(name) {
    const N = SZENEN[name]; document.body.classList.add("dunkel");
    const warte = new Promise((r) => setTimeout(r, laeuft ? 550 : 0));
    try { await lade(N.bilder); } catch (e) { document.body.classList.remove("dunkel"); alert("Ein Bild fehlt. Bitte lade die Seite neu."); return; }
    await warte; schweig(); document.querySelectorAll(".fenster").forEach((f) => f.remove());
    S = N; rede = null; kam.ziel = null; jonas.ziel = null; teile.length = 0; cv.setAttribute("aria-label", S.beschreibung); $("#ziele").setAttribute("aria-label", S.name);
    S.neu(); masse(); if (!laeuft) { laeuft = true; requestAnimationFrame(takt); } document.body.classList.remove("dunkel");
    if ($("#start").classList.contains("weg")) beginne();
  }
  function beginne() { window.EXTRA.zaehle(S.id === "markt" ? "start" : "ort-" + S.id); S.an = true; S.auftakt = true; merke(S.id); $("#auftrag").textContent = S.auftrag(); S.los(); }
  let gemerkt = null; try { gemerkt = localStorage.getItem("jonas-marburg"); } catch (e) { /* egal */ }
  const zuerst = location.hash === "#schloss" ? "schloss" : "markt";
  gehe(zuerst).then(() => {
    if (!S) return; $("#los").disabled = false; $("#los").textContent = "Hinterher!"; $("#los").onclick = () => { loslegen(); $("#start").classList.add("weg"); $("#los").blur(); beginne(); };
    if (zuerst === "markt" && gemerkt === "schloss") { $("#weiter").hidden = false; $("#weiter").onclick = () => { loslegen(); $("#start").classList.add("weg"); gehe("schloss"); }; }
    lade(SZENEN.schloss.bilder).catch(() => {});   // schon einmal holen, damit der Wechsel sofort geht
  });
  window.SPIEL = { get S() { return S; }, get st() { return S.st; }, jonas, kraehe, kam, frei: () => frei() && !jonas.ziel && !kraehe.flug, rede: () => rede && $(".rede span").textContent,
    ort: (id) => { const [a, b, f, g] = S.feld(id), r = cv.getBoundingClientRect(); return [((a + f) / 2 - kam.x) * M() + r.left, ((b + g) / 2 - kam.y) * M() + r.top]; } };
})();
