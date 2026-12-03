// Shared header, navigation and small helpers for the study pages.
// Load after data.js and before the page's own script.
(() => {
  const PAGES = [
    ['index.html', 'Home'], ['guide.html', 'Guide'], ['youtube.html', 'YouTube'], ['formulas.html', 'Formulas'],
    ['flashcards.html', 'Cards'], ['practice.html', 'Practice'], ['exam.html', 'Exam'],
    ['election.html', 'Election'], ['sims.html', 'Sims']
  ];
  const here = location.pathname.split('/').pop() || 'index.html';
  const top = document.getElementById('top');
  if (top) {
    top.className = 'top';
    top.innerHTML =
      '<a class="brand" href="index.html"><span class="pm">±</span>Physics 2</a>' +
      '<nav class="nav" aria-label="Sections">' +
      PAGES.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('') +
      '</nav>' +
      '<button class="icon-btn" id="theme" aria-label="Toggle theme" title="Toggle theme">' +
      '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" class="fill"/></svg></button>';
  }

  // Theme: follow the OS until the viewer picks one.
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  const prefersDark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = saved || (prefersDark ? 'dark' : 'light');
  const btn = document.getElementById('theme');
  if (btn) btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* ignore */ }
  });

  // Charge sandbox behind the page (click bare background to place charges).
  if (!document.body.hasAttribute('data-nobg')) {
    const sc = document.createElement('script'); sc.src = 'js/field-bg.js?v=4'; sc.defer = true;
    document.body.appendChild(sc);
  }

  // Helpers shared by page scripts.
  window.P2u = {
    $: (s, el = document) => el.querySelector(s),
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    num: i => String(i + 1).padStart(2, '0'),
    // Typeset a formula string: Latin letters become italic variables, except
    // function names, subscripts and <span class="u"> (units and words).
    math(html) {
      const UP = new Set(['sin', 'cos', 'tan', 'ln', 'exp']);
      let skip = 0;
      return html.split(/(<\/?[a-zA-Z][^>]*>)/).map(part => {
        if (/^<sub|^<span class="u"/.test(part)) { skip++; return part; }
        if (/^<\/(sub|span)>/.test(part)) { skip = Math.max(0, skip - 1); return part; }
        if (part.startsWith('<') && /^<\/?[a-zA-Z]/.test(part) || skip) return part;
        return part.replace(/[A-Za-z]+/g, w => UP.has(w) ? w : `<i>${w}</i>`);
      }).join('');
    },
    store: {
      get(k, d) { try { const v = localStorage.getItem('p2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem('p2.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
    },
    topicOptions(sel) {
      sel.innerHTML = '<option value="all">All topics</option>' +
        P2.topics.map((t, i) => `<option value="${t.id}">${P2u.num(i)} ${t.title}</option>`).join('');
      const q = new URLSearchParams(location.search).get('topic');
      if (q && P2.topics.some(t => t.id === q)) sel.value = q;
    }
  };
})();
