/* Erste Szene: der Marktplatz. Texte und Orte stehen in platz.js. */
(window.SZENEN ||= {}).markt = (G) => {
  const P = window.PLATZ, T = P.texte, Z = P.ziele, { jonas, kraehe, kam, klang, sag, tasche, fliege, figur, schatten, papier, c, bilder, $ } = G, MITTE = 1030;
  const neuerStand = () => ({ frau: false, mann: false, tisch: false, stein: "platz", kurbel: "tisch", jagd: 0, uhr: false, seite: "kraehe", fertig: false });
  const blatt = { x: 0, y: 0, fall: 0 }, oft = {}; let st = neuerStand(), sitz = 0;
  const NEBEN = { rathaustuer: [930, 800, 1012, 915, 970, 962], haustuer: [60, 740, 165, 915, 130, 975], schaufenster: [1900, 815, 2035, 930, 1900, 990] };
  const glocke = () => { klang(392, 2.2, .16); klang(784, 1.4, .06); klang(1080, .8, .03); };
  const trompete = () => [[392, 0, .16], [523, .18, .16], [659, .36, .16], [784, .54, .5], [659, 1.1, .16], [784, 1.28, .8]].forEach(([f, a, n]) => klang(f, n, .05, "sawtooth", 1 + a));

  function jagen() {
    if (S.wahl) return sag(S.wahl === "stein" ? T.steinKraehe : T.kurbelKraehe);
    const ziel = sitz === 1 ? 2 : 1; fliege(...P.sitze[ziel], () => { sitz = ziel; }); sag(T.kraehe[Math.min(st.jagd++, 2)]);
  }
  function stunde() {
    st.kurbel = "uhr"; st.uhr = true; S.wahl = null; tasche(); G.still();
    for (let i = 0; i < 6; i++) klang(140 + i * 12, .09, .06, "square", i * .16);
    const f = G.fenster(`<div class="nah"><div><img alt="" src="bilder/uhr-leer.webp" style="inset:0;width:100%;height:100%"><img alt="" class="hahn" src="bilder/hahn.webp">
      <svg viewBox="-150 -150 300 300" style="left:${46.6 - 300 / 9.52 / 2}%;top:${69.95 - 300 / 12.7 / 2}%;width:${300 / 9.52}%"><g stroke="#2b2a33" stroke-width="2.5" stroke-linejoin="round" fill="#e0b44f"><g class="kurz" style="transform:rotate(26deg)"><path d="M-5 10 L-7 -40 L0 -82 L7 -40 L5 10Z"/></g><g class="gross" style="transform:rotate(312deg)"><path d="M-5 22 L-8 -62 L0 -114 L8 -62 L5 22Z"/></g><circle r="9"/></g></svg></div></div>`, "Die Rathausuhr springt auf die volle Stunde. Der Hahn schlägt mit den Flügeln.", "status"), n = f.firstChild;
    setTimeout(() => { n.querySelector(".gross").style.transform = "rotate(360deg)"; n.querySelector(".kurz").style.transform = "rotate(30deg)"; }, 700);
    setTimeout(() => { n.classList.add("schlag"); glocke(); trompete(); }, 2300);
    setTimeout(() => { f.style.opacity = 0; kam.ziel = { x: kraehe.x, y: P.hoehe }; }, 5400);
    setTimeout(() => {
      f.zu(); st.seite = "faellt"; kraehe.traegt = null; blatt.von = [kraehe.x, kraehe.y - 70]; [blatt.x, blatt.y] = blatt.von; blatt.fall = 0;
      Z.seite.x = kraehe.x < 900 ? 900 : 1430; Z.seite.bei = kraehe.x < 900 ? [960, 1070, -1] : [1370, 1070, 1];   // nah bei Jonas, damit man sie auf dem Handy sieht
      fliege(kraehe.x > 1000 ? 2400 : -350, 250, () => { kraehe.da = false; G.nav(); });
    }, 6700);
  }
  function ende() {
    st.seite = "tasche"; st.fertig = true; G.nav(); klang(600, .3, .05, "triangle");
    G.fenster(`<div class="tafel">${P.brief.map((z, i) => `<p class="hand"${i === 3 ? ' style="text-align:right"' : ""}>${z}</p>`).join("")}<p class="ort"><strong>Nur in Marburg:</strong> ${P.vorOrt}</p><button class="knopf" id="zurtuer">Los, zur blauen Tür!</button></div>`, "Idas Seite"); G.sprich(P.brief.slice(0, 3).join(" "));
    $("#zurtuer").onclick = () => { $("#zurtuer").disabled = true; G.gehe("schloss"); };
  }

  const S = {
    id: "markt", name: "Marktplatz", bild: "markt", breite: P.breite, hoehe: P.hoehe, sicht: 1000, kraeheHoehe: 105, wahl: null, an: false,
    beschreibung: "Der Marburger Marktplatz mit dem Rathaus, gezeichnet. Jonas läuft über das Pflaster.",
    bilder: ["markt", "jonas", "blumenfrau", "uhrmacher", "kraehe", "flug", "kurbel", "stein"], ziele: Z, get st() { return st; },
    hilfe: "Tippe auf den Platz, und Jonas läuft los. Tippe auf Leute, um mit ihnen zu reden.", hilfeTasche: "In deiner Tasche. Tippe darauf, um es zu benutzen.",
    weg: () => [MITTE, 75], von: () => 70, bis: () => P.breite - 70, jonasHoehe: (y) => 350 * (.86 + (y - 955) / 150 * .24),
    neu() { st = neuerStand(); S.wahl = null; S.an = false; sitz = 0; Object.assign(jonas, { x: 560, ab: -45, dir: 1 }); Object.assign(kraehe, { x: P.sitze[0][0], y: P.sitze[0][1], flug: null, da: true, traegt: "seite" }); },
    los() { G.lauf(700, -20, () => { kam.ziel = { x: 1500, y: P.hoehe }; fliege(...P.sitze[1], () => { sitz = 1; kam.ziel = null; S.auftakt = false; sag(T.anfang); }); }); },
    auftrag: () => P.auftrag[st.seite === "platz" ? 2 : st.mann ? 1 : 0],
    tasche: () => [st.stein === "tasche" && { id: "stein", name: "Stein", frage: "Stein in der Hand. Wem gibst du ihn? Tippe auf die Person." }, st.kurbel === "tasche" && { id: "kurbel", name: "Kurbel", frage: "Kurbel in der Hand. Wem gibst du sie? Tippe auf die Person." }].filter(Boolean),
    da: (id) => id === "kraehe" ? kraehe.da : id === "stein" ? st.stein === "platz" : id === "seite" ? st.seite === "platz" : true,
    reihe: () => ["seite", "stein", "kraehe", "uhrmacher", "blumenfrau", "uhr"],
    bei(id) { if (id === "kraehe") { const s = kraehe.x > jonas.x ? -1 : 1; return [kraehe.x + s * 150, 1000 - MITTE, -s]; } const [x, y, r] = Z[id].bei; return [x, y - MITTE, r]; },
    vorher: (id) => id === "kraehe" && !!kraehe.flug,
    feld(id) { if (id === "kraehe") return G.feldKraehe(); const z = Z[id]; return z.feld || (id === "seite" ? [z.x - 50, z.y - 80, z.x + 50, z.y + 20] : G.kasten(id, z.x, z.y, z.h, 40)); },
    ohneZiel(x, y) {   // kleine Überraschungen ohne Kringel
      const n = Object.keys(NEBEN).find((k) => { const [a, b, e, f] = NEBEN[k]; return x > a && x < e && y > b && y < f; }); if (!n) return false;
      G.lauf(NEBEN[n][4], NEBEN[n][5] - MITTE, () => { if (n === "haustuer") { klang(660, .5, .07); klang(520, .7, .07, "sine", .3); } else if (n === "rathaustuer") [0, .18, .36].forEach((a) => klang(150, .07, .12, "triangle", a, 80)); sag(T[n][Math.min(oft[n] = (oft[n] ?? -1) + 1, T[n].length - 1)]); }, n === "haustuer" ? -1 : 1); return true;
    },
    ankunft(id) {
      const mit = S.wahl;
      if (id === "kraehe") return jagen();
      if (id === "blumenfrau") {
        if (mit === "stein") { if (!st.mann) return sag(T.steinFrueh); st.tisch = true; G.streu(500, 935, ["#d9534f", "#f0b93a", "#b678c4", "#f3e9d2"], 22); klang(120, .25, .12, "triangle"); return sag(T.tausch, () => { st.stein = "tisch"; st.kurbel = "tasche"; S.wahl = null; klang(700, .3, .06, "triangle"); tasche("kurbel"); }); }
        if (st.uhr) return sag(T.blumenfrauSchluss); if (mit === "kurbel") return sag(T.kurbelBlume);
        if (st.kurbel === "tasche") return sag(T.blumenfrauEnde);
        if (st.mann) { const t = st.tisch ? T.tischWieder : T.tisch; st.tisch = true; return sag(t); }
        const t = st.frau ? T.blumenfrauWieder : T.blumenfrau; st.frau = true; return sag(t);
      }
      if (id === "uhrmacher") {
        if (st.uhr) return sag(T.fertig);
        if (mit === "kurbel") return sag(T.kurbelGeben, stunde);
        if (mit === "stein") return sag(T.steinUhrmacher);
        const t = st.mann ? T.uhrmacherWieder : T.uhrmacher; st.mann = true; return sag(t);
      }
      if (id === "stein") return sag(T.steinNehmen, () => { st.stein = "tasche"; klang(240, .2, .08, "triangle"); tasche("stein"); });
      if (id === "uhr") return sag(mit === "kurbel" ? T.kurbelUhr : st.uhr ? T.fertig : T.uhr);
      if (id === "seite") return ende();
    },
    rechne(dt) {
      if (st.seite !== "faellt") return;
      blatt.fall = Math.min(1, blatt.fall + dt / 2.6); const t = blatt.fall; blatt.x = blatt.von[0] + (Z.seite.x - blatt.von[0]) * t + Math.sin(t * 14) * 45 * (1 - t); blatt.y = blatt.von[1] + (Z.seite.y - 12 - blatt.von[1]) * t * t;
      if (t > .45) kam.ziel = { x: Z.seite.x, y: P.hoehe }; if (t === 1) { st.seite = "platz"; kam.ziel = null; sag(T.danach); }
    },
    dinge(add) {
      const bf = Z.blumenfrau, um = Z.uhrmacher;
      add(bf.y, () => {
        schatten(bf.x, bf.y - 12, 125); figur("blumenfrau", bf.x, bf.y, bf.h, { wer: "Blumenfrau" });
        if (st.kurbel === "tisch") { c.save(); c.translate(bf.x + 4, bf.y + 6); c.rotate(1.15); c.drawImage(bilder.kurbel, -22, -30, 43, 60); c.restore(); }
        if (st.stein === "tisch") c.drawImage(bilder.stein, bf.x - 22, bf.y - 14, 54, 30);
      });
      add(um.y, () => { schatten(um.x + 10, um.y, 62); figur("uhrmacher", um.x, um.y, um.h, { wer: "Uhrmacher" }); });
      if (st.stein === "platz") add(Z.stein.y, () => { schatten(Z.stein.x, Z.stein.y, 34); figur("stein", Z.stein.x, Z.stein.y, Z.stein.h); });
      if (st.seite === "platz") add(Z.seite.y, () => papier(Z.seite.x, Z.seite.y - 12, .08));
    },
    vorn() { if (st.seite === "faellt") papier(blatt.x, blatt.y, Math.sin(blatt.fall * 16) * .7); },
    punkte(p) {
      const bf = Z.blumenfrau, um = Z.uhrmacher; if (!kraehe.flug && kraehe.da && !st.uhr) p(kraehe.x, kraehe.y - 135);
      p(bf.x - 70, bf.y - bf.h - 28); if (!st.uhr) p(um.x, um.y - um.h - 28);
      if (st.stein === "platz") p(Z.stein.x, Z.stein.y - 74); if (st.seite === "platz") p(Z.seite.x, Z.seite.y - 66);
    }
  };
  return S;
};
