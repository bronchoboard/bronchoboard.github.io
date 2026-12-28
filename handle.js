/* The control section of a flexible bronchoscope, held upright and seen from the operator's side, and the insertion tube beside it.
   Generic design. Units: about 1 cm. y is up; the thumb lever is at the back (left), the suction valve in front (right). */
const HND = (() => {
  const T = THREE; let R, S, C, G, env, key = '', tk = '';
  const col = c => new T.Color(c).convertSRGBToLinear(), std = (c, r = .5, m = 0, o = {}) => new T.MeshStandardMaterial({ color: col(c), roughness: r, metalness: m, envMap: env, envMapIntensity: 1, ...o });
  const lathe = (p, mat, sz = .82, seg = 48) => { const g = new T.LatheGeometry(p.map(q => new T.Vector2(q[1], q[0])), seg), m = new T.Mesh(g, mat); m.scale.z = sz; return m; };   /* points: [height, radius] */
  const soft = pts => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[1], p[0], 0)), false, 'catmullrom', .5); return c.getPoints(pts.length * 7).map(v => [v.y, Math.max(0, v.x)]); };
  const cyl = (r0, r1, h, mat, b = .05, seg = 36) => lathe([[0, 0], [0, r0 - b], [b, r0], [h - b, r1], [h, r1 - b], [h, 0]], mat, 1, seg);
  function init(cv) {
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R.setPixelRatio(1); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95;
    { const s = new T.Scene(), pan = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * 1.03), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.background = new T.Color(.045, .05, .055); pan(3, 12, -8, 3, 5, 7); pan(8, 3, 2, 10, 4, 4); pan(3, 9, 10, 0, 3, 2.4); pan(20, 12, 0, -10, 0, .1); const g = new T.PMREMGenerator(R); env = g.fromScene(s, .025).texture; g.dispose(); }
    S = new T.Scene(); const L = new T.DirectionalLight(0xffffff, 1.3); L.position.set(-5, 6, 8); S.add(L); const L2 = new T.DirectionalLight(0xbfe6ff, .35); L2.position.set(7, 0, 4); S.add(L2);
    const blk = std(0x1c2023, .46), rub = std(0x2b3034, .78), dark = std(0x111416, .4), grey = std(0x8d969b, .42), steel = std(0xcdd2d5, .22, 1), ora = std(0xd9743a, .4), blu = std(0x3a7fbf, .4), wht = std(0xe6e7e2, .4);
    const B = new T.Group(), add = (m, x = 0, y = 0, z = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.z = rz; B.add(m); return m; };
    /* grip and head */
    add(lathe(soft([[-4.7, .78], [-4.2, 1.02], [-3, 1.1], [-1.6, 1.02], [-.4, 1.08], [.5, 1.26], [1.3, 1.46], [2.6, 1.55], [3.8, 1.5], [4.6, 1.3], [5, .9]]).concat([[5.05, 0]]), blk, .86));
    for (let i = 0; i < 9; i++) add(new T.Mesh(new T.TorusGeometry(1.045 + .02 * Math.sin(i), .035, 8, 48), rub), 0, -3.4 + i * .3).rotation.x = Math.PI / 2;
    B.children.slice(-9).forEach(m => { m.scale.y = .88; });
    add(lathe([[0, 0], [0, 1.5], [.05, 1.55], [.13, 1.55], [.18, 1.5], [.18, 0]], grey, .86), 0, 1.35);
    /* picture buttons on the head */
    for (const [x, y] of [[.78, 4.12], [.86, 3.5]]) { const b = add(cyl(.2, .18, .14, rub, .04), x, y, 1.06); b.rotation.x = Math.PI / 2 - .12; }
    /* light and video cable */
    { const c = new T.CatmullRomCurve3([[.1, 4.7, 0], [.25, 5.6, -.1], [1.3, 6.8, -.4], [3.6, 7.6, -1]].map(p => new T.Vector3(...p))); B.add(new T.Mesh(new T.TubeGeometry(c, 30, .42, 18), rub)); add(cyl(.62, .5, .7, dark, .08), .1, 4.75, 0, -.12); }
    /* suction valve: the cap goes in when it is pressed. Hose leaves upwards */
    { const v = new T.Group(); v.add(cyl(.56, .56, .5, steel, .05)); const cap = cyl(.5, .46, .42, ora, .09); cap.position.y = .5; v.add(cap); G = { cap }; v.position.set(1.32, 2.75, .25); v.rotation.z = -Math.PI / 2 + .08; B.add(v); const c = new T.CatmullRomCurve3([[1.35, 3.35, .1], [2.1, 3.9, .1], [2.35, 4.9, 0], [2.3, 7, -.2]].map(p => new T.Vector3(...p))); B.add(new T.Mesh(new T.TubeGeometry(c, 30, .27, 16), std(0xbfd0d6, .2, 0, { transparent: true, opacity: .55 }))); add(cyl(.34, .3, .5, steel, .04), 1.25, 3.25, .1, -.75); }
    /* working channel port */
    { const p = new T.Group(); p.add(cyl(.46, .42, .95, blk, .06)); const c = cyl(.4, .36, .34, wht, .07); c.position.y = .93; p.add(c); const h = cyl(.12, .12, .05, dark, .01); h.position.y = 1.25; p.add(h); p.position.set(.72, -3.35, .15); p.rotation.z = -.95; B.add(p); }
    /* strain relief and the start of the insertion tube */
    { const p = []; for (let i = 0; i < 9; i++) { const y = -5.1 - i * .2, r = .62 - i * .036; p.push([y, r], [y - .09, r], [y - .11, r - .07], [y - .18, r - .07]); } add(lathe([[-4.6, 0], [-4.6, .8], [-5, .66], ...p, [-7, .3], [-9, .3]].reverse(), rub, 1, 32)); }
    /* thumb lever, turning on a disc at the side of the head */
    { add(cyl(.74, .7, .16, grey, .05), -.35, 2.35, 1.2).rotation.x = Math.PI / 2; const l = G.lev = new T.Group(), arm = new T.CatmullRomCurve3([[0, 0, 0], [-.75, .12, .06], [-1.5, .1, -.1], [-2.15, -.12, -.35]].map(p => new T.Vector3(...p))); const a = new T.Mesh(new T.TubeGeometry(arm, 24, .2, 14), steel); a.scale.z = .75; l.add(a); const hub = cyl(.42, .38, .2, steel, .05); hub.rotation.x = Math.PI / 2; hub.position.z = -.06; l.add(hub); const pad = new T.Mesh(new T.SphereGeometry(.62, 32, 20), rub); pad.scale.set(.95, .36, 1.05); pad.position.set(-2.4, -.05, -.42); pad.rotation.z = .1; l.add(pad); for (let i = -2; i < 3; i++) { const r = new T.Mesh(new T.CylinderGeometry(.03, .03, .9 - Math.abs(i) * .12, 8), blk); r.rotation.x = Math.PI / 2; r.position.set(-2.4 + i * .19, .165 - i * i * .012, -.42); l.add(r); } l.position.set(-.35, 2.35, 1.42); B.add(l); }
    S.add(B); G.B = B; C = new T.PerspectiveCamera(15, 1, 1, 200);
  }
  /* q: lev -1..1 (down is +), turn -1..1 how far the wrist is turned now, suck 0..1 */
  function draw(cv, q) { const r = cv.getBoundingClientRect(); if (!r.width) return; if (!R) init(cv); const pr = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * pr), h = Math.round(r.height * pr), k = [w, h, q.lev.toFixed(2), q.turn.toFixed(2), q.suck.toFixed(1)].join(); if (k === key) return; key = k; if (cv.width !== w || cv.height !== h) R.setSize(w, h, false); G.lev.rotation.z = q.lev * .72; G.cap.position.y = .5 - q.suck * .2; G.B.rotation.y = q.turn * .75; C.aspect = w / h; const H = 9.6, d = H / 2 / Math.tan(C.fov * Math.PI / 360), W = H * C.aspect; C.position.set(W * .5 - 3.95, .75, d); C.lookAt(W * .5 - 3.95, .35, 0); C.updateProjectionMatrix(); R.render(S, C); }
  /* insertion tube going up into the nose, with marks every centimetre. cm = depth */
  function tube(cv, cm, grip) { const r = cv.getBoundingClientRect(); if (!r.width) return; const pr = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * pr), h = Math.round(r.height * pr), k = [w, h, cm.toFixed(2)].join(); if (k === tk) return; tk = k; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const x = cv.getContext('2d'); x.setTransform(pr, 0, 0, pr, 0, 0); const W = r.width, Hh = r.height, c = W / 2, a = 11; x.clearRect(0, 0, W, Hh);
    let g = x.createLinearGradient(c - a, 0, c + a, 0); for (const [p, q] of [[0, '#050606'], [.18, '#1d2224'], [.3, '#6d777b'], [.38, '#2a3033'], [.75, '#15191a'], [.92, '#2b3235'], [1, '#060707']]) g.addColorStop(p, q); x.fillStyle = g; x.fillRect(c - a, 0, a * 2, Hh);
    const u = 26; x.textAlign = 'center'; for (let n = Math.floor(cm - 1); n < cm + Hh / u + 1; n++) { if (n < 0) continue; const y = (n - cm) * u + 26, big = n % 5 === 0; x.strokeStyle = big ? '#f1f2ee' : '#aab2af'; x.lineWidth = big ? 2.2 : 1.2; x.beginPath(); x.ellipse(c, y, a - .8, 2.6, 0, .12, Math.PI - .12); x.stroke(); if (big) { x.font = '600 13px "IBM Plex Sans",sans-serif'; x.fillStyle = '#e9ece6'; x.textAlign = 'left'; x.fillText(n, c + a + 6, y + 5); } } }
  return { draw, tube, get ready() { return !!R; } };
})();
