// 3D-Globus: alle Länder in einem Netz, Farbe und Höhe je Land aus einer kleinen Datentextur.
import * as T from './vendor/three.module.min.js';
const R = Math.PI / 180, MEER = 0.9985, FOV = 50, TAN = Math.tan(FOV / 2 * R);
const ri = (lng, lat) => new T.Vector3(Math.cos(lat * R) * Math.sin(lng * R), Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lng * R));
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const weich = x => { x = klemm(x, 0, 1); return x * x * (3 - 2 * x); };

const VERT = `
attribute float land; attribute float oben; attribute float seite;
uniform sampler2D daten; uniform float relief; uniform float aktiv;
varying vec3 vF; varying vec3 vN; varying float vS; varying float vO; varying float vA; varying float vH; varying vec3 vP;
void main(){
  vP = position;
  vec4 d = texelFetch(daten, ivec2(int(land + .5), 0), 0);
  vF = d.rgb; vS = seite; vO = oben; vA = abs(land - aktiv) < .5 ? 1. : 0.;
  vec3 p = position * mix(${MEER}, 1. + d.a * relief, oben);
  vN = normal; vH = dot(position, cameraPosition);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;
const FRAG = `
uniform vec3 licht; uniform sampler2D flagge; uniform vec4 rahmen; uniform float zart; varying vec3 vP; varying vec3 vF; varying vec3 vN; varying float vS; varying float vO; varying float vA; varying float vH;
void main(){
  if (vH < .985) discard;   // hinter dem Horizont
  float l = .62 + .46 * max(dot(normalize(vN), licht), 0.);
  vec3 f = vF;
  if (vA > .5 && zart > 0.) {   // Flagge des geöffneten Landes: rahmen = West, Süd, Breite, Höhe im Bogenmaß
    vec3 p = normalize(vP);
    vec2 u = vec2(mod(atan(p.x, p.z) - rahmen.x + 12.566371, 6.2831853) / rahmen.z, (asin(clamp(p.y, -1., 1.)) - rahmen.y) / rahmen.w);
    if (u.x <= 1. && u.y >= 0. && u.y <= 1.) { vec4 b = texture2D(flagge, u); f = mix(f, b.rgb, b.a * zart); }
  }
  vec3 c = f * l;
  if (vS > .5) c = vF * vec3(.60,.50,.47) * (.55 + .45 * vO) * (.7 + .4 * max(dot(normalize(vN), licht), 0.));
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;
const LFRAG = `varying float vA; varying float vH; void main(){ if (vH < .985) discard; gl_FragColor = vA > .5 ? vec4(1.,1.,1.,1.) : vec4(.05,.22,.27,.55);
  #include <colorspace_fragment>
}`;

function netz(feats) {
  const pos = [], nor = [], land = [], oben = [], seite = [], idx = [], lp = [], ll = [];
  const v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  const punkt = (p, n, i, o, s) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); land.push(i); oben.push(o); seite.push(s); return land.length - 1; };
  const entrollt = ring => {
    const r = []; let vor = null, ver = 0;
    for (const q of ring) { if (vor !== null) { if (q[0] - vor > 180) ver -= 360; else if (q[0] - vor < -180) ver += 360; } vor = q[0]; r.push(new T.Vector2(q[0] + ver, q[1])); }
    r.pop(); return r;
  };
  feats.forEach((f, i) => {
    const teile = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const teil of teile) {
      const ringe = teil.map(entrollt).filter(r => r.length > 2);
      if (!ringe.length) continue;
      const m = ringe[0].reduce((s, q) => s + q.x, 0) / ringe[0].length;
      ringe.slice(1).forEach(r => { const d = Math.round((m - r[0].x) / 360) * 360; r.forEach(q => { q.x += d; }); });
      // Deckfläche, große Dreiecke werden geteilt, damit sie der Kugel folgen
      const dreiecke = T.ShapeUtils.triangulateShape(ringe[0], ringe.slice(1));
      // (geteilt wird in Grad, nicht über den Großkreis, sonst wandern Flächen über den Pol)
      const grd = ringe.flat().map(q => [q.x, q.y]);
      const nr = grd.map(q => { const p = ri(q[0], q[1]); return punkt(p, p, i, 1, 0); });
      const mitte = new Map(), lang = (x, y) => Math.hypot(grd[x][0] - grd[y][0], grd[x][1] - grd[y][1]);
      const halb = (x, y) => {
        const k = x < y ? x + '_' + y : y + '_' + x;
        if (!mitte.has(k)) {
          const q = [(grd[x][0] + grd[y][0]) / 2, (grd[x][1] + grd[y][1]) / 2], p = ri(q[0], q[1]);
          grd.push(q); nr.push(punkt(p, p, i, 1, 0)); mitte.set(k, grd.length - 1);
        }
        return mitte.get(k);
      };
      const stapel = dreiecke.slice();
      while (stapel.length) {
        const [x, y, z] = stapel.pop(), e = [lang(x, y), lang(y, z), lang(z, x)], g = Math.max(...e);
        if (g <= 3) { idx.push(nr[x], nr[y], nr[z]); continue; }
        if (g === e[0]) { const h = halb(x, y); stapel.push([x, h, z], [h, y, z]); }
        else if (g === e[1]) { const h = halb(y, z); stapel.push([x, y, h], [x, h, z]); }
        else { const h = halb(z, x); stapel.push([x, y, h], [h, y, z]); }
      }
      // Wände und Grenzlinien
      for (const r of ringe) for (let j = 0; j < r.length; j++) {
        const q = r[j], w = r[(j + 1) % r.length];
        const n = Math.max(1, Math.ceil(Math.hypot((q.x - w.x) * Math.cos(q.y * R), q.y - w.y) / 3));
        for (let s = 0; s < n; s++) {
          a.copy(ri(q.x + (w.x - q.x) * s / n, q.y + (w.y - q.y) * s / n));
          b.copy(ri(q.x + (w.x - q.x) * (s + 1) / n, q.y + (w.y - q.y) * (s + 1) / n));
          v.copy(b).sub(a).cross(a).normalize();
          const A = punkt(a, v, i, 0, 1), B = punkt(b, v, i, 0, 1), C = punkt(b, v, i, 1, 1), D = punkt(a, v, i, 1, 1);
          idx.push(A, B, C, A, C, D);
          lp.push(a.x, a.y, a.z, b.x, b.y, b.z); ll.push(i, i);
        }
      }
    }
  });
  const g = new T.BufferGeometry(), F = (x, n) => new T.BufferAttribute(new Float32Array(x), n);
  g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('land', F(land, 1));
  g.setAttribute('oben', F(oben, 1)); g.setAttribute('seite', F(seite, 1)); g.setIndex(new T.BufferAttribute(new Uint32Array(idx), 1));
  const l = new T.BufferGeometry(), eins = new Float32Array(ll.length).fill(1);
  l.setAttribute('position', F(lp, 3)); l.setAttribute('normal', F(lp, 3)); l.setAttribute('land', F(ll, 1));
  l.setAttribute('oben', new T.BufferAttribute(eins, 1)); l.setAttribute('seite', new T.BufferAttribute(new Float32Array(ll.length), 1));
  return [g, l];
}

