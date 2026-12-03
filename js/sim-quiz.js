// Shared quiz controls. A simulator supplies a problem and reveals its own results.
(function () {
  'use strict';

  const shuffle = items => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  function question(label, prompt, answer, distractors, explanation, reveal) {
    return { label, prompt, answer, options: shuffle([answer, ...distractors]), explanation, reveal };
  }

  function numeric(label, prompt, value, unit, format, explanation, reveal, distractors = [], unsigned = false) {
    const display = n => format(n).replace(/<sup>(.*?)<\/sup>/g, (_, exponent) =>
      [...exponent].map(c => ({ '−': '⁻', '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
        '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' })[c]).join(''));
    const answer = display(value);
    const size = Math.abs(value) || 1;
    const candidates = [...distractors, -value, size * 2, size / 2, -size * 3, size * 4];
    const alternatives = [...new Set(candidates.filter(n => !unsigned || n >= 0).map(display))].filter(option => option !== answer).slice(0, 3);
    return question(label, prompt, `${answer} ${unit}`, alternatives.map(option => `${option} ${unit}`), explanation, reveal);
  }

  const mark = ok => `<svg class="ic sm sim-quiz-mark ${ok ? 'ok' : 'no'}" viewBox="0 0 24 24" role="img" aria-label="${ok ? 'Right' : 'Wrong'}">` +
    `<path d="${ok ? 'm5 12 5 5 9-10' : 'M6 6l12 12M18 6 6 18'}"/></svg>`;

  // a small compass: an arrow at deg (counterclockwise from +x)
  function dial(deg) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = r => `${(17 + r * c).toFixed(1)} ${(17 - r * s).toFixed(1)}`;
    const bx = 17 + 6.5 * c, by = 17 - 6.5 * s;
    return `<svg class="sim-quiz-compass" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15"/>` +
      `<path class="ax" d="M2 17h30"/><path class="sh" d="M${at(-10)}L${bx.toFixed(1)} ${by.toFixed(1)}"/>` +
      `<path class="hd" d="M${at(14)}L${(bx - 5 * s).toFixed(1)} ${(by - 5 * c).toFixed(1)}L${(bx + 5 * s).toFixed(1)} ${(by + 5 * c).toFixed(1)}Z"/></svg>`;
  }

  // a direction step: options are whole-degree angles, 0 ≤ θ < 360
  function angleQuestion(label, prompt, theta, distractors, explanation, reveal) {
    const norm = t => `${((Math.round(t) % 360) + 360) % 360}°`;
    const answer = norm(theta);
    const pool = [...distractors, theta + 180, theta + 90, theta - 90, theta + 45, theta - 45].map(norm);
    const alternatives = [...new Set(pool)].filter(option => option !== answer).slice(0, 3);
    const step = question(label, prompt, answer, alternatives, explanation, reveal);
    step.options.sort((p, q) => parseFloat(p) - parseFloat(q));
    step.dial = true;
    return step;
  }

  function mount({ create, start, end, reveal, onStep }) {
    const main = document.querySelector('main');
    const config = main.querySelector('.config');
    const originalRail = main.querySelector(':scope > .rail, :scope > .layout > .rail');
    const layout = originalRail?.parentElement ?? main.querySelector('.duo').parentElement;
    const diagram = layout === main && originalRail ? config.parentElement : null;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'sim-quiz-toggle';
    toggle.setAttribute('aria-pressed', 'false');
    toggle.title = 'Word problem, one multiple-choice step at a time';
    toggle.innerHTML = '<svg class="ic sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15M12 19h.01"/></svg>Quiz';
    const newButton = document.createElement('button');
    newButton.type = 'button';
    newButton.className = 'primary';
    newButton.textContent = 'New problem';
    newButton.hidden = true;
    const exploreNew = config.querySelector('.primary');
    config.insertBefore(toggle, exploreNew);
    config.append(newButton);

    const story = document.createElement('p');
    story.className = 'sim-quiz-problem';
    story.hidden = true;
    config.after(story);
    const rail = document.createElement('aside');
    rail.className = 'rail sim-quiz-rail';
    rail.setAttribute('aria-label', 'Quiz');
    rail.hidden = true;
    rail.innerHTML = '<ol class="sim-quiz-history" aria-label="Answers so far"></ol><div class="sim-quiz-card" aria-live="polite"></div>';
    (originalRail ?? layout.querySelector('.duo')).after(rail);
    const history = rail.querySelector('ol');
    const card = rail.lastElementChild;
    let problem, at, picked, results;

    function nextProblem() {
      main.querySelectorAll('[data-quiz-shown]').forEach(el => el.removeAttribute('data-quiz-shown'));
      problem = create();
      story.innerHTML = problem.storyHTML ?? '';
      if (!problem.storyHTML) story.textContent = problem.story;
      at = 0;
      picked = null;
      results = [];
      history.replaceChildren();
      render();
    }

    function choose(option) {
      const step = problem.steps[at];
      if (!step || picked !== null) return;
      picked = option;
      results[at] = picked === step.answer;
      const names = (step.reveal ?? '').split(' ').filter(Boolean);
      for (const name of names) {
        main.querySelectorAll(`[data-quiz-reveal~="${name}"]`).forEach(el => el.setAttribute('data-quiz-shown', ''));
        reveal?.(name);
      }
      render(true);
    }

    function advance() {
      const step = problem.steps[at];
      if (!step) {
        nextProblem();
        card.querySelector('h3').focus();
        return;
      }
      const item = document.createElement('li');
      item.className = results[at] ? 'ok' : 'no';
      item.innerHTML = `<span class="s"></span><span class="v"></span>${mark(results[at])}`;
      item.querySelector('.s').innerHTML = step.symbol ?? '';
      if (!step.symbol) item.querySelector('.s').textContent = step.label;
      item.querySelector('.v').textContent = step.answer;
      history.append(item);
      at++;
      picked = null;
      render(true);
    }

    function render(focus = false) {
      const step = problem.steps[at];
      onStep?.(step ?? null, picked !== null);
      card.replaceChildren();
      const dots = document.createElement('div');
      dots.className = 'sim-quiz-dots';
      dots.setAttribute('role', 'progressbar');
      dots.setAttribute('aria-label', 'Steps');
      dots.setAttribute('aria-valuemin', '0');
      dots.setAttribute('aria-valuemax', String(problem.steps.length));
      dots.setAttribute('aria-valuenow', String(at));
      dots.innerHTML = problem.steps.map((_, n) =>
        `<i class="${n < at || (n === at && picked !== null) ? (results[n] ? 'ok' : 'no') : n === at ? 'now' : ''}"></i>`).join('');
      card.append(dots);
      const heading = document.createElement('h3');
      heading.tabIndex = -1;
      card.append(heading);
      if (!step) {
        const right = results.filter(Boolean).length;
        card.classList.add('end');
        heading.innerHTML = `<b>${right} / ${problem.steps.length}</b>`;
        heading.setAttribute('aria-label', `${right} of ${problem.steps.length} steps right`);
        const misses = problem.steps.filter((_, n) => !results[n]);
        if (misses.length) {
          const retry = document.createElement('p');
          retry.className = 'sim-quiz-retry';
          retry.setAttribute('aria-label', 'Missed steps');
          for (const missed of misses) {
            const chip = document.createElement('span');
            chip.title = missed.label;
            if (missed.symbol) chip.innerHTML = missed.symbol; else chip.textContent = missed.label;
            retry.append(chip);
          }
          card.append(retry);
        }
      } else {
        card.classList.remove('end');
        heading.innerHTML = step.promptHTML ?? '';
        if (!step.promptHTML) heading.textContent = step.prompt;
        const options = document.createElement('div');
        options.className = `opts${step.dial ? ' sim-quiz-dial' : ''}`;
        card.append(options);
        step.options.forEach((option, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          const key = document.createElement('kbd');
          key.className = 'k';
          key.textContent = 'ABCD'[index];
          button.append(key);
          if (step.dial) button.insertAdjacentHTML('beforeend', dial(parseFloat(option)));
          const text = document.createElement('span');
          text.className = 'o';
          text.textContent = option;
          button.append(text);
          if (picked !== null) {
            button.disabled = true;
            if (option === step.answer) {
              button.className = 'right';
              button.insertAdjacentHTML('beforeend', mark(true));
            } else if (option === picked) {
              button.className = 'wrong';
              button.insertAdjacentHTML('beforeend', mark(false));
            } else button.className = 'dim';
          }
          button.addEventListener('click', () => choose(option));
          options.append(button);
        });
      }
      if (!step || picked !== null) {
        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'primary sim-quiz-next';
        next.innerHTML = `${!step ? 'New problem' : at + 1 === problem.steps.length ? 'Finish' : 'Next'} <kbd aria-hidden="true">↵</kbd>`;
        if (step) {
          const feedback = document.createElement('div');
          feedback.id = 'sim-quiz-feedback';
          feedback.className = `sim-quiz-work${step.work ? ' math' : ''}`;
          const verdict = document.createElement('span');
          verdict.className = 'sr-only';
          verdict.textContent = picked === step.answer ? 'Right. ' : 'Not quite. ';
          const body = document.createElement('span');
          if (step.work) body.innerHTML = step.work; else body.textContent = step.explanation;
          feedback.append(verdict, body);
          card.append(feedback);
          next.setAttribute('aria-describedby', feedback.id);
        }
        next.addEventListener('click', advance);
        card.append(next);
        if (focus) next.focus();
      }
      if (focus && step && picked === null) heading.focus();
    }

    document.addEventListener('keydown', event => {
      if (rail.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.('input, select, textarea, [contenteditable]')) return;
      const index = 'abcd'.indexOf(event.key.toLowerCase()) >= 0 ? 'abcd'.indexOf(event.key.toLowerCase()) : '1234'.indexOf(event.key);
      const step = problem?.steps[at];
      if (index >= 0 && step && picked === null && step.options[index] !== undefined) {
        event.preventDefault();
        choose(step.options[index]);
      } else if (event.key === 'Enter' && (picked !== null || !step) && !event.target.closest?.('button, a')) {
        event.preventDefault();
        advance();
      }
    });

    function setMode(on) {
      toggle.setAttribute('aria-pressed', String(on));
      main.toggleAttribute('data-sim-quiz', on);
      diagram?.classList.toggle('sim-quiz-diagram', on);
      story.hidden = rail.hidden = newButton.hidden = !on;
      if (on) {
        start?.();
        nextProblem();
      } else {
        end?.();
      }
    }
    toggle.addEventListener('click', () => setMode(toggle.getAttribute('aria-pressed') !== 'true'));
    newButton.addEventListener('click', () => {
      nextProblem();
      card.querySelector('h3').focus();
    });
    if (new URLSearchParams(location.search).get('quiz') === '1') setMode(true);
  }

  const api = { mount, question, numeric, angleQuestion, shuffle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.SimQuiz = api;
})();
