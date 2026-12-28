/* The patient above the cords. Movement and contact in the nose bring groans, a sneeze or a cough; in the throat they bring gagging and coughing.
   Sedation and lidocaine lower the reaction. Speed and doses are shortened for teaching. */
const Reflex = {
  sed: 1, tops: 0, L: 1, pend: 0, over: 0, irr: 0, dis: 0, n: 0, nN: 0, nP: 0, wN: 0, wP: 0, last: '', gap: 0, need: false, sn: 0, lab: 'COUGH', jerk: 0, wk: 0, calls: 0,
  reset() { Object.assign(this, { tops: 0, L: this.sed, pend: 0, over: 0, irr: 0, dis: 0, n: 0, nN: 0, nP: 0, wN: 0, wP: 0, last: '', gap: 0, need: false, sn: 0, lab: 'COUGH', wk: 0, calls: 0 }); },
  zone(z, id) { return id[0] === 'N' ? 'N' : id === 'U' && z > 260 || id === 'E' ? 'P' : ''; },
  /* how much gets through: 1.35 with light sedation, about 0.1 with deep */
  k(zn) { return Math.max(.08, 1.35 - .62 * this.L) * (1 - .95 * (zn === 'N' ? this.nN : this.nP)); },
  hit(force, z, id) { const q = this.zone(z, id); if (q) this.irr += (.12 + force * .8) * this.k(q); },
  step(dt, z, id, mv, ins = 0) { const q = this.zone(z, id), mm = Math.min(2, Math.abs(ins - (this.pi === undefined ? ins : this.pi))); this.pi = ins; this.gap -= dt; this.dis = Math.max(0, this.dis - dt * .018); for (const [w, n] of [['wN', 'nN'], ['wP', 'nP']]) if (this[w] > 0 && (this[w] -= dt) <= 0) { this[n] = Math.min(1, this[n] + .75); SIM.say(n === 'nN' ? 'The nose is numb now' : 'The throat is numb now', 2.2); }
    if (this.pend > 0 && (this.pend -= dt) <= 0) { this.L += .6; this.dis *= .35; if (this.L > 2.15) { this.over = 30; Sound.say('over', 0); SIM.say('Too much sedation. The breathing is slow. Open the airway and give oxygen', 5); } else SIM.say('The patient is calmer now', 2.2); }
    /* the dose wears off. The patient wakes and moves, and the staff ask for another one */
    this.L = Math.max(0, this.L - dt * .0028); this.wk += dt; if (this.L < .35 && this.pend <= 0 && this.wk > 100 && Larynx.cough <= 0 && !Tool.demo) this.wake();
    if (this.over > 0) this.over -= dt; if (!q || Larynx.cough > 0) return; const p = q === 'P'; this.irr += (dt * (p ? .02 : .008) * (1 + 2 * mv) + mm * (p ? .032 : .028)) * this.k(q) * (Oe.inn ? .45 : 1); if (this.irr < (this.th || 1) || this.gap > 0) return; this.irr = 0; this.th = .7 + .6 * Math.random(); this.gap = p ? 3.2 : 4; this.n++; this.dis = Math.min(1, this.dis + .22 + .16 * Math.max(0, 1.35 - .62 * this.L)); this.react(p); },
  react(p) { const r = Math.random(), E = SIM.endo, calm = SIM.reduced ? .4 : 1; let t; this.lab = 'COUGH';
    if (p) { if (r < .6) { this.lab = 'GAG'; Sound.play('gag', .95); Larynx.fit(1); t = 'The patient gags'; } else { Larynx.fit(2); t = 'The patient coughs'; } E.shake = Math.max(E.shake || 0, .7 * calm); }
    else if (r < .14) { this.lab = 'SNEEZE'; this.sn = 1; Sound.play('sneeze', .9); Larynx.fit(0); t = 'The patient sneezes'; }
    else if (r < .42 && this.n > 1) { Larynx.fit(1); t = 'The patient coughs and pulls away'; E.shake = .6 * calm; }
    else { let i; do i = Math.random() * 5 | 0; while (i === this.g); this.g = i; Sound.play('gr' + i, .75 + .25 * this.dis); t = this.dis > .6 ? 'The patient groans and pulls away' : 'The patient groans'; E.shake = Math.max(E.shake || 0, .55 * calm); }
    const numb = p ? this.nP : this.nN, todo = Oe.inn ? 'Withdraw' : numb < .5 ? 'Stop, give lidocaine and wait' : this.L < 1.2 && this.dis > .5 ? 'Stop. More sedation may help' : 'Hold still, then go on gently'; SIM.say(t + '. ' + todo, 3.6); if (this.dis > .55 || this.n > 2 && this.L < 1.2) { if (!this.need) setTimeout(() => Sound.say('unc', 20), 1500); this.need = true; } else if (Math.random() < .5) setTimeout(() => Sound.say(p ? 'mouth' : 'relax', 30), 1500); SIM.barNow(); },
  wake() { this.wk = 62; const k = this.calls++ % 3; this.need = true; this.dis = Math.min(1, this.dis + .3); Sound.play('gr' + (Math.random() * 5 | 0), .9); SIM.endo.shake = Math.max(SIM.endo.shake || 0, SIM.reduced ? .3 : .75); if (this.calls > 1) Larynx.urge += .45; setTimeout(() => Sound.say(['wake', 'move', 'dose'][k], 8), 1200); SIM.say('The patient is waking up. Hold still, give more sedation', 4.4); SIM.barNow(); },
  lido(q) { if (q === 'N') this.wN = 3.5; else this.wP = 3.5; SIM.say(q === 'N' ? 'Lidocaine in the nose. Hold still until it works' : 'Lidocaine on the throat. Hold still until it works', 3); },
  more() { if (this.pend > 0 || this.over > 0) return; this.tops++; this.wk = 0; this.pend = 3.5; Sound.say('mid', 0); SIM.say('Midazolam 1 mg. Wait. In a patient, wait 2 minutes or more before the next dose', 4); this.need = false; SIM.barNow(); },
  rescue() { this.over = 0; this.L = Math.min(this.L, 1.9); Sound.say('o2', 0); SIM.say('Airway open, oxygen on. The breathing recovers', 3); SIM.barNow(); }
};
