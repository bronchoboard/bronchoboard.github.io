/* The people in the room. They talk in the distance, get tired when the work takes longer than about 4 and a half minutes, and stop talking when the patient bleeds or when the doctor asks for quiet. */
const Staff = {
  LONG: 270, HUSH: 300, t: 0, next: 270, end: 0, last: '', n: 0, back: false,
  reset() { this.t = 0; this.next = this.LONG; this.n = 0; },
  /* seconds of silence left */
  get left() { return Math.max(0, (this.end - performance.now()) / 1000); },
  quiet() { if (!Sound.on) { Sound.on = true; } this.end = performance.now() + this.HUSH * 1000; this.back = true; Sound.hush(); Sound.play('shh', .95); setTimeout(() => Sound.say('b_ok', 60), 1500); SIM.say('Shh. The staff are quiet for 5 minutes. Warnings stay on', 2.8); this.draw(true); },
  /* busy: bleeding or another emergency. Returns 1 when the talk is heard */
  step(dt, work, busy) { const h = this.left > 0; if (!h && this.back) { this.back = false; this.next = Math.max(this.next, this.t + 25); } if (work) this.t += dt; if (work && !busy && !h && Sound.talk && this.t > this.next && !Sound.busy) this.tired(); this.draw(); return h || busy ? 0 : 1; },
  tired() { const L = this.n % 2 ? ['v_b_long', 'v_b_next', 'v_b_list', 'v_b_still', 'v_b_break'] : ['sg0', 'sg1', 'sg2', 'sg3', 'tsk']; let k; do k = L[Math.random() * L.length | 0]; while (k === this.last); this.last = k; this.n++; if (k[0] === 'v') Sound.say(k.slice(2), 20); else { Sound.play(k, .40); if (Math.random() < .35) Sound.play(k === 'sg2' ? 'sg1' : 'sg2', .24, .94, 1.3); } this.next = this.t + (this.t > 600 ? 38 : 50) + Math.random() * 45; },
  draw(f) { const s = Math.ceil(this.left), b = document.getElementById('b-qt'); if (!b || !f && s === this.s) return; this.s = s; b.setAttribute('aria-pressed', s > 0); b.textContent = s > 0 ? (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') : 'Shh'; b.setAttribute('aria-label', s > 0 ? 'The staff are quiet. Tap for another 5 minutes' : 'Ask the staff to be quiet for 5 minutes'); }
};
