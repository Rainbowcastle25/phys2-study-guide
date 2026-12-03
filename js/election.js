// Field Election: a study game. Districts are topics; answering questions
// moves the polls. Pure client-side; only the best score is saved locally.
(() => {
  const { $, shuffle, num, store } = P2u;
  const T = P2.topics;
  const DAYS = 12, TO_WIN = 51;
  const POINTS = { mc: { right: 12, wrong: -7 }, tf: { right: 8, wrong: -8 } };
  // "Builds on" links, same as the Guide's concept map (undirected here).
  const LINKS = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [3, 6], [5, 6], [6, 7], [7, 8], [8, 9], [2, 9], [7, 10], [9, 10]];
  const related = i => LINKS.filter(l => l.includes(i)).map(l => l[0] === i ? l[1] : l[0]);
  const clamp = p => Math.max(5, Math.min(95, p));

  let S; // game state

  function newGame() {
    // Start close: every district within a few points of even, with the total
    // electoral votes roughly split so the first day matters.
    let polls;
    do { polls = T.map(() => 44 + Math.floor(Math.random() * 13)); }
    while (Math.abs(ev(polls).you - ev(polls).opp) > 20);
    S = { polls, day: 1, sel: null, phase: 'pick', streak: 0, right: 0, asked: 0, missed: [],
      pools: T.map(t => ({ mc: shuffle(t.questions.map((_, k) => k)), tf: shuffle(t.claims.map((_, k) => k)) })) };
    $('#log').innerHTML = '';
    log('Campaign launched. Pick a district to start day 1.');
    render();
  }

  function ev(polls) {
    let you = 0, opp = 0;
    polls.forEach((p, i) => { if (p > 50) you += T[i].ev; else if (p < 50) opp += T[i].ev; });
    return { you, opp };
  }

  function log(html, cls = '') {
    const li = document.createElement('li'); li.className = cls; li.innerHTML = html;
    $('#log').prepend(li);
  }

  function logShift(i, change, why) {
    log(`${why} <b>${T[i].district}</b> ${change >= 0 ? '+' : ''}${change}`, change >= 0 ? 'up' : 'dn');
  }

  function answerEffects(k, kind, ok, streak) {
    const polls = [...S.polls];
    polls[k] = clamp(polls[k] + POINTS[kind][ok ? 'right' : 'wrong']);
    const change = polls[k] - S.polls[k];
    const neighbors = ok ? related(k) : [];
    neighbors.forEach(j => { polls[j] = clamp(polls[j] + 3); });
    let endorsement = null;
    if (ok && streak % 3 === 0) {
      const weakest = polls.indexOf(Math.min(...polls));
      const before = polls[weakest];
      polls[weakest] = clamp(before + 5);
      endorsement = { district: weakest, change: polls[weakest] - before };
    }
    return { polls, change, neighbors, endorsement };
  }

  // ---- Map ----
  const R = 46, W = R * Math.sqrt(3), ROWS = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10]];
  const centers = [];
  ROWS.forEach((r, ri) => r.forEach((k, ci) => { centers[k] = [8 + W / 2 + ci * W + (ri % 2 ? W / 2 : 0), 8 + R + ri * R * 1.5]; }));
  $('#map').setAttribute('viewBox', `0 0 ${Math.ceil(16 + 4.5 * W)} ${Math.ceil(16 + R * 2 + R * 3)}`);

  function cls(p) { return p >= 56 ? 'ys' : p > 50 ? 'yl' : p >= 50 ? 'tie' : p > 44 ? 'ol' : 'os'; }

  function drawMap() {
    let s = '';
    T.forEach((t, k) => {
      const [cx, cy] = centers[k], c = cls(S.polls[k]);
      const pts = []; for (let a = 0; a < 6; a++) { const th = Math.PI / 3 * a + Math.PI / 6; pts.push((cx + R * Math.cos(th)).toFixed(1) + ',' + (cy + R * Math.sin(th)).toFixed(1)); }
      const fill = c === 'tie' ? 'var(--grid)' : '';
      const txt = (c === 'ys' || c === 'os') ? '#fff' : 'var(--ink)';
      s += `<g role="button" tabindex="0" data-k="${k}" aria-label="${t.district}, ${t.title}, ${t.ev} electoral votes, ${S.polls[k]} percent">` +
        `<title>${t.title}</title>` +
        `<polygon class="hx ${c}${S.sel === k ? ' sel' : ''}" points="${pts.join(' ')}"${fill ? ` style="fill:${fill}"` : ''}/>` +
        `<text class="hn" x="${cx}" y="${cy - 12}" fill="${txt}">${t.district.split(' ')[0]}</text>` +
        `<text class="hv" x="${cx}" y="${cy + 5}" fill="${txt}">${S.polls[k]}%</text>` +
        `<text class="hp" x="${cx}" y="${cy + 21}" fill="${txt}">${t.ev} EV</text></g>`;
    });
    $('#map').innerHTML = s;
    $('#map').querySelectorAll('g[data-k]').forEach(g => {
      const go = () => { if (S.phase === 'pick' || S.phase === 'chosen') { S.sel = +g.dataset.k; S.phase = 'chosen'; render(); } };
      g.onclick = go;
      g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
  }

  function drawScore() {
    const { you, opp } = ev(S.polls);
    $('#ySc').textContent = you; $('#oSc').textContent = opp;
    $('#yBar').style.width = you + '%'; $('#oBar').style.width = opp + '%';
  }

  // ---- Panel ----
  function panelHead(k) {
    const t = T[k];
    return `<div class="qh"><h2>${t.district}</h2><span class="ev">${t.ev} EV</span><span class="day">Day ${Math.min(S.day, DAYS)}/${DAYS}</span></div>
      <div class="kind">${num(k)} ${t.title} · polling ${S.polls[k]}%</div>`;
  }

  function campaignPreview(k, kind) {
    const currentEV = ev(S.polls).you;
    return [true, false].map(ok => {
      const { polls } = answerEffects(k, kind, ok, S.streak + 1);
      const gain = ev(polls).you - currentEV;
      const signed = gain > 0 ? `+${gain}` : gain < 0 ? `−${-gain}` : '0';
      return `<br><small>${ok ? 'Correct' : 'Wrong'} · ${S.polls[k]}% → ${polls[k]}% · <b>${signed} EV</b></small>`;
    }).join('');
  }

  function drawPanel() {
    const P = $('#panel');
    if (S.phase === 'pick') {
      P.innerHTML = `<div class="qh"><h2>Day ${S.day} of ${DAYS}</h2></div>
        <p>Pick a district on the map. Close races (pale colors) are the cheapest to flip; a strong + district only needs defending.</p>
        <p class="muted">Right answers this campaign: <span class="mono">${S.right}/${S.asked}</span>${S.streak ? ` · streak <span class="mono">${S.streak}</span>` : ''}</p>`;
    } else if (S.phase === 'chosen') {
      const k = S.sel;
      P.innerHTML = panelHead(k) + `<p>How do you campaign here?</p>
        <div class="opts">
          <button id="rally"><span class="k" aria-hidden="true">MC</span><span><b>Rally</b> · Multiple choice${campaignPreview(k, 'mc')}</span></button>
          <button id="debate"><span class="k" aria-hidden="true">TF</span><span><b>Debate</b> · True or false${campaignPreview(k, 'tf')}</span></button>
        </div>
        <p class="muted"><small>Electoral vote changes include related districts and streak bonuses. The nightly ad comes after.</small></p>
        <div class="links"><a class="btn" href="guide.html#${T[k].id}" target="_blank" rel="noopener">Open notes</a></div>`;
      $('#rally').onclick = () => ask('mc'); $('#debate').onclick = () => ask('tf');
    }
  }

  function draw(list) {
    if (!list.length) return null;
    return list.shift();
  }

  function ask(kind) {
    const k = S.sel, t = T[k], pool = S.pools[k];
    if (!pool[kind].length) pool[kind] = shuffle((kind === 'mc' ? t.questions : t.claims).map((_, j) => j));
    const q = kind === 'mc' ? t.questions[draw(pool.mc)] : t.claims[draw(pool.tf)];
    S.phase = 'question';
    let opts, ans;
    if (kind === 'mc') { const order = shuffle(q.o.map((_, j) => j)); opts = order.map(j => q.o[j]); ans = order.indexOf(q.a); }
    else { opts = ['True', 'False']; ans = q.truth ? 0 : 1; }
    $('#panel').innerHTML = panelHead(k) +
      (kind === 'mc' ? `<p class="qtext">${q.q}</p>` : `<p class="kind">Your opponent claims:</p><p class="claim">“${q.t}”</p>`) +
      `<div class="opts ${kind === 'tf' ? 'tf' : ''}">${opts.map((o, j) => `<button data-j="${j}"><span class="k">${'ABCD'[j]}</span><span>${o}</span></button>`).join('')}</div><div id="after"></div>`;
    document.querySelectorAll('#panel .opts button').forEach(b => b.onclick = () => answer(kind, k, q, +b.dataset.j, ans));
  }

  function answer(kind, k, q, pick, ans) {
    const ok = pick === ans;
    const { polls, change, neighbors, endorsement } = answerEffects(k, kind, ok, S.streak + 1);
    S.polls = polls;
    document.querySelectorAll('#panel .opts button').forEach(x => { x.disabled = true; if (+x.dataset.j === ans) x.classList.add('right'); });
    if (!ok) document.querySelector(`#panel .opts button[data-j="${pick}"]`).classList.add('wrong');
    S.asked++;
    if (ok) {
      S.right++; S.streak++;
      logShift(k, change, kind === 'mc' ? 'Rally lands in' : 'You win the debate in');
      if (neighbors.length) log(`Word spreads to related topics: ${neighbors.map(j => T[j].district).join(', ')} +3`, 'up');
      if (endorsement) logShift(endorsement.district, endorsement.change, `Endorsement after ${S.streak} in a row:`);
    } else {
      S.streak = 0;
      S.missed.push(k);
      logShift(k, change, kind === 'mc' ? 'Rally flops in' : 'You lose the debate in');
    }
    S.phase = 'answered';
    $('#after').innerHTML = `<p class="why"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${q.why}</p>
      <div class="toolbar" style="margin:16px 0 0"><button class="primary" id="night">${S.day < DAYS ? 'End day' : 'Election night'}</button></div>`;
    $('#night').onclick = endDay; $('#night').focus();
    drawMap(); drawScore();
  }

  function endDay() {
    // Opponent: 65% of the time hit your shakiest lead, otherwise a random district.
    const leads = S.polls.map((p, j) => [p, j]).filter(([p]) => p > 50).sort((a, b) => a[0] - b[0]);
    const target = (leads.length && Math.random() < 0.65) ? leads[0][1] : Math.floor(Math.random() * T.length);
    const lies = T[target].claims.filter(c => !c.truth);
    const ad = lies.length ? lies[Math.floor(Math.random() * lies.length)].t : 'Physics is just memorizing formulas!';
    const before = S.polls[target];
    S.polls[target] = clamp(before - (5 + Math.floor(Math.random() * 4)));
    logShift(target, S.polls[target] - before, `Night ${S.day}: the Misconception Party runs an ad (“${ad}”) in`);
    S.day++; S.sel = null;
    if (S.day > DAYS) return electionNight();
    S.phase = 'pick'; render();
  }

  function electionNight() {
    S.phase = 'over';
    drawMap(); drawScore();
    const { you, opp } = ev(S.polls);
    const won = you >= TO_WIN;
    const best = store.get('bestEV', 0);
    if (you > best) store.set('bestEV', you);
    const weak = {}; S.missed.forEach(k => { weak[k] = (weak[k] || 0) + 1; });
    const lost = T.map((t, k) => k).filter(k => S.polls[k] <= 50 && !weak[k]);
    $('#panel').innerHTML = `<div class="qh"><h2>${won ? 'You win the field!' : opp >= TO_WIN ? 'The Misconceptions win' : 'No majority: nobody reached 51'}</h2></div>
      <div class="stat" style="margin:12px 0"><div><b class="plus">${you}</b>your EV</div><div><b class="minus">${opp}</b>their EV</div><div><b>${S.right}/${S.asked}</b>right</div></div>
      ${Object.keys(weak).length ? `<h3>Topics you missed</h3><ul class="review">${Object.keys(weak).map(k =>
        `<li><span class="n">${num(+k)}</span><a href="guide.html#${T[k].id}">${T[k].title}</a><a class="mono" href="practice.html?topic=${T[k].id}">practice</a></li>`).join('')}</ul>` : '<p>No missed questions. Nice.</p>'}
      ${lost.length ? `<h3>Districts you never secured</h3><p class="muted">${lost.map(k => `<a href="guide.html#${T[k].id}">${T[k].title}</a>`).join(', ')}</p>` : ''}
      <div class="toolbar" style="margin:16px 0 0"><button class="primary" id="again">New campaign</button></div>`;
    $('#again').onclick = newGame;
    log(`<b>Election night:</b> ${you}–${opp}. ${won ? 'Victory.' : 'Defeat.'}`, won ? 'up' : 'dn');
    showBest();
  }

  function showBest() { const b = store.get('bestEV', 0); $('#best').textContent = b ? `best ${b} EV` : ''; }
  function render() { drawMap(); drawScore(); drawPanel(); showBest(); }

  $('#new').onclick = newGame;
  newGame();
})();
