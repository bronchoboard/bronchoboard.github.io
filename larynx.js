/* The living larynx. Cords open on inspiration to about 10 mm and narrow on expiration to about 5.7 mm (Brancatisano 1983). Touching them without lidocaine causes cough and spasm.
   s = height above z 230, u = left of the midline, v = behind the axis. The modelled glottis is the open position, widest (10 mm) at the vocal processes; open = fraction of it. */
const Larynx = {
  X: 71.7, open: 1, ol: 1, or: 1, fc: 0, ph: .5, per: 3.2, gag: 0, numb: 0, wait: 0, dose: 0, cough: 0, spasm: 0, last: -99, clock: 0, palsy: false, insp: true, contacts: 0, still: false, puff: 0, PER: .82, burst: 0, inh: 0, low: 0, lowW: 0, urge: 0, fits: 0,
  /* hits on the cords: n of them, and for each side how bruised it is and where. Up to three only redden; from the fourth the cord bleeds under its surface and swells */
  nc: 0, bl: 0, bR: 0, tl: 0, tr: 0, vl: 0, vr: 0, BR: [0, .13, .23, .32, .62, .78, .90, 1],
  reset() { Object.assign(this, { numb: 0, wait: 0, dose: 0, cough: 0, spasm: 0, fc: 0, contacts: 0, last: -99, burst: 0, inh: 0, low: 0, lowW: 0, urge: 0, fits: 0, nc: 0, bl: 0, bR: 0, tl: 0, tr: 0, vl: 0, vr: 0 }); },
  bump(p) { const s = p.z - 230; if (s < 13.5 || s > 27) return false; this.nc++; const L = p.x > this.X, v = Math.max(-7, Math.min(4, p.y - (126 - .25 * s))), k = L ? 'tl' : 'tr', V = L ? 'vl' : 'vr'; this[V] = this[k] > .1 ? this[V] * .6 + v * .4 : v; this[k] = Math.max(this[k], this.BR[Math.min(7, this.nc)]); return this.nc > 3; },
  get bruised() { return this.nc > 3; },
  ss(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
  update(dt, tipZ) {
    this.clock += dt; { const k = Math.min(1, dt * .9); this.bl += (this.tl - this.bl) * k; this.bR += (this.tr - this.bR) * k; } if (this.still) dt = 0; this.ph += dt / this.per; if (this.ph >= 1) { this.ph -= 1; this.per = 2.7 + Math.random() * .8 + (this.cough > 0 ? -.4 : 0); }
    const p = this.ph, ss = this.ss; this.insp = p < .42; let o = p < .45 ? .57 + .45 * ss(0, .085, p) : .57 + .45 * (1 - ss(.45, .56, p)) + .05 * ss(.72, .95, p); o += .012 * Math.sin(this.clock * 9.3) + .010 * Math.sin(this.clock * 15.1);
    /* an awake larynx that is not numb gives quick guarding movements when the scope is close */
    if (this.gag > 0) { this.gag -= dt; if (this.gag > 0) o = Math.min(o, .28); } else if (this.numb < .6 && !this.still && tipZ < 264 && tipZ > 249 && Math.random() < dt * 1.1) this.gag = .3; let fc = 0; this.puff = 0;
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.numb = Math.min(1, this.numb + .75); this.onset = true; } }
    if (this.lowW > 0) { this.lowW -= dt; if (this.lowW <= 0) { this.low = Math.min(1, this.low + .75); this.lowOn = true; } }
    /* a bout: breath in, glottis shut for a moment, then the burst */
    if (this.cough > 0) { this.cough -= dt; const c = this.cough <= 0 ? .99 : (1 - this.cough % this.PER / this.PER) % 1; o = c < .28 ? 1 : c < .48 ? .03 : .9; fc = c > .28 && c < .5 ? .7 : 0; this.inh = c < .28 ? Math.sin(c / .28 * 3.1416) : 0; const b = c < .46 ? 0 : c < .52 ? (c - .46) / .06 : c < .70 ? 1 - .12 * Math.sin((c - .52) / .18 * 9.4) ** 2 : Math.max(0, 1 - (c - .70) / .28); this.hit = b > .5 && this.burst <= .5; this.burst = b; this.puff = b > .5 ? 1 : 0; } else { this.burst = Math.max(0, this.burst - dt * 5); this.inh = 0; this.hit = false; }
    if (this.spasm > 0) { this.spasm -= dt; o = .03 + .03 * Math.sin(this.clock * 31); fc = .85; if (this.spasm <= 0) { this.ph = 0; this.per = 3; } }
    const k = Math.min(1, dt * (this.cough > 0 || this.spasm > 0 ? 38 : 26)) || (this.still ? 1 : 0); this.open += (o - this.open) * k; this.fc += (fc - this.fc) * k;
    this.ol = this.palsy ? .5 : this.open; this.or = this.palsy ? Math.min(1.1, this.open * 1.05) : this.open; { const a = this.ss(.34, 1, this.bl) * .14, b = this.ss(.34, 1, this.bR) * .14; this.ol = Math.max(this.ol - a, Math.min(this.ol, .1)); this.or = Math.max(this.or - b, Math.min(this.or, .1)); } if (tipZ < 246.5) { this.ol = Math.max(this.ol, .55); this.or = Math.max(this.or, .55); }
  },
  /* the airway below the cords coughs too, most at the carinae. urge builds with movement and contact; lidocaine through the scope lowers it */
  fit(n) { this.cough = Math.max(this.cough, (n + 1) * this.PER - .01); this.urge = 0; this.fits++; },
  sprayLow() { this.dose++; const first = this.low < .5 && this.lowW <= 0; this.lowW = 5; if (first) this.fit(1); },
  /* a touch: returns what the patient does */
  touch(force) { this.contacts++; const soon = this.clock - this.last < 7; this.last = this.clock; if (this.numb > .6) { if (force > .55) { this.cough = Math.max(this.cough, .65); return 'cough'; } return 'mild'; } if (soon || force > .7) { this.spasm = 3.2 + Math.random(); this.cough = 0; return 'spasm'; } this.cough = Math.max(this.cough, 1.97); return 'cough'; },
  spray() { this.dose++; const first = this.numb < .5 && this.wait <= 0; this.wait = 7; if (first) this.cough = Math.max(this.cough, 1.31); },
  hw(v, o) { return (v < 3 ? Math.max(0, v + 12) / 3 : 5 - 1.5 * this.ss(3, 8.8, v)) * o; },
  d(x, y, z) { const s = z - 230, u = x - this.X, a = Math.abs(u), v = y - (126 - .25 * s), o = u > 0 ? this.ol : this.or; let r = 99;
    if (s > 13 && s < 25 && v > -12.5 && v < 9) { const h = this.hw(v, o), e = Math.max(0, Math.abs(s - 19.1) - 1.9), l = a - h; r = e > 0 ? (l < 0 ? Math.hypot(e, l) : e) : -l * .95; }
    if (this.fc > .02 && s > 20 && s < 32) { const h = Math.max(1.4, Math.min(6.6, 5.6 + v * .3)) * (1 - this.fc * .72), e = Math.max(0, Math.abs(s - 25.8) - 1.2), l = a - h; r = Math.min(r, e > 0 ? (l < 0 ? Math.hypot(e, l) : e) : -l); }
    return r; }
};
{ const base = Airway.d; Airway.d = (x, y, z) => z > 243 && z < 262 ? Math.min(base(x, y, z), Larynx.d(x, y, z)) : base(x, y, z); }