/* o: {canvas, feats, klein, sichtbar(), ruhig, tippen(lng,lat,x,y,maus), zeigen(x,y,lng,lat)|null, nachBild()} */
export function bauen(o) {
  const {canvas, feats} = o;
  const r = new T.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setClearColor('#061b22');
  const szene = new T.Scene(), kam = new T.PerspectiveCamera(FOV, 1, .01, 20);
  const breite = feats.length + 1, werte = new Float32Array(breite * 4), ziel = new Float32Array(breite * 4);
  const tex = new T.DataTexture(werte, breite, 1, T.RGBAFormat, T.FloatType);
  const licht = new T.Vector3(0, 0, 1);
  const uni = {daten: {value: tex}, relief: {value: 1}, aktiv: {value: -1}, licht: {value: licht}, flagge: {value: null}, rahmen: {value: new T.Vector4(0, 0, 1, 1)}, zart: {value: 0}};
  const [fl, li] = netz(feats);
  const m1 = new T.Mesh(fl, new T.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: uni, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2}));
  const m2 = new T.LineSegments(li, new T.ShaderMaterial({vertexShader: VERT, fragmentShader: LFRAG, uniforms: uni, transparent: true, depthWrite: false}));
  const wasser = new T.Mesh(new T.SphereGeometry(MEER, 160, 96), new T.ShaderMaterial({
    uniforms: {licht: uni.licht, auge: {value: kam.position}},
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 licht; uniform vec3 auge; varying vec3 vP;
      void main(){ vec3 n = normalize(vP), s = normalize(auge - vP);
        float d = max(dot(n, licht), 0.), rand = pow(1. - max(dot(n, s), 0.), 3.);
        float glanz = pow(max(dot(reflect(-licht, n), s), 0.), 26.);
        vec3 c = mix(vec3(.010,.065,.095), vec3(.022,.175,.225), d) + glanz * vec3(.10,.17,.18) + rand * vec3(.05,.26,.32);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`}));
  const luft = new T.Mesh(new T.SphereGeometry(1.16, 96, 64), new T.ShaderMaterial({
    side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {auge: {value: kam.position}},
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    // Abstand des Sehstrahls zur Kugel bestimmt das Leuchten
    fragmentShader: `uniform vec3 auge; varying vec3 vP; void main(){ vec3 s = normalize(vP - auge);
      float h = length(cross(auge, s)); float t = clamp(1. - (h - 1.) / .15, 0., 1.);
      gl_FragColor = vec4(vec3(.25,.75,.85) * pow(t, 3.2) * .75, 1.); }`}));
  const sp = [], sg = new T.BufferGeometry();
  for (let i = 0; i < 900; i++) { const z = Math.random() * 2 - 1, w = Math.random() * 6.283, q = Math.sqrt(1 - z * z); sp.push(q * Math.cos(w) * 9, z * 9, q * Math.sin(w) * 9); }
  sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const sterne = new T.Points(sg, new T.PointsMaterial({color: '#bfe3ea', size: 1.6, sizeAttenuation: false, transparent: true, opacity: .55, depthWrite: false}));
  szene.add(sterne, luft, wasser, m1, m2);

  const s = {lng: 15, lat: 30, h: 2};       // Blickpunkt und Abstand der Kamera zur Oberfläche
  let B = 1, H = 1, dirty = true, an = true, flug = null, misch = null, dreht = !o.ruhig, schwung = null, zuHause = true, zeit = 0;
  const daheim = () => { const v = o.sichtbar(); return 1 / Math.sin(Math.atan(Math.min(v.w, v.h) * .475 * TAN / (H / 2))) - 1; };
  const maxH = () => daheim() * 1.25;

  let vx = 0, vy = 0;
  function kamera() {
    s.lat = klemm(s.lat, -84, 84); s.lng = ((s.lng + 540) % 360 + 360) % 360 - 180;
    const p = ri(s.lng, s.lat), n = ri(s.lng, s.lat + 90), t = 38 * R * weich((1.1 - s.h) / .8);
    kam.position.copy(p).multiplyScalar(1 + s.h * Math.cos(t)).addScaledVector(n, -s.h * Math.sin(t));
    kam.up.copy(n); kam.lookAt(p);
    kam.near = Math.max(.004, s.h * .25); kam.far = s.h + 14; kam.aspect = B / H;
    kam.setViewOffset(B, H, B / 2 - vx, H / 2 - vy, B, H);
    kam.updateMatrixWorld();
    const ost = ri(s.lng + 90, 0);
    licht.copy(p).addScaledVector(ost, -.55).addScaledVector(n, .6).normalize();
    uni.relief.value = klemm(s.h / 1.6, .05, 1);
    m2.scale.setScalar(1 + .0012 * uni.relief.value);   // Linien knapp über der Fläche
  }
  const q = new T.Vector3();
  function ort(lng, lat, i) {               // Bildschirmposition, v = auf der Vorderseite
    q.copy(ri(lng, lat)); const v = q.dot(kam.position) > 1.0;
    q.multiplyScalar(1 + (i === undefined || i < 0 ? .004 : werte[i * 4 + 3]) * uni.relief.value).project(kam);
    return {x: (q.x + 1) / 2 * B, y: (1 - q.y) / 2 * H, v};
  }
  function treffer(x, y) {                  // Bildschirm -> Längen-/Breitengrad
    const d = new T.Vector3(x / B * 2 - 1, 1 - y / H * 2, .5).unproject(kam).sub(kam.position).normalize();
    const b = kam.position.dot(d), c = kam.position.lengthSq() - 1.0, w = b * b - c;
    if (w < 0) return null;
    const p = kam.position.clone().addScaledVector(d, -b - Math.sqrt(w)).normalize();
    return [Math.atan2(p.x, p.z) / R, Math.asin(klemm(p.y, -1, 1)) / R];
  }
  function groesse() {
    const k = canvas.getBoundingClientRect();
    if (!k.width || !k.height) return;
    if (k.width !== B || k.height !== H) { B = k.width; H = k.height; r.setSize(B, H, false); }
    const v = o.sichtbar(); vx = v.x + v.w / 2; vy = v.y + v.h / 2;
    if (zuHause && !flug) s.h = daheim();
    dirty = true;
  }
  function fliege(z, ms = 1100) {
    if (o.ruhig) ms = 0;
    const v = o.sichtbar(z.hoehe), st = {lng: s.lng, lat: s.lat, h: s.h, vx, vy};
    let dl = ((z.lng - s.lng + 540) % 360 + 360) % 360 - 180;
    const weg = ri(st.lng, st.lat).angleTo(ri(z.lng, z.lat)), bogen = Math.min(weg * .55, .9);
    const e = {vx: v.x + v.w / 2, vy: v.y + v.h / 2};
    schwung = null;
    flug = {t0: performance.now(), ms, tu: t => {
      const k = weich(t);
      s.lng = st.lng + dl * k; s.lat = st.lat + (z.lat - st.lat) * k;
      s.h = Math.exp(Math.log(st.h) + (Math.log(z.h) - Math.log(st.h)) * k) + bogen * Math.sin(Math.PI * k) * (z.h < 1 || st.h < 1 ? 1 : 0);
      vx = st.vx + (e.vx - st.vx) * k; vy = st.vy + (e.vy - st.vy) * k;
    }};
  }
  function land(punkte, hoehe) {            // auf eine Punktwolke [lng,lat] fliegen
    const l0 = punkte[0][0], l = punkte.map(p => l0 + ((p[0] - l0 + 540) % 360 + 360) % 360 - 180), b = punkte.map(p => p[1]);
    const x0 = Math.min(...l), x1 = Math.max(...l), y0 = Math.min(...b), y1 = Math.max(...b), lat = (y0 + y1) / 2, v = o.sichtbar(hoehe);
    const h = Math.max((x1 - x0) * R * Math.cos(lat * R) / (v.w * .78), (y1 - y0) * R / (v.h * .72)) * (H / 2) / TAN;
    zuHause = false; dreht = false;
    fliege({lng: (x0 + x1) / 2, lat, h: klemm(h, .07, daheim()), hoehe});
  }
  function malen(f, aktiv) {                // f(i) -> [farbe, höhe]
    const c = new T.Color();
    feats.forEach((_, i) => { const [a, h] = f(i); c.set(a); ziel.set([c.r, c.g, c.b, h], i * 4); });
    uni.aktiv.value = aktiv;
    if (!misch && !zeit) werte.set(ziel), tex.needsUpdate = true;
    else misch = {t0: performance.now(), von: werte.slice()};
    dirty = true;
  }
  // Flagge zart in die Fläche des aktiven Landes legen; g = d3.geoBounds. Sie füllt das Land und behält ihr Seitenverhältnis.
  let zartZiel = 0;
  function flagge(bild, g, staerke) {
    if (uni.flagge.value) { uni.flagge.value.dispose(); uni.flagge.value = null; }
    uni.zart.value = 0; zartZiel = 0; dirty = true;
    if (!bild) return;
    const x = new T.CanvasTexture(bild); x.colorSpace = T.SRGBColorSpace; x.generateMipmaps = false; x.minFilter = T.LinearFilter; uni.flagge.value = x;
    let [[w, sued], [ost, n]] = g, b = ost - w; if (b <= 0) b += 360;
    let h = n - sued; const eng = Math.max(.2, Math.cos((n + sued) / 2 * R)), soll = bild.width / bild.height, ist = b * eng / h;
    if (ist > soll) { const neu = b * eng / soll; sued -= (neu - h) / 2; h = neu; } else { const neu = h * soll / eng; w -= (neu - b) / 2; b = neu; }
    uni.rahmen.value.set(w * R, sued * R, b * R, h * R); zartZiel = staerke;
    if (o.ruhig) uni.zart.value = staerke;
  }
  function bild(t) {
    if (!an) return;
    requestAnimationFrame(bild);
    const dt = Math.min(50, t - zeit || 16); zeit = t;
    if (flug) { const k = flug.ms ? (performance.now() - flug.t0) / flug.ms : 1; flug.tu(Math.min(1, k)); if (k >= 1) flug = null; dirty = true; }
    if (misch) {
      const k = (performance.now() - misch.t0) / 650, w = weich(k), h = k < 1 ? w + Math.sin(Math.PI * Math.min(1, k)) * .25 : 1;
      for (let i = 0; i < werte.length; i++) werte[i] = misch.von[i] + (ziel[i] - misch.von[i]) * (i % 4 === 3 ? h : Math.min(1, w));
      if (k >= 1) { werte.set(ziel); misch = null; }
      tex.needsUpdate = true; dirty = true;
    }
    if (uni.zart.value < zartZiel) { uni.zart.value = Math.min(zartZiel, uni.zart.value + zartZiel * dt / 700); dirty = true; }
    if (dreht && zuHause && !flug) { s.lng += dt * .004; dirty = true; }
    if (schwung) { s.lng += schwung.x * dt; s.lat += schwung.y * dt; const a = Math.pow(.994, dt); schwung.x *= a; schwung.y *= a; if (Math.hypot(schwung.x, schwung.y) < .0008 * s.h) schwung = null; dirty = true; }
    if (!dirty) return;
    dirty = false; kamera(); r.render(szene, kam); o.nachBild();
  }

  // ---------- Finger und Maus ----------
  const f = new Map(); let start = null, weit = 0, grenze = 7, spur = [], abstand = 0;
  const grad = () => Math.min(s.h, 2.2) * 2 * TAN / H / R;
  const xy = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const zoomen = k => { s.h = klemm(s.h * k, .03, maxH()); zuHause = false; dirty = true; };
  canvas.addEventListener('pointerdown', e => {
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    f.set(e.pointerId, xy(e)); dreht = false; schwung = null; flug = null;
    grenze = e.pointerType === 'mouse' ? 7 : 16;   // Finger wackeln
    if (f.size === 1) { start = xy(e); weit = 0; spur = []; } else { weit = 99; const [a, b] = [...f.values()]; abstand = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  canvas.addEventListener('pointermove', e => {
    const p = xy(e);
    if (!f.has(e.pointerId)) { if (e.pointerType === 'mouse') { const t = treffer(...p); o.zeigen(p[0], p[1], t); } return; }
    const a = f.get(e.pointerId), dx = p[0] - a[0], dy = p[1] - a[1]; f.set(e.pointerId, p);
    if (start) weit = Math.max(weit, Math.hypot(p[0] - start[0], p[1] - start[1]));
    if (weit < grenze) return;
    const g = grad() / f.size, x = -dx * g / Math.max(.25, Math.cos(s.lat * R)), y = dy * g;
    s.lng += x; s.lat += y; dirty = true; o.zeigen(0, 0, null);
    spur.push([performance.now(), x, y]); if (spur.length > 6) spur.shift();
    if (f.size === 2) { const [u, v] = [...f.values()], n = Math.hypot(u[0] - v[0], u[1] - v[1]); if (abstand && n) zoomen(abstand / n); abstand = n; }
  });
  const los = e => {
    if (!f.delete(e.pointerId)) return;
    if (f.size) { abstand = 0; spur = []; return; }
    if (e.type === 'pointerup' && weit < grenze) { const p = start; o.tippen(p[0], p[1], treffer(...p), e.pointerType === 'mouse'); return; }
    const jetzt = performance.now(), l = spur.filter(q => jetzt - q[0] < 90);
    if (l.length > 1 && !o.ruhig) { const d = Math.max(16, jetzt - l[0][0]); schwung = {x: l.reduce((a, q) => a + q[1], 0) / d, y: l.reduce((a, q) => a + q[2], 0) / d}; }
  };
  canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los);
  canvas.addEventListener('pointerleave', () => o.zeigen(0, 0, null));
  canvas.addEventListener('wheel', e => { e.preventDefault(); dreht = false; flug = null; zoomen(Math.exp(klemm(e.deltaY, -80, 80) * (e.ctrlKey ? .01 : .0025))); }, {passive: false});
  new ResizeObserver(groesse).observe(canvas);
  groesse(); requestAnimationFrame(bild);

  return {
    malen, flagge, land, ort, treffer, groesse, stand: s,
    naeher(lng, lat) { fliege({lng, lat, h: Math.max(.03, s.h / 2.5)}, 450); },
    heim() { zuHause = true; fliege({lng: s.lng, lat: klemm(s.lat, -35, 45), h: daheim()}, 900); },
    schalten(x) { if (x === an) return; an = x; if (x) { groesse(); requestAnimationFrame(bild); } },
    ruht: () => !flug && !misch && !schwung && !dirty,
    info: () => r.info.render
  };
}
