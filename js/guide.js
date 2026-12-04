// Guide page: concept map plus one full section per topic.
(() => {
  const { $, num, math } = P2u;
  const T = P2.topics;
  const figs = window.P2figs || {};

  // ---- Concept map ----
  // [topic index, x, y, short label]
  const NODES = [
    [0, 20, 30, 'E fields & Gauss'], [1, 250, 30, 'Potential'], [2, 480, 30, 'Capacitance'],
    [3, 250, 140, 'Current & EMF'], [4, 480, 140, 'DC & RC circuits'],
    [5, 20, 250, 'Magnetic force'], [6, 250, 250, 'Sources of B'], [7, 480, 250, 'Induction'],
    [8, 710, 250, 'Inductance & RL'], [9, 710, 140, 'AC circuits'], [10, 710, 30, 'Maxwell & waves']
  ];
  const EDGES = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [3, 6], [5, 6], [6, 7], [7, 8], [8, 9], [2, 9], [7, 10], [9, 10]];
  const W = 180, H = 50;
  const pos = {}; NODES.forEach(([i, x, y]) => { pos[i] = [x, y]; });
  const center = i => [pos[i][0] + W / 2, pos[i][1] + H / 2];
  // Clip a line from a to b so it ends at b's box edge.
  function edgePoint(a, b) {
    const [ax, ay] = center(a), [bx, by] = center(b);
    const dx = bx - ax, dy = by - ay;
    const t = Math.min((W / 2 + 6) / Math.abs(dx || 1e-9), (H / 2 + 6) / Math.abs(dy || 1e-9));
    return [[ax + dx * t, ay + dy * t], [bx - dx * t, by - dy * t]];
  }
  let svg = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
    '<path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>';
  EDGES.forEach(([a, b]) => {
    const [[x1, y1], [x2, y2]] = edgePoint(a, b);
    svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--muted)" stroke-width="1.4" marker-end="url(#ah)"/>`;
  });
  NODES.forEach(([i, x, y, label]) => {
    const mag = i >= 5 && i !== 9 && i !== 10;
    const col = i === 10 ? 'var(--ink)' : mag ? 'var(--structure)' : 'var(--accent)';
    svg += `<a href="#${T[i].id}"><rect x="${x}" y="${y}" width="${W}" height="${H}" fill="var(--surface)" stroke="${col}" stroke-width="2"/>` +
      `<text x="${x + 12}" y="${y + 31}" font-family="DM Mono, monospace" font-size="14" fill="${col}">${num(i)}</text>` +
      `<text x="${x + 42}" y="${y + 31}" font-family="Source Serif 4, serif" font-size="16">${label}</text></a>`;
  });
  $('#cmap').innerHTML = svg;

  // ---- Topic sections ----
  const list = (items, f) => items.map(f).join('');
  const equation = (topicId, [formula, description]) => {
    const heading = `<span class="guide-equation-label"><span class="guide-equation-math">${math(formula)}</span><span class="muted">${description}</span></span>`;
    const steps = window.P2Derivations?.[topicId]?.[description];
    if (!steps) return `<div class="guide-equation">${heading}</div>`;
    return `<details class="guide-equation">
      <summary>${heading}<svg class="ic sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <ol class="guide-derivation">${list(steps, ([explanation, line]) =>
        `<li>${explanation}${line ? `<span class="guide-equation-math">${math(line)}</span>` : ''}</li>`)}</ol>
    </details>`;
  };
  $('#gnav').innerHTML = list(T, (t, i) => `<a href="#${t.id}"><span class="n">${num(i)}</span>${t.title}</a>`);
  $('#topics').innerHTML = list(T, (t, i) => `
  <article class="sheet topic" id="${t.id}">
    <h2><span class="n">${num(i)}</span>${t.title}</h2>
    <ul class="sum">${list(t.summary, s => `<li>${s}</li>`)}</ul>

    <h3>Key equations</h3>
    <div class="guide-equations">${list(t.formulas, row => equation(t.id, row))}</div>

    <h3>Worked example</h3>
    <p class="ask">${t.example.prompt}</p>
    <div class="example${figs[t.id] ? '' : ' nofig'}">
      <div class="work">
        <ol>${list(t.example.steps, s => `<li><span class="m">${Array.isArray(s) ? s[0] : s}</span>${Array.isArray(s) && s[1] ? `<span class="c">${s[1]}</span>` : ''}</li>`)}</ol>
        <div class="ans">${t.example.answer}</div>
      </div>
      ${figs[t.id] || ''}
    </div>

    <h3>Common traps</h3>
    ${list(t.traps, ([no, yes]) => `<div class="trap"><div class="no">${no}</div><div class="yes">${yes}</div></div>`)}
    <p class="aid"><b>Remember it:</b> ${t.aid}</p>

    <h3>Key terms</h3>
    <dl class="terms">${list(t.terms, ([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)}</dl>

    <div class="links noprint">
      <a class="btn primary" href="practice.html?topic=${t.id}">Practice this topic</a>
      <a class="btn" href="flashcards.html?topic=${t.id}">Flashcards</a>
      ${t.sim ? `<a class="btn" href="${t.sim}">Open simulator</a>` : ''}
    </div>
  </article>`);

  // Highlight the topic in view.
  const links = [...document.querySelectorAll('#gnav a')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.topic').forEach(s => io.observe(s));
  }
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
})();
