/* On a phone nothing scrolls. A working screen is exactly one screen, and long text is cut into pages that you turn with Next, or with a swipe.
   Pages are CSS columns, as in an e-reader, so text of any length is divided by itself. */
const BOOK = (() => {
  const $ = i => document.getElementById(i), GAP = 28, all = [], phone = () => innerWidth < 900 && innerHeight >= 500;
  const vh = () => innerHeight;
  let W0 = 0; function fit() { /* the keyboard makes the window short: keep the layout until it closes */ if (W0 === innerWidth && document.body.classList.contains('phone') && document.activeElement && document.activeElement.matches('input[type=search],input[type=text],#f-q') && !phone()) return; W0 = innerWidth; const p = phone(); document.body.classList.toggle('low', p && vh() < 690); document.documentElement.style.setProperty('--vh', vh() + 'px'); if (document.body.classList.contains('phone') !== p) { document.body.classList.toggle('phone', p); for (const d of document.querySelectorAll('.each details.step, #info, #eb-info')) d.open = p; scrollTo(0, 0); } }
  const open = () => { for (const d of document.querySelectorAll('.each details.step, #info, #eb-info')) d.open = true; };
  /* el: the text. max(): room in px, page bar included. index: where "Contents" leads */
  function make(el, { max, index, quiet, on } = {}) {
    if (!el || el._bk) return el && el._bk; const bar = document.createElement('div'); bar.className = 'turn'; bar.hidden = true; bar.innerHTML = '<button aria-label="Previous page">Back</button><div><span role="status"></span><input type="range" min="0" step="1" aria-label="Page"></div><button class="go">Next</button>'; el.after(bar); el.classList.add('bk');
    const [bk, nx] = bar.querySelectorAll('button'), lab = bar.querySelector('span'), rg = bar.querySelector('input'), b = { el, i: 0, n: 1, vis: false, k: '' }; el._bk = b;
    const paint = () => { lab.textContent = (b.i + 1) + ' of ' + b.n; bk.disabled = b.i < 1; nx.disabled = b.i >= b.n - 1; rg.max = b.n - 1; rg.value = b.i; rg.hidden = b.n < 5; if (on) on(); };
    b.go = i => { b.i = Math.max(0, Math.min(b.n - 1, i)); el.scrollLeft = b.i * (b.W + GAP); el.scrollTop = 0; paint(); };
    b.first = () => { b.i = 0; b.layout(); };
    b.show = e => { if (b.n < 2) return; const x = e.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft; b.go(Math.floor((x + 4) / (b.W + GAP))); };
    b.clear = () => { el.classList.remove('cols'); el.style.height = el.style.columnWidth = ''; bar.hidden = true; b.n = 1; };
    b.layout = () => { b.vis = el.offsetParent !== null; if (!document.body.classList.contains('phone') || !b.vis) return b.clear(); el.classList.remove('cols'); el.style.height = el.style.columnWidth = ''; bar.hidden = true; const W = b.W = Math.floor(el.getBoundingClientRect().width), room = Math.floor(max ? max() : vh() - el.getBoundingClientRect().top - 8), split = el.classList.contains('each'); if (el.scrollHeight <= room + 2 && !split) { b.n = 1; b.i = 0; b.k = key(); if (on) on(); return; }
      bar.hidden = !!quiet; el.style.columnWidth = W + 'px'; el.style.height = Math.max(quiet ? 64 : 120, room - (quiet ? 0 : 58)) + 'px'; el.classList.add('cols'); b.n = Math.max(1, Math.round((el.scrollWidth + GAP) / (W + GAP))); b.go(b.i); b.k = key(); };
    if (quiet) b.turn = d => { if (b.n < 2 || b.i + d < 0 || b.i + d >= b.n) return false; b.go(b.i + d); return true; };
    const key = () => [vh(), innerWidth, el.offsetParent !== null, document.body.classList.contains('phone'), max ? Math.round(max()) : Math.round(el.getBoundingClientRect().top)].join();
    let q = 0; const soon = () => { if (!q) q = requestAnimationFrame(() => { q = 0; b.layout(); }); };
    b.tick = () => { const v = el.offsetParent !== null; if (v && !b.vis) b.i = 0; if (key() !== b.k || v !== b.vis) { b.layout(); b.k = key(); } };
    new MutationObserver(soon).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] }); el.addEventListener('load', soon, true);
    bk.onclick = () => b.go(b.i - 1); nx.onclick = () => b.go(b.i + 1); rg.oninput = () => b.go(+rg.value); if (index) { lab.className = 'ix'; lab.onclick = () => b.show(index()); }
    /* the browser may move the columns itself, for example to a focused link: follow it */
    el.addEventListener('scroll', () => { if (b.n < 2) return; const i = Math.round(el.scrollLeft / (b.W + GAP)); if (i !== b.i) b.go(i); }, { passive: true });
    let s = null; el.addEventListener('pointerdown', e => { s = e.pointerType === 'mouse' || e.target.closest('input,select') ? null : [e.clientX, e.clientY, e.pointerId]; }); addEventListener('pointerup', e => { if (!s || e.pointerId !== s[2]) return; const x = e.clientX - s[0], y = e.clientY - s[1]; s = null; if (b.n < 2) return; const d = Math.abs(x) > Math.abs(y) ? x : y; if (Math.abs(d) < 42) return; b.go(b.i + (d < 0 ? 1 : -1)); const stop = c => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', stop, true), 60); }); addEventListener('pointercancel', () => { s = null; });
    all.push(b); b.layout(); return b; }
  const upTo = (el, less) => () => Math.max(170, vh() - el.parentNode.getBoundingClientRect().top - less);
  function wire() { fit(); const share = f => () => Math.round(vh() * f);
    contents($('p-guide'), $('g-list')); make($('p-guide'), { index: () => $('p-guide').querySelector('.cts') }); make($('f-book')); make($('p-pat')); make($('rep')); make($('em-l')); make($('em-d')); make($('cv-b0'), { max: share(.27) }); make($('cq-e'), { max: share(.36) }); make($('sh-c'), { max: () => Math.round(vh() * .92) - 92 });
    if (phone()) { open(); all.forEach(b => b.layout()); }
    /* findings: names first, a tap opens one */
    $('f-list').addEventListener('click', e => { const a = e.target.closest('article'); if (!a || !document.body.classList.contains('phone') || e.target.closest('a,button')) return; const on = !a.classList.contains('on'); $('f-list').querySelectorAll('.on').forEach(x => x.classList.remove('on')); a.classList.toggle('on', on); $('f-book')._bk.layout(); $('f-book')._bk.show(a); });
    addEventListener('resize', () => { fit(); all.forEach(b => b.layout()); }); setInterval(() => { fit(); all.forEach(b => b.tick()); spill(); }, 250); document.fonts?.ready.then(() => all.forEach(b => b.layout())); }
  /* a list of the steps on the first page; a tap opens the step */
  function contents(page, list) { page.classList.add('each'); const n = document.createElement('div'); n.className = 'cts'; list.querySelectorAll('.step').forEach(d => { const b = document.createElement('button'), s = d.querySelector('summary'); b.append(s.querySelector('b').cloneNode(true), s.querySelector('span').textContent); b.onclick = () => page._bk.show(d); n.append(b); }); list.before(n); }
  function ebus(p = 'eb', nx = () => EB.nxT()) { contents($(p + '-gd'), $(p + '-gl')); make($(p + '-gd'), { index: () => $(p + '-gd').querySelector('.cts') }); make($(p + '-lm')); make($(p + '-nd')); make($(p + '-ca')); make($(p + '-cd')); make($(p + '-cq'), { max: () => $(p + '-sim').classList.contains('nov') ? vh() - 66 : Math.round(vh() * .64) }); make($(p + '-rep')); { const sim = $(p + '-sim'), le = $(p + '-le'), tx = $(p + '-lx0'); make(tx, { quiet: true, on: nx, max: () => { let h = sim.clientHeight - (vh() < 690 ? 150 : 176) - 10; for (const e of sim.children) if (e.id !== p + '-view' && e.offsetParent) h -= e.offsetHeight + 8; return Math.max(64, h + tx.offsetHeight); } }); } if (p === 'eb') make($(p + '-sm')); make($(p + '-card'), { max: () => Math.round(vh() * .37) }); if (phone()) { open(); all.forEach(b => b.layout()); } }
  /* safety: if something still does not fit, for example with very large text, allow scrolling there */
  function spill() { const m = document.body.classList.contains('cryo') ? $('cr') : document.body.classList.contains('ebus') ? $('eb') : document.querySelector('main'); if (!m) return; const over = document.body.classList.contains('phone') && m.getBoundingClientRect().top + scrollY + m.scrollHeight > vh() + 10; if (document.body.classList.contains('spill') !== over) { document.body.classList.toggle('spill', over); if (!over) scrollTo(0, 0); } }
  window.BOOK_first = () => $('f-book') && $('f-book')._bk && $('f-book')._bk.first();
  return { make, wire, ebus, phone, all, first: el => el && el._bk && el._bk.first() };
})();
