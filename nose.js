/* The feel of the nose. Where the passage is hardly wider than the scope the tube sticks and then slips on, the mucosa gives a little, and the grip under the finger glows and, where the phone can, shakes.
   Turning the scope a little while you push, a tip in line with the passage and lidocaine gel all make it easier. How strong this is was set by hand: it is not measured. */
const Nose = {
  r: 0, load: 0, slip: 0, out: 0, push: 0, tw: 0, C: null, roll: 0, seen: {}, was: 0, shown: -1, deep: 0,
  reset() { this.r = this.load = this.slip = this.push = this.tw = this.was = this.deep = 0; this.C = null; this.seen = {}; },
  ss: (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
  /* 0 free to 1 tight: how close the walls are, and how far the tip points away from the passage */
  tight(s) { const p = s.pos, yh = p.y - Airway.head[1]; if (p.z < 338 || yh < 8 || yh > 84) return 0; const d = Airway.d(p.x, p.y, p.z), n = Airway.nearest(p), P = n.b.p, q = P[Math.min(P.length - 1, n.j + 5)], w = new THREE.Vector3(q[0], q[1], q[2]).sub(p).normalize(), e = s.fwd(s.C, new THREE.Vector3()).angleTo(w); this.yh = yh; return Math.min(1, this.ss(2.7, 1.0, d) * .75 + this.ss(.25, .9, e) * .45) * this.ss(8, 13, yh) * (1 - this.ss(76, 84, yh)); },
  buzz(ms) { try { if (!SIM.reduced && navigator.vibrate) navigator.vibrate(ms); } catch { } },
  say1(k, t, s) { if (this.seen[k]) return; this.seen[k] = 1; SIM.say(t, s); },
  /* how much of the push goes through in this step */
  step(s, a, dt) { const q = this.tight(s) * (1 - .45 * Reflex.nN); this.r += (q - this.r) * Math.min(1, dt * 6); if (!this.C) { this.C = s.C.clone(); this.roll = s.roll; } const tw = this.C.angleTo(s.C) + Math.abs(s.roll - this.roll); this.C.copy(s.C); this.roll = s.roll; this.tw = Math.max(0, this.tw - dt * .5) + Math.min(.25, tw);
    if (this.deep > 40 && this.yh > 74) { this.deep = 0; this.buzz([0, 14, 40, 10]); this.say1('out', 'Through the back of the nose. The resistance is gone', 2.6); } if (q > .02) this.deep = Math.max(this.deep, this.yh);
    if (this.r < .22) { this.load = Math.max(0, this.load - dt * 2); this.slip = 0; return 1; }
    if (this.r > .42) this.say1(this.yh < 34 ? 'valve' : 'turb', this.yh < 34 ? 'Tight: the nasal valve. Push gently and turn the scope a little' : 'Tight between the turbinate and the septum. Push gently and turn the scope a little', 3.4);
    if (this.slip > 0) { this.slip -= dt; return 1.45; }
    this.load += dt * (.55 + a) + this.tw * dt * 5; Reflex.irr += dt * .05 * this.r * a * Reflex.k('N'); if (this.load < .10 + .52 * this.r) return .10;
    this.load = 0; this.slip = .26 + .18 * (1 - this.r); Sound.play('slide', .10 + .14 * this.r, .72 + .2 * Math.random()); this.buzz(6 + 16 * this.r | 0); return 1.45; },
  /* the wall gives while the tube sticks; the grip shows the resistance */
  tick(s, a, dt) { if (a <= 0) { this.r += (0 - this.r) * Math.min(1, dt * 5); this.load = Math.max(0, this.load - dt * 2); } const g = this.r > .2 && a > 0 && this.slip <= 0 ? this.r * Math.min(1, this.load * 2.4) : 0; this.push += (g - this.push) * Math.min(1, dt * (g > this.push ? 7 : 16)); if (this.push > .03) s.press = Math.max(s.press || 0, this.push * .42); SIM.endo.lean = this.push * .55; const v = a > 0 ? Math.round(Math.max(this.r * (this.slip > 0 ? .55 : 1), Oe.res) * 20) / 20 : 0; if (v !== this.shown) { this.shown = v; document.getElementById('lever').style.setProperty('--r', v); } }
};
