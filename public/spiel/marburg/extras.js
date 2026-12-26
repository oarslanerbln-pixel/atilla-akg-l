/* Zusätze rund ums Spiel: Tourenkarte, Abschluss-Code, freiwillige Anmeldung, anonyme Zählung.
   Ohne Adressen in EINSTELLUNG wird nichts gesendet (so in der Probe). Der Spielstand liegt in localStorage auf dem Gerät. */
(() => {
  "use strict";
  const EINSTELLUNG = {
    zaehlen: "",    // Adresse für anonyme Zählung, z. B. "https://…/zaehlen"; leer = aus
    anmelden: "",   // Adresse für die freiwillige Anmeldung; leer = aus
    stadt: "MR"
  };

  /* ---------- Anonyme Zählung: kein Cookie, keine Kennung, nur „Schritt erreicht“ ---------- */
  const gezaehlt = new Set();
  function zaehle(schritt) {
    if (!EINSTELLUNG.zaehlen || gezaehlt.has(schritt)) return; gezaehlt.add(schritt);
    const daten = JSON.stringify({ spiel: "jonas-marburg", schritt });
    try { navigator.sendBeacon(EINSTELLUNG.zaehlen, new Blob([daten], { type: "text/plain" })); } catch (e) { /* dann eben nicht */ }
  }

  /* ---------- Tourenkarte (Lage nach OpenStreetMap, Weg vereinfacht) ---------- */
  const ORTE = [   // x, y im Kartenmaßstab; aus Längen- und Breitengrad umgerechnet
    { n: "Marktplatz", x: 335, y: 624, l: [28, -16, "start"], gespielt: true },
    { n: "Kugelkirche und Schlossweg", x: 73, y: 682, l: [-40, 58, "start"], gespielt: true },
    { n: "Landgrafenschloss", x: 141, y: 531, l: [-60, -30, "start"] },
    { n: "St. Marien", x: 185, y: 636, l: [18, -30, "start"] },
    { n: "Alte Universität", x: 427, y: 729, l: [-4, 44, "middle"] },
    { n: "Steinweg", x: 267, y: 167, l: [28, 8, "start"] },
    { n: "Elisabethkirche", x: 304, y: 66, l: [28, 8, "start"] }
  ];
  const WEG = "M335 624 C300 700 150 720 73 682 C60 620 100 560 141 531 C170 560 170 600 185 636 C260 690 360 740 427 729 C440 680 360 640 330 600 C300 480 250 300 267 167 C275 120 290 90 304 66";
  function karte() {
    if (document.querySelector(".karte")) return;
    const kreise = ORTE.map((o, i) => `<g class="${o.gespielt ? "ja" : "bald"}"><circle cx="${o.x}" cy="${o.y}" r="21"/><text x="${o.x}" y="${o.y + 9}" class="nr">${i + 1}</text><text x="${o.x + o.l[0]}" y="${o.y + o.l[1]}" text-anchor="${o.l[2]}" class="name">${o.n}</text></g>`).join("");
    const svg = `<svg class="karte" viewBox="-10 20 540 760" role="img" aria-label="Kartenskizze: 1 Marktplatz und 2 Kugelkirche gespielt; geplant 3 Landgrafenschloss, 4 St. Marien, 5 Alte Universität, 6 Steinweg, 7 Elisabethkirche.">
      <path d="M40 470 C90 420 200 430 230 500 C250 560 170 600 60 580 Z" class="berg"/>
      <path d="${WEG}" class="weg"/><path d="M335 624 C300 700 150 720 73 682" class="weg gespielt"/>
      
      <g class="nord"><path d="M40 70 L52 110 L40 102 L28 110 Z"/><text x="40" y="62">N</text></g>${kreise}</svg>`;
    const f = fenster(`<div class="tafel"><h2>Die ganze Tour</h2><p>Zwei Orte kannst du in dieser Probe spielen. Die anderen fünf sind ein Vorschlag, die Stationen legt Marburg fest.</p>${svg}<p class="klein"><span class="zeichen ja"></span> gespielt <span class="zeichen bald"></span> geplant · Lage der Orte: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-Mitwirkende</a>, Weg vereinfacht</p><button class="knopf">Zurück</button></div>`, "Die ganze Tour");
    f.querySelector(".knopf").onclick = () => f.remove();
  }
  function fenster(html, name) {
    const f = document.createElement("div"); f.className = "fenster"; f.setAttribute("role", "dialog"); f.setAttribute("aria-label", name); f.innerHTML = html; document.body.append(f);
    f.querySelector("button")?.focus({ preventScroll: true }); return f;
  }

  /* ---------- Abschluss-Code: fünf Zeichen, das letzte ist eine Prüfziffer ---------- */
  const ZEICHEN = "BDGHJLMNPQRTVWXZ34679";   // ohne Vokale, damit keine Wörter entstehen
  function code() {
    const z = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => ZEICHEN[b % ZEICHEN.length]);
    const p = z.reduce((s, c, i) => s + ZEICHEN.indexOf(c) * (i + 2), 0) % ZEICHEN.length;
    return `${EINSTELLUNG.stadt}-${z.join("")}${ZEICHEN[p]}`;
  }
  const pruefe = (k) => { const z = k.replace(/^.*-/, "").split(""); if (z.length !== 5 || z.some((c) => !ZEICHEN.includes(c))) return false; return z.slice(0, 4).reduce((s, c, i) => s + ZEICHEN.indexOf(c) * (i + 2), 0) % ZEICHEN.length === ZEICHEN.indexOf(z[4]); };

  /* ---------- Schlussteil: Code, Anmeldung, Karte ---------- */
  function abschluss() {
    zaehle("ende");
    return `<div class="code"><p class="klein">Dein Abschluss-Code</p><b>${code()}</b><p class="klein">Im fertigen Spiel zeigst du ihn in der Tourist-Information vor und bekommst eine kleine Belohnung, zum Beispiel Idas Zeichnung als Postkarte. Mach am besten ein Foto vom Bildschirm.</p></div>
      <form class="anmelden"><p>Lust auf die nächste Altstadt-Geschichte? Trag deine E-Mail ein, dann sagen wir dir Bescheid.</p>
      <input type="email" name="mail" required autocomplete="email" maxlength="120" placeholder="deine E-Mail" aria-label="Deine E-Mail-Adresse">
      <label><input type="checkbox" name="ja" required> Ja, Barbarossa Films darf mir per E-Mail Bescheid geben, wenn es neue Altstadt-Geschichten gibt. Abmelden geht jederzeit über den Link in jeder E-Mail. <a href="stadt.html#anmeldung" target="_blank" rel="noopener">Mehr dazu</a></label>
      <button class="knopf hell">Eintragen</button><p class="rueck" role="status"></p></form>
      <button class="knopf hell" data-karte>Die ganze Tour ansehen</button>`;
  }
  function verbinde(f) {
    f.querySelector("[data-karte]").onclick = karte;
    const form = f.querySelector(".anmelden"), rueck = form.querySelector(".rueck");
    form.onsubmit = async (e) => {
      e.preventDefault(); const mail = form.mail.value.trim(), knopf = form.querySelector(".knopf"); if (knopf.disabled) return;
      if (!EINSTELLUNG.anmelden) { rueck.textContent = "Danke! In dieser Probe wird noch nichts gespeichert."; return; }
      knopf.disabled = true;
      try {
        const r = await fetch(EINSTELLUNG.anmelden, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mail, spiel: "jonas-marburg" }) });
        if (!r.ok) throw 0; form.innerHTML = "<p role=\"status\">Fast geschafft: Bitte bestätige den Link in der E-Mail, die wir dir gerade geschickt haben.</p>";
      } catch (e2) { knopf.disabled = false; rueck.textContent = "Das hat nicht geklappt. Versuch es bitte später noch einmal."; }
    };
  }

  window.EXTRA = { zaehle, karte, abschluss, verbinde, pruefe };
})();
