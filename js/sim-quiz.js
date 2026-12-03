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

  function mount({ create, start, end, reveal }) {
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
    rail.innerHTML = '<h2>Quiz</h2><ol class="sim-quiz-history" aria-label="Completed steps"></ol><div class="sim-quiz-card"></div>';
    (originalRail ?? layout.querySelector('.duo')).after(rail);
    const history = rail.querySelector('ol');
    const card = rail.lastElementChild;
    let problem, at, picked, right;

    function nextProblem() {
      main.querySelectorAll('[data-quiz-shown]').forEach(el => el.removeAttribute('data-quiz-shown'));
      problem = create();
      story.textContent = problem.story;
      at = 0;
      picked = null;
      right = 0;
      history.replaceChildren();
      render();
    }

    function render(focus = false) {
      const step = problem.steps[at];
      card.replaceChildren();
      const heading = document.createElement('h3');
      heading.tabIndex = -1;
      if (step) {
        const progress = document.createElement('p');
        progress.className = 'sim-quiz-progress';
        progress.textContent = `Step ${at + 1} of ${problem.steps.length} · ${step.label}`;
        card.append(progress);
      }
      heading.textContent = step?.prompt ?? `${right} / ${problem.steps.length} steps right.`;
      card.append(heading);
      if (step) {
        const options = document.createElement('div');
        options.className = 'opts';
        card.append(options);
        step.options.forEach((option, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          const key = document.createElement('span');
          key.className = 'k';
          key.textContent = 'ABCD'[index];
          button.append(key, document.createTextNode(option));
          if (picked !== null) {
            button.disabled = true;
            if (option === step.answer) {
              button.className = 'right';
              button.append(' ✓');
            } else if (option === picked) {
              button.className = 'wrong';
              button.append(' ✗');
            }
          }
          button.addEventListener('click', () => {
            picked = option;
            if (picked === step.answer) right++;
            const names = (step.reveal ?? '').split(' ').filter(Boolean);
            for (const name of names) {
              main.querySelectorAll(`[data-quiz-reveal~="${name}"]`).forEach(el => el.setAttribute('data-quiz-shown', ''));
              reveal?.(name);
            }
            render(true);
          });
          options.append(button);
        });
      }
      if (!step || picked !== null) {
        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'primary sim-quiz-next';
        next.textContent = !step ? 'New problem' : at + 1 === problem.steps.length ? 'Finish' : 'Next step';
        if (step) {
          const feedback = document.createElement('p');
          feedback.id = 'sim-quiz-feedback';
          feedback.textContent = `${picked === step.answer ? 'Right.' : 'Not quite.'} ${step.explanation}`;
          card.append(feedback);
          next.setAttribute('aria-describedby', feedback.id);
        }
        next.addEventListener('click', () => {
          if (!step) {
            nextProblem();
            card.querySelector('h3').focus();
            return;
          }
          const item = document.createElement('li');
          item.textContent = `${step.label} · ${step.answer} ${picked === step.answer ? '✓' : '✗'}`;
          history.append(item);
          at++;
          picked = null;
          render(true);
        });
        card.append(next);
        if (focus && step) next.focus();
      }
      if (focus && picked === null) heading.focus();
    }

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

  const api = { mount, question, numeric, shuffle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.SimQuiz = api;
})();
