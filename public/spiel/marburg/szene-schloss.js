/* Zweite Szene: blaue Tür, Treppe, Schloss. Die Krähe ist jetzt Jonas' Helferin. Texte und Orte stehen in weg.js. */
(window.SZENEN ||= {}).schloss = (G) => {
  const P = window.WEG, T = P.texte, Z = P.ziele, { jonas, kraehe, kam, klang, sag, tasche, fliege, figur, schatten, c, bilder, $ } = G, HAUS = { x: 745, y: 540, h: 620 };
  const neuerStand = () => ({ tuer: false, nuss: "treppe", partner: false, alter: false, katze: "dach", schluessel: "rinne", frau: 0, tor: 0, offen: false, finale: false, tafel: false });
  let st = neuerStand(), sitz = 0, bim = 0, katze = { x: 0, y: 0, t: 0 }, fertig = true, weit = 0;
  const spaeter = (ms, f) => setTimeout(() => { if (S.an) f(); }, ms);

  const heim = () => { let n = 0; P.sitze.forEach((s, i) => { if (i === 2 && !st.offen) return; if (Math.abs(s[0] - jonas.x) < Math.abs(P.sitze[n][0] - jonas.x)) n = i; }); return n; };
  const zurueck = (dann) => { sitz = heim(); fliege(...P.sitze[sitz], dann, true); };
  function hin(x, y, dann, blick) { fertig = false; kam.ziel = blick || { x: (x + jonas.x) / 2, y: (y + jonas.y) / 2 - 80 }; fliege(x, y, dann); }
  const aus = (zeilen) => zurueck(() => { fertig = true; kam.ziel = null; if (zeilen) sag(zeilen); });

  /* ---------- Die Krähe losschicken ---------- */
  function schicke(id) {
    if (kraehe.flug || !fertig) return; S.wahl = null; tasche(); jonas.ziel = null;
    const k = T.k;
    if (id === "glocke") return st.katze === "dach" ? hin(652, 498, laeuten, HAUS) : hin(652, 498, () => { bimmeln(); spaeter(700, () => aus(k.glockeWieder)); }, HAUS);
    if (id === "schluessel" || id === "katze") {
      if (st.katze === "dach") return hin(930, 400, () => { fauchen(); aus(k.katze); }, HAUS);
      return hin(892, 470, () => { st.schluessel = "kraehe"; kraehe.traegt = "schluessel"; klang(900, .2, .06, "triangle"); kam.ziel = { x: jonas.x, y: jonas.y - 200 }; fliege(jonas.x - jonas.dir * 30, jonas.y - S.jonasHoehe(jonas.y) - 30, () => { kraehe.traegt = null; st.schluessel = "tasche"; klang(700, .3, .06, "triangle"); zurueck(() => { fertig = true; kam.ziel = null; sag(T.schluessel, () => tasche("schluessel")); }); }, true); }, HAUS);
    }
    const orte = { alter: [165, 850], tuer: [470, 700], tor: [1424, 600], burg: [1760, 74], nachbarin: [775, 610], ida: [1725, 600], tafel: [130, 560] };
    if (!orte[id]) return sag(k.nix);
    hin(...orte[id], () => { if (id === "nachbarin") G.streu(760, 595, ["#d8452f", "#e8735a"], 10); if (id === "tuer") [0, .2].forEach((a) => klang(150, .07, .12, "triangle", a, 80)); spaeter(500, () => aus(k[id])); }, id === "burg" ? { x: 1500, y: 350, h: 900 } : id === "nachbarin" ? HAUS : null);
  }
  const bimmeln = () => { bim = 1.4; [0, .35, .7].forEach((a) => { klang(1320, .9, .09, "sine", a); klang(2640, .4, .03, "sine", a); }); };
  const fauchen = () => { for (let i = 0; i < 5; i++) klang(900 + i * 130, .12, .04, "sawtooth", i * .05, 300); };
  function laeuten() {
    bimmeln(); spaeter(1300, () => { st.frau = .01; klang(220, .2, .06, "triangle"); });
    spaeter(1900, () => sag(T.nachbarin, () => { st.katze = "geht"; katze.t = 0; }));
  }
  function satt() { st.katze = "weg"; zurueck(); sag(T.nachbarinDanach, () => { st.frau = -1; fertig = true; kam.ziel = null; tasche(); }); }

  /* ---------- Tafeln und Fenster ---------- */
  function tuer() {
    const f = G.fenster(`<div class="tafel bild"><img src="bilder/tuer-ida.webp" alt="Idas Zeichnung der blauen Tür. Auf jedem Türflügel sitzen vier rote Beschläge."><div><p>${P.tuer.frage}</p><div class="zahlen">${[2, 3, 4, 5].map((n) => `<button data-n="${n}">${n}</button>`).join("")}</div><p class="rueck" role="status"></p><button class="knopf hell" data-zu>Erst nachschauen</button></div></div>`, "Idas Zeichnung der blauen Tür");
    f.querySelector("[data-zu]").onclick = () => { f.zu(); tasche(); };
    f.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => {
      if (b.dataset.n !== "3") { b.classList.add("falsch"); klang(160, .2, .07, "triangle"); f.querySelector(".rueck").textContent = b.dataset.n === "4" ? P.tuer.vier : P.tuer.falsch; return; }
      st.tuer = true; klang(523, .25, .07, "triangle"); klang(784, .4, .07, "triangle", .15); G.sprich(P.tuer.gut.slice(0, 2).join(" "));
      f.firstChild.lastChild.innerHTML = P.tuer.gut.map((z, i) => `<p class="hand"${i === 2 ? ' style="text-align:right"' : ""}>${z}</p>`).join("") + `<button class="knopf">Alles klar</button>`;
      const k = f.querySelector(".knopf"); k.onclick = () => { f.zu(); sag(T.tuerFertig); }; k.focus({ preventScroll: true });
    });
  }
  function tafel() {
    const f = G.fenster(`<div class="tafel"><h2>Nur in Marburg</h2><div></div></div>`, "Nur in Marburg"), t = f.querySelector(".tafel div");
    const zu = (b) => b.onclick = () => { f.zu(); tasche(); };
    const gut = () => { st.tafel = true; t.innerHTML = `<img class="fund" src="bilder/kapuze.webp" alt="Gezeichnete Kapuze an einem Haken"><p><strong>Fundstück: die Gugel.</strong> ${P.tafel.gut}</p><button class="knopf">Weiter</button>`; zu(t.querySelector("button")); klang(523, .25, .07, "triangle"); klang(784, .4, .07, "triangle", .15); };
    const frage = () => {
      t.innerHTML = `<p>${P.tafel.frage}</p>${P.tafel.wahl.map((w, i) => `<button class="knopf hell" data-i="${i}">${w}</button>`).join("")}<p class="rueck" role="status"></p><button class="still">Zurück ins Spiel</button>`; zu(t.querySelector(".still"));
      t.querySelectorAll("[data-i]").forEach((b) => b.onclick = () => { if (+b.dataset.i === P.tafel.richtig) return gut(); b.classList.add("falsch"); klang(160, .2, .07, "triangle"); t.querySelector(".rueck").textContent = P.tafel.falsch; });
    };
    if (st.tafel) return gut();
    t.innerHTML = `<p>${P.tafel.start}</p><button class="knopf" data-ja>Ja, ich stehe davor</button><button class="knopf hell" data-nein>Nein, noch nicht</button>`;
    t.querySelector("[data-ja]").onclick = frage;
    t.querySelector("[data-nein]").onclick = () => { t.innerHTML = `<p>${P.tafel.spaeter}</p><button class="knopf">Weiterspielen</button><button class="still" data-probe>Nur in der Probe: trotzdem ansehen</button>`; zu(t.querySelector(".knopf")); t.querySelector("[data-probe]").onclick = frage; };
  }
  function schluss() {
    st.finale = true; try { localStorage.removeItem("jonas-marburg"); } catch (e) { /* egal */ }
    G.still(); G.fenster(`<div class="tafel blatt"><img src="bilder/stadt.webp" alt="Zeichnung: Blick vom Schloss über die Dächer von Marburg, in der Mitte der Turm der Pfarrkirche."><p class="hand">${P.schluss[0]}</p><p class="hand" style="text-align:right">${P.schluss[1]}</p><p class="klein">${P.schlussText}</p>${window.EXTRA.abschluss()}<button class="knopf" id="nochmal">Von vorn spielen</button></div>`, "Idas letzte Zeichnung"); window.EXTRA.verbinde(document.querySelector(".blatt")); G.sprich(P.schluss[0]);
    $("#nochmal").onclick = () => { $("#nochmal").disabled = true; G.gehe("markt"); };
  }
  function ankommen() { kam.ziel = { x: 1740, y: 520, h: 760 }; G.still(); fliege(...P.sitze[2], () => { sitz = 2; fertig = true; kam.ziel = null; sag(T.finale, () => { kam.ziel = { x: 1650, y: 350, h: 1000 }; G.still(); spaeter(1500, schluss); }); }, true); fertig = false; }

  const S = {
    id: "schloss", name: "Schlossweg", bild: "weg", breite: P.breite, hoehe: P.hoehe, sicht: 1000, kraeheHoehe: 86, kraeheBild: "kraehe-frei", wahl: null, an: false,
    beschreibung: "Die Kugelkirche mit der blauen Tür, daneben ein Haus mit Schieferdach und eine lange Treppe hinauf zum Marburger Schloss, gezeichnet.",
    bilder: ["weg", "jonas", "kraehe", "kraehe-frei", "flug", "alter", "ida", "katze", "katze-geht", "tor", "glocke", "schluessel", "nuss", "nachbarin"], ziele: Z, get st() { return st; },
    hilfe: "Tippe auf den Weg, und Jonas läuft los. Schau dich um, auch weit oben.", get hilfeTasche() { return st.schluessel === "tasche" || !st.partner ? "In deiner Tasche. Tippe darauf, um es zu benutzen." : "Deine Krähe. Tippe auf sie und dann dahin, wo sie hinfliegen soll."; },
    weg(x) { const p = P.pfad; let i = 1; while (i < p.length - 1 && x > p[i][0]) i++; const [a, b] = [p[i - 1], p[i]], t = (x - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, 22]; },
    von: () => 225, bis: () => st.offen ? 1660 : 1322, jonasHoehe: (y) => 292 - (1090 - y) * .12, blickY: () => jonas.y - 430,
    neu() { st = neuerStand(); S.wahl = null; S.an = false; sitz = 0; bim = 0; fertig = true; weit = 0; Object.assign(jonas, { x: 240, ab: 0, dir: 1 }); Object.assign(kraehe, { x: P.sitze[0][0], y: P.sitze[0][1], flug: null, da: true, traegt: null }); },
    los() { G.lauf(345, 0, () => { S.auftakt = false; sag(T.anfang); }); },
    auftrag: () => P.auftrag[!st.tuer ? "tuer" : st.offen ? "rauf" : st.schluessel === "tasche" ? "auf" : st.partner ? "hol" : "weg"],
    tasche: () => [st.partner && { id: "kraehe", bild: "kraehe-frei", name: "Krähe losschicken", frage: "Wohin soll die Krähe fliegen? Tippe darauf." }, st.nuss === "tasche" && { id: "nuss", name: "Walnuss", frage: "Walnuss in der Hand. Wem gibst du sie?" }, st.schluessel === "tasche" && { id: "schluessel", name: "Schlüssel", frage: "Schlüssel in der Hand. Wo passt er?" }].filter(Boolean),
    da: (id) => id === "nuss" ? st.nuss === "treppe" : id === "katze" ? st.katze === "dach" : id === "schluessel" ? st.schluessel === "rinne" : id === "tor" ? !st.offen : true,
    reihe: () => ["kraehe", "schluessel", "katze", "glocke", "nachbarin", "nuss", "tor", "ida", "alter", "tafel", "tuer", "burg"],
    bei(id) {
      if (id === "kraehe") { const v = kraehe.x > jonas.x ? -1 : 1, x = Math.max(S.von(), Math.min(S.bis(), kraehe.x + v * 75)); return [x, 0, -v]; }
      if (id === "burg" || (id === "ida" && !st.offen)) return null; return Z[id].bei;
    },
    vorher(id) { if (kraehe.flug && id === "kraehe" || !fertig) return true; if (S.wahl === "kraehe" && id !== "kraehe") { schicke(id); return true; } return false; },
    feld(id) {
      if (id === "kraehe") return G.feldKraehe(); const z = Z[id]; if (z.feld) return z.feld;
      const f = G.kasten(id, z.x, z.y, z.h, 8), r = id === "nuss" ? 26 : id === "schluessel" ? 18 : 0; return [f[0] - r, f[1] - r, f[2] + r, f[3] + r * .6];
    },
    ankunft(id) {
      const mit = S.wahl;
      if (id === "tuer") return st.tuer ? sag([["Jonas", "Drei Beschläge pro Flügel. Ich habe nachgezählt."]]) : tuer();
      if (id === "tafel") return tafel();
      if (id === "alter") {
        if (mit === "nuss") return sag(T.alterGibNuss); if (mit === "schluessel") return sag(T.alterGibSchluessel);
        if (st.offen || st.schluessel === "tasche") return sag(T.alterEnde);
        if (!st.alter) { st.alter = true; return sag(st.partner ? T.alter.slice(0, 2).concat(T.alterKatze) : T.alter.concat(T.alterKraehe)); }
        return sag(st.partner ? (st.katze === "dach" ? T.alterKatze : T.alterEnde) : st.nuss === "tasche" ? T.alterNuss : T.alterKraehe);
      }
      if (id === "kraehe") {
        if (st.partner) return sag(mit === "schluessel" ? T.kraeheSchluessel : T.kraeheWieder);
        if (mit === "nuss") return sag(T.kraeheNuss, () => { st.nuss = "weg"; S.wahl = null; G.streu(kraehe.x, kraehe.y - 40, ["#a97242", "#c99a62"], 12); G.kraechzen(); tasche(); spaeter(700, () => sag(T.kraehePartner, () => { st.partner = true; tasche("kraehe"); })); });
        return sag(st.nuss === "tasche" ? T.kraehe.concat([["Jonas", "Und in der Tasche ist eine Walnuss …"]]) : T.kraehe);
      }
      if (id === "nuss") return sag(T.nuss, () => { st.nuss = "tasche"; klang(420, .12, .08, "triangle"); tasche("nuss"); });
      if (id === "glocke") return sag(T.glocke); if (id === "nachbarin") return sag(T.fenster); if (id === "katze") return sag(T.katze); if (id === "schluessel") return sag(T.hoch);
      if (id === "burg") return sag(T.burg);
      if (id === "tor") {
        if (mit === "nuss") return sag(T.torNuss); if (mit !== "schluessel") return sag(T.tor);
        st.schluessel = "weg"; S.wahl = null; st.tor = .001; for (let i = 0; i < 7; i++) klang(210 + i * 22, .16, .04, "sawtooth", .2 + i * .14, 240 + i * 22);
        return sag(T.torOffen, () => { st.offen = true; tasche(); });
      }
      if (id === "ida") return st.offen ? ankommen() : sag(T.ida);
    },
    rechne(dt) {
      if (bim > 0) bim = Math.max(0, bim - dt);
      if (st.tor > 0 && st.tor < 1) st.tor = Math.min(1, st.tor + dt / 1.3);
      if (st.frau > 0 && st.frau < 1) st.frau = Math.min(1, st.frau + dt * 3); if (st.frau < 0) st.frau = Math.min(0, st.frau + dt * 2);
      if (st.katze === "geht") { katze.t += dt / 2.6; if (katze.t >= 1) satt(); }
      // Die Krähe bleibt von selbst in Jonas' Nähe
      if (st.partner && G.frei() && fertig && !kraehe.flug && heim() !== sitz) { weit += dt; if (weit > .5) { weit = 0; zurueck(); } } else weit = 0;
      if (st.offen && !st.finale && fertig && G.frei() && jonas.x > 1600 && !jonas.ziel) ankommen();
    },
    dinge(add) {
      const hinten = -1;   // alles am Haus liegt hinter Jonas
      add(hinten, () => {
        // kleine Tafel an der Kirchenmauer
        c.save(); c.transform(1, .32, 0, 1, 30, 566); c.fillStyle = "#f4efe0"; c.strokeStyle = "#2b2a33"; c.lineWidth = 3; c.fillRect(0, 0, 60, 74); c.strokeRect(0, 0, 60, 74); c.strokeStyle = "#7b7468"; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(9, 14 + i * 9.5); c.lineTo(i === 5 ? 32 : 51, 14 + i * 9.5); c.stroke(); } c.restore();
        const f = Math.abs(st.frau); if (f) {
          c.save(); c.beginPath(); c.rect(704, 500, 62, 100); c.clip(); c.fillStyle = "#3d3a42"; c.fillRect(704, 500, 62, 100); figur("nachbarin", 735, 606 + (1 - f) * 90, 112, { wer: "Nachbarin" }); c.restore();
          c.drawImage(bilder.weg, 690, 584, 112, 52, 690, 584, 112, 52);
        }
        const g = Z.glocke, i = bilder.glocke, b = g.h * i.width / i.height, w = G.ruhig ? 0 : Math.sin(G.zeit() * 22) * .16 * Math.min(1, bim);
        // Halter steht, Glocke und Seil schwingen
        const sx = i.width * .28; c.drawImage(i, 0, 0, i.width, i.height * .16, g.x - b / 2, g.y - g.h, b, g.h * .16); c.drawImage(i, 0, i.height * .16, sx, i.height * .25, g.x - b / 2, g.y - g.h * .84, b * .28, g.h * .25);
        c.save(); c.translate(g.x - b / 2 + b * .65, g.y - g.h * .88); c.rotate(w); c.drawImage(i, sx, i.height * .16, i.width - sx, i.height * .84, b * (.28 - .65), g.h * .04, b * .72, g.h * .84); c.restore();
        const k = Z.katze;
        if (st.katze === "dach") figur("katze", k.x, k.y, k.h);
        if (st.katze === "geht") { const t = katze.t, e = Math.min(1, t / .6), s = Math.max(0, (t - .6) / .4); c.save(); c.globalAlpha = 1 - Math.max(0, s - .7) / .3; figur("katze-geht", k.x - 85 * e - 18 * s, k.y - 12 - Math.abs(Math.sin(t * 24)) * 4 + (G.ruhig ? 0 : -Math.sin(s * Math.PI) * 30) + s * 150, k.h * (.86 - s * .25), { dir: -1, dreh: -s * .4 }); c.restore(); }
        if (st.schluessel === "rinne") { const z = Z.schluessel; c.save(); c.translate(z.x, z.y - z.h); c.rotate(G.ruhig ? 0 : Math.sin(G.zeit() * 1.4) * .05); c.shadowColor = "rgba(252,244,226,.95)"; c.shadowBlur = 14; figur("schluessel", 0, z.h, z.h); c.restore(); }
      });
      const a = Z.alter, n = Z.nuss, t = Z.tor, ida = Z.ida;
      add(a.y, () => { schatten(a.x, a.y - 8, 82); figur("alter", a.x, a.y, a.h, { wer: "Alter Mann" }); });
      if (st.nuss === "treppe") add(n.y, () => { schatten(n.x, n.y, 17); figur("nuss", n.x, n.y, n.h); });
      add(t.y - 60, () => {
        const i = bilder.tor, b = t.h * i.width / i.height, e = st.tor * st.tor * (3 - 2 * st.tor), m = .1, k = 1 - e * .74, y = t.y - t.h;   // Pfosten bleiben, Flügel klappen auf
        const teil = (von, bis, x, br) => c.drawImage(i, i.width * von, 0, i.width * (bis - von), i.height, x, y, br, t.h), l = t.x - b / 2;
        teil(m, .5, l + b * m, b * (.5 - m) * k); teil(.5, 1 - m, l + b * (1 - m) - b * (.5 - m) * k, b * (.5 - m) * k); teil(0, m, l, b * m); teil(1 - m, 1, l + b * (1 - m), b * m);
      });
      add(ida.y, () => { schatten(ida.x, ida.y - 4, 72); figur("ida", ida.x, ida.y, ida.h, { wer: "Ida" }); });
    },
    punkte(p) {
      if (!fertig) return; const hoch = S.wahl === "kraehe";
      if (!st.tuer && !hoch) p(385, 640); if (!hoch) p(Z.alter.x + 10, Z.alter.y - Z.alter.h - 22); if (!st.partner && !kraehe.flug) p(kraehe.x, kraehe.y - 108);
      if (st.nuss === "treppe") p(Z.nuss.x, Z.nuss.y - 58); if (!st.offen) p(Z.tor.x, Z.tor.y - Z.tor.h - 24); else p(Z.ida.x, Z.ida.y - Z.ida.h - 22);
      if (st.schluessel === "rinne" && st.tuer) p(Z.schluessel.x, Z.schluessel.y + 26); if (st.katze === "dach" && (st.alter || hoch)) p(Z.katze.x - 10, Z.katze.y - Z.katze.h - 20);
      if (st.partner && st.katze === "dach") p(Z.glocke.x - 4, Z.glocke.y - Z.glocke.h - 20); if (!st.tafel) p(60, 540);
    }
  };
  return S;
};