/* Secretions: soft pools on the wall. kind 0 clear saliva, 1 white mucoid, 2 purulent, 3 brown */
const Mucus = {
  l: [], max: 44,
  add(p, r, a, kind = 0, bub = .5) { if (this.l.length < this.max) this.l.push({ p: new THREE.Vector3(...p), r, a, a0: a, kind, bub }); },
  lv: 1,
  normal(lv = this.lv) { this.l = []; const S = (id, i, d, r, a, k, b) => { this.add(Lesion.site(id, i, d).w, r, a, k, b); Object.assign(this.l[this.l.length - 1], { id, i, d }); }, k = lv > 1 ? 2 : 1, a = lv > 1 ? 1.25 : 1.12, r = lv > 1 ? 1.32 : 1.14;
    this.add([71.7, 131, 243], 2.2, .4, 0, 1); this.add([57.2, 122.5, 261.5], lv ? 4.4 : 3.6, lv ? .95 : .75, lv > 1 ? 2 : 0, 1); this.add([86.2, 122.5, 261.5], lv ? 4 : 3.2, lv ? .85 : .6, lv > 1 ? 2 : 0, 1);
    S('0', 34, 'post', 3.4, .55, 1, .8); S('0', 47, 'post', 2.6, .5, 1, 1); S('0', 70, 'post', 3, .45, 0, 1); S('000', 13, 'post', 2.2, .55, 1, .8); S('01', 46, 'post', 2, .5, 1, .8);
    if (lv) for (const [id, i, d, R, A, b] of [['0', 14, 'post', 3, .6, 1], ['0', 22, 'left', 2.6, .6, .7], ['0', 28, 'post', 4, .8, .9], ['0', 41, 'right', 2.7, .65, .6], ['0', 56, 'post', 4.3, .9, 1], ['0', 63, 'left', 2.6, .7, .8], ['0', 77, 'post', 3.4, .8, 1], ['00', 9, 'post', 3, .85, 1], ['00', 20, 'post', 2.8, .8, .7], ['000', 5, 'post', 2.6, .8, 1], ['000', 19, 'post', 2.6, .9, .8], ['0000', 5, 'post', 2.2, .8, .7], ['0001', 3, 'post', 1.8, .8, .5], ['0002', 6, 'post', 1.8, .7, .6], ['001', 5, 'post', 2, .75, .8], ['01', 9, 'post', 3, .8, 1], ['01', 22, 'post', 2.7, .85, .8], ['01', 35, 'left', 2.2, .7, .6], ['01', 54, 'post', 2.5, .85, 1], ['010', 4, 'post', 2.2, .85, .8], ['0100', 8, 'post', 2, .8, .6], ['011', 5, 'post', 2, .75, .8], ['0110', 6, 'post', 1.7, .7, .6]]) S(id, i, d, R * r, Math.min(1, A * a), k, b);
    if (window.Phlegm_on) Phlegm.build(lv); },
  /* the normal pools again; near a lesion they are left out, so that it can be seen */
  fresh() { this.normal(); const L = Lesion.cur; if (!L) return; const c = new THREE.Vector3(...L.c), far = (p, r) => p.distanceTo(c) > r; if (L.mucus) { this.l = this.l.filter(m => m.p.z > 240); Phlegm.S = []; Phlegm.B = []; for (const m of L.mucus) this.add(...m); } else { this.l = this.l.filter(m => far(m.p, Math.min(20, L.R + 5) + m.r) || m.p.z > 240 && m.a < .5); Phlegm.S = Phlegm.S.filter(x => far(x.at[0], 30)); Phlegm.B = Phlegm.B.filter(x => far(x.at[0], 28)); } },
  /* only the pools near the camera go to the graphics card */
  put(u, pos) { const l = !pos || this.l.length <= 14 ? this.l.slice(0, 14) : this.l.filter(m => m.a > .03).map(m => [m.p.distanceToSquared(pos) - m.r * 40, m]).sort((a, b) => a[0] - b[0]).slice(0, 14).map(e => e[1]); l.forEach((m, i) => { if (m.to) { m.p.lerp(m.to, .12); if (m.p.distanceTo(m.to) < .05) m.to = null; } u.M.value[i].set(m.p.x, m.p.y, m.p.z, m.r); u.Mk.value[i].set(m.a, m.kind, m.bub, 0); }); u.nM.value = l.length; },
  cough() { for (const m of this.l) if (m.id && m.a > .06 && m.i > 4) { m.i = Math.max(2, m.i - 1 - (Math.random() * 3 | 0)); m.to = new THREE.Vector3(...Lesion.site(m.id, m.i, m.d).w); }
    /* each burst brings new secretions up from below */
    if (this.lv && !Lesion.cur && this.l.length < this.max && !(window.Water_on && Water.rest[0] + Water.rest[1] > 4)) { const [id, i] = [['00', 16], ['01', 40], ['0', 74], ['000', 12], ['010', 5]][Math.random() * 5 | 0], d = Math.random() < .7 ? 'post' : Math.random() < .5 ? 'left' : 'right', q = Lesion.site(id, i, d); this.add(q.w, 1.8 + Math.random() * 1.8, .55 + Math.random() * .4, this.lv > 1 ? 2 : 1, .6 + Math.random() * .4); Object.assign(this.l[this.l.length - 1], { id, i, d }); } if (window.Phlegm_on) Phlegm.cough(); },
  suck(pos, dt) { let n = window.Phlegm_on ? Phlegm.suck(pos, dt) : 0; for (const m of this.l) { const d = m.p.distanceTo(pos); if (d < 24 && m.a > .06) { m.a = Math.max(.04, m.a - dt * (m.kind > 1 ? .55 : .95)); n++; } } return n; },
  /* saline that runs down the wide airways carries the thin secretions with it. Pus is only thinned */
  rinse(pos, dt) { this.rt = (this.rt || 0) - dt; const go = this.rt <= 0; if (go) this.rt = .3; for (const m of this.l) { if (!m.id || !Water.WIDE.includes(m.id) || m.a < .05 || m.p.z > pos.z + 4 || m.p.distanceTo(pos) > 75) continue; const d = m.p.distanceTo(pos), t = 3.6 - Water.rin; if (d > 8 + 26 * t) continue; if (m.kind > 1) { m.a = Math.max(m.a0 * .5, m.a - dt * .12); continue; } m.a = Math.max(.02, m.a - dt * .5); if (go) { const n = Airway.by[m.id].p.length; m.i = Math.min(n - 1, m.i + 3); m.to = new THREE.Vector3(...Lesion.site(m.id, m.i, m.d).w); } } },
  at(pos) { let k = -1, b = 0; for (const m of this.l) { const d = m.p.distanceTo(pos), v = m.a * (1 - d / (m.r + 1.6)); if (v > b) { b = v; k = m.kind; } } if (window.Phlegm_on) { const v = Phlegm.at(pos); if (v > b) { b = v; k = 1; } } return [b, k]; }
};
