(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const stage = document.getElementById('stage');
  const petals = document.getElementById('petals');
  const rand = (a, b) => a + Math.random() * (b - a);

  // hand-drawn feel: every petal is slightly different
  const petalPath = (len, wid) => {
    const w = wid * rand(.92, 1.08), l = len * rand(.95, 1.04), s = rand(-5, 5);
    return {
      d: `M0 0C${-w*1.15} ${-l*.16} ${-w*1.2+s} ${-l*.62} ${s*.6} ${-l}C${w*1.2+s} ${-l*.62} ${w*1.15} ${-l*.16} 0 0Z`,
      v: `M0 -6C${s*.3} ${-l*.35} ${s*.5} ${-l*.65} ${s*.6} ${-l*.88}`,
      sh: `M0 0C${-w*1.15} ${-l*.16} ${-w*1.2+s} ${-l*.62} ${s*.6} ${-l}C${s*.5} ${-l*.6} ${s*.2} ${-l*.3} 0 0Z`,
      v2: `M0 -10C${-w*.5} ${-l*.3} ${-w*.75+s*.5} ${-l*.6} ${s*.5-w*.2} ${-l*.8}`,
      v3: `M0 -10C${w*.5} ${-l*.3} ${w*.75+s*.5} ${-l*.6} ${s*.5+w*.2} ${-l*.8}`
    };
  };
  const rings = [
    { n: 14, len: 112, wid: 31, off: 0,   d: .8 },
    { n: 12, len: 94,  wid: 27, off: 13,  d: 1.0 },
    { n: 10, len: 76,  wid: 22, off: 7,   d: 1.2 },
    { n: 8,  len: 58,  wid: 17, off: 20,  d: 1.4 },
    { n: 6,  len: 38,  wid: 12, off: 10,  d: 1.6 }
  ];
  rings.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(150 165) rotate(${r.off + i * 360 / r.n + rand(-5, 5)})`);
      const q = petalPath(r.len, r.wid);
      const p = document.createElementNS(NS, 'g');
      p.setAttribute('class', 'petal r' + ri);
      p.style.setProperty('--d', (r.d + i * .07).toFixed(2) + 's');
      p.innerHTML = `<path class="p" d="${q.d}"/><path class="sh" d="${q.sh}"/><path class="v" d="${q.v}"/><path class="v s" d="${q.v2}"/><path class="v s" d="${q.v3}"/>`;
      g.appendChild(p); petals.appendChild(g);
    }
  });
  const core = document.createElementNS(NS, 'circle');
  core.setAttribute('class', 'core'); core.setAttribute('cx', 150); core.setAttribute('cy', 165); core.setAttribute('r', 13);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI * 2 / 16, L = rand(22, 30);
    const st = document.createElementNS(NS, 'g'); st.setAttribute('class', 'stamen');
    st.style.setProperty('--d', (1.9 + i * .03) + 's');
    st.innerHTML = `<path d="M150 165L${150 + Math.cos(a)*L} ${165 + Math.sin(a)*L}" stroke="#c8921a" stroke-width="1.2" fill="none"/><circle cx="${150 + Math.cos(a)*L}" cy="${165 + Math.sin(a)*L}" r="2.4" fill="#f1c75b" stroke="#a87912" stroke-width=".8"/>`;
    petals.appendChild(st);
  }
  petals.appendChild(core);

  // floating golden dust
  const box = document.getElementById('sparkles');
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('i');
    s.className = 'sp';
    s.style.cssText = `left:${rand(0,100)}%;top:${rand(60,105)}%;--s:${rand(4,10)}px;--t:${rand(8,16)}s;animation-delay:${rand(-16,0)}s`;
    box.appendChild(s);
  }
  const burst = () => {
    const r = stage.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('i');
      s.className = 'sp burst';
      const a = Math.random() * Math.PI * 2, d = rand(80, 180);
      s.style.cssText = `left:${r.left + r.width/2}px;top:${r.top + r.height*.4}px;--s:${rand(6,12)}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;animation-duration:1.1s;animation-iteration-count:1`;
      box.appendChild(s); setTimeout(() => s.remove(), 1200);
    }
  };

  // tap: flower <-> love
  const toggle = () => { stage.classList.toggle('love'); burst(); };
  stage.addEventListener('click', toggle);
  stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

  // slide / move: light parallax
  const move = e => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 2 - 1;
    const y = (e.clientY - r.top) / r.height * 2 - 1;
    stage.style.setProperty('--px', Math.max(-1, Math.min(1, x)).toFixed(3));
    stage.style.setProperty('--py', Math.max(-1, Math.min(1, y)).toFixed(3));
  };
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerleave', () => { stage.style.setProperty('--px', 0); stage.style.setProperty('--py', 0); });
})();

// "behind" – read-only code viewer (plain text, not editable)
(() => {
  const modal = document.getElementById('codeModal');
  const view = document.getElementById('codeView');
  const tabs = [...modal.querySelectorAll('.tabs button')];
  const cache = {};
  const load = async f => {
    if (cache[f] != null) return cache[f];
    if (window.EMBEDDED_CODE && window.EMBEDDED_CODE[f]) return (cache[f] = window.EMBEDDED_CODE[f]);
    try { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw 0; cache[f] = await r.text(); }
    catch (e) { return '// Open this page with Live Server or GitHub Pages to view the code.'; }
    return cache[f];
  };
  const show = async f => {
    tabs.forEach(t => t.classList.toggle('on', t.textContent === f));
    view.textContent = await load(f);
    view.scrollTop = 0;
  };
  const close = () => { modal.hidden = true; };
  document.getElementById('behindBtn').addEventListener('click', () => { modal.hidden = false; show('index.html'); });
  document.getElementById('codeClose').addEventListener('click', close);
  tabs.forEach(t => t.addEventListener('click', () => show(t.textContent)));
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
