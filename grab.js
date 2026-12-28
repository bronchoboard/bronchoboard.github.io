/* Suction with the tip almost on the wall: the mucosa is drawn into the channel and leaves a round red mark that oozes and stops by itself.
   Seen through a bronchoscope in dogs, catheters often caught the mucosa in lobar and segmental bronchi and seldom in the trachea (Link 1976), and more vacuum did more harm (Kuzenski 1978). In patients the harm came from repetition, vigour and the amount of suction (Jung 1976). The times here are set for teaching. */
const Grab = {
  t: 0, c: 0, n: 0, w: null, p: null,
  reset() { this.t = this.c = 0; this.w = this.p = null; },
  /* how closely the mouth of the channel lies on the wall: 0 free, 1 on it */
  seal(s) { const q = this.q = (this.q || new THREE.Vector3()).set(.97, -.59, -.3).applyQuaternion(s.C).add(s.pos), f = s.fwd(s.C, new THREE.Vector3()), cl = x => Math.max(0, Math.min(1, x)), d = Airway.d(q.x, q.y, q.z); let L = 0; while (L < 3.6 && Airway.d(q.x + f.x * L, q.y + f.y * L, q.z + f.z * L) > .12) L += .12; const a = cl((3.3 - L) / 1.5), b = cl((.72 - d) / .45); if (a + b > 0) { if (a >= b) this.p = q.clone().addScaledVector(f, L); else { const g = Airway.grad(q, new THREE.Vector3()); this.p = q.clone().addScaledVector(g, -d); } } return Math.max(a, b); },
  step(s, dt, on) { const gentle = Tool.k === 'bal' || Water.vol > 1 && Water.reach(s.pos), /* deep in a narrow branch the wall is always near */ tight = on && Airway.nearest(s.pos).r < 2.3 ? .4 : 1, c = on && !(Tool.k && Tool.k !== 'bal' && Tool.ext > .5) ? this.seal(s) * (gentle ? .3 : tight) : 0; this.c += (c - this.c) * Math.min(1, dt * 12);
    if (c < .12) { if (this.w && this.t > .3 && on) this.w.sm = Math.min(1, this.w.sm + .3); /* pulled away with the suction still on */ if (this.w) Sound.play('suckoff', .5, .8); this.w = null; this.t = Math.max(0, this.t - dt * 1.5); return; }
    const was = this.t, wide = Airway.nearest(s.pos).r > 4.4; this.t += dt * c * (wide ? .7 : 1.2); SIM.endo.shake = Math.max(SIM.endo.shake || 0, .1);
    if (was <= .2 && this.t > .2) SIM.say('The wall is drawn into the channel. Release Suction and centre the tip', 2);
    if (this.t <= .5) return; const l = Math.min(1, (this.t - .5) / 1.6);
    if (!this.w) { const les = Lesion.near(this.p); SIM.injure(this.p, les ? .92 : .6, true, 0); this.w = SIM.wounds.find(w => w.p.distanceTo(this.p) < 3.2); if (!this.w) return; this.n++; this.les = les; this.w.dry = 0; this.w.clot = 0; this.k0 = this.w.sm ? Math.min(.6, this.w.sm + .15) : .35; Larynx.urge += .15 * (1 - .8 * Larynx.low); }
    const w = this.w; w.sm = Math.max(w.sm || 0, Math.min(1, this.k0 + .65 * l)); w.age = 0; w.dry = 0; if (!this.les) w.sev = Math.min(.84, Math.max(w.sev, .6 + .22 * l));
    SIM.say(this.les ? 'Suction on the lesion made it bleed. Release, then cold saline' : 'Suction mark: a small surface bleed. It stops by itself. Keep the tip in the middle', 3); }
};
