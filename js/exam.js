(() => {
  const { $, shuffle } = P2u;
  const { build, isCorrect, formatTime, examDuration } = P2Exam;
  const setup = $('#setup');
  const setupView = $('#setup-view');
  const finalSetup = $('#final-setup');
  const jump = $('#exam-jump');
  const derivation = $('#derivation');
  const question = $('#question');
  const results = $('#results');
  const answerForm = $('#answer-form');
  const parts = $('#parts');
  const submit = $('#submit');
  const previous = $('#previous');
  const next = $('#next');
  const difficulty = $('#difficulty');
  const figure = $('#figure');
  const scoreList = $('#scores');
  const tabs = [$('#tab-question'), $('#tab-equations')];
  const panels = [answerForm, $('#equations')];
  const difficultyHints = ['A starting hint for each problem.', 'Solve each problem on your own.', 'Fewer guided steps and a follow-up calculation.'];
  const partLetter = i => String.fromCharCode(97 + i);
  let questions, index, startedAt, openedAt, budget, interval, finalMode;

  $('#topics').innerHTML = P2.topics.map(topic =>
    `<label><input type="checkbox" name="topic" value="${topic.id}" checked><span>${topic.title}</span></label>`
  ).join('');
  const topicInputs = [...setup.querySelectorAll('[name="topic"]')];

  function updateSetup() {
    const count = topicInputs.filter(input => input.checked).length;
    $('#topic-count').textContent = `${count} ${count === 1 ? 'topic' : 'topics'}`;
    $('#start').disabled = count === 0;
    $('#budget').textContent = formatTime(examDuration(Number(setup.elements.count.value)));
    const level = Number(difficulty.value);
    difficulty.setAttribute('aria-valuetext', ['Easy', 'Standard', 'Hard'][level]);
    $('#difficulty-help').textContent = difficultyHints[level];
  }

  setup.addEventListener('change', updateSetup);
  difficulty.addEventListener('input', updateSetup);
  $('#all').addEventListener('click', () => {
    topicInputs.forEach(input => { input.checked = true; });
    updateSetup();
  });
  $('#none').addEventListener('click', () => {
    topicInputs.forEach(input => { input.checked = false; });
    updateSetup();
  });
  setup.addEventListener('submit', event => {
    event.preventDefault();
    const selected = P2.topics.filter((_, ti) => topicInputs[ti].checked);
    if (!selected.length) return;
    const count = Number(setup.elements.count.value);
    startExam(build(selected, count, shuffle, Number(difficulty.value)), examDuration(count), false);
  });

  $('#final-mode').addEventListener('click', () => {
    setupView.hidden = true;
    finalSetup.hidden = false;
    $('h2', finalSetup).focus();
  });
  $('#back-setup').addEventListener('click', () => {
    finalSetup.hidden = true;
    setupView.hidden = false;
    $('#final-mode').focus();
  });
  $('#start-final').addEventListener('click', () => {
    startExam(P2FinalExam.build(P2.topics), P2FinalExam.duration, true);
  });

  function startExam(items, duration, preset) {
    if (interval) return;
    finalMode = preset;
    budget = duration;
    const problemCount = items.filter(item => !item.proof).length;
    questions = items.map((item, i) => ({
      ...item, responses: item.parts.map(() => ''), derivation: '', visited: false, elapsed: 0,
      number: item.proof ? i - problemCount + 1 : i + 1
    }));
    const jumpButtons = proof => questions.map((item, i) => {
      if (Boolean(item.proof) !== proof) return '';
      return `<button type="button" data-question="${i}" aria-label="${proof ? 'Challenge' : 'Problem'} ${item.number}">${item.number}</button>`;
    }).join('');
    if (finalMode) {
      $('#problem-links').innerHTML = jumpButtons(false);
      $('#challenge-links').innerHTML = jumpButtons(true);
    }
    jump.hidden = !finalMode;
    $('#progress').hidden = finalMode;
    index = 0;
    setupView.hidden = true;
    finalSetup.hidden = true;
    question.hidden = false;
    // A monotonic deadline keeps the countdown independent of system clock changes.
    startedAt = openedAt = performance.now();
    interval = setInterval(updateClock, 200);
    updateClock(startedAt);
    showQuestion();
  }

  function showQuestion() {
    const item = questions[index];
    item.visited = true;
    if (finalMode) {
      const group = item.proof ? $('#challenge-links') : $('#problem-links');
      $('#position').textContent = `${item.proof ? 'Challenge' : 'Problem'} ${item.number} of ${group.children.length}`;
      $('[aria-current]', jump)?.removeAttribute('aria-current');
      $(`[data-question="${index}"]`, group).setAttribute('aria-current', 'step');
    } else {
      $('#position').textContent = `Question ${index + 1} of ${questions.length}`;
      $('#progress').innerHTML = questions.map((entry, i) =>
        `<span class="${i === index ? 'current' : entry.visited ? 'visited' : ''}"></span>`
      ).join('');
    }
    $('#question-title').textContent = item.title || item.topic.title;
    $('#prompt').innerHTML = item.prompt;
    drawFigure(figure, item.figure);
    $('#hint').hidden = !item.hint;
    $('#hint').textContent = item.hint ? `Hint: ${item.hint}` : '';
    parts.hidden = $('#notation').hidden = Boolean(item.proof);
    $('#proof').hidden = !item.proof;
    derivation.value = item.derivation;
    $('#proof-symbols').textContent = P2ExamProof.notation[item.proof] || '';
    parts.innerHTML = item.parts.map((part, i) => {
      const control = part.options
        ? `<select id="part-${i}" data-part="${i}"><option value="">Choose…</option>${
          part.options.map((option, j) => `<option value="${j}">${option}</option>`).join('')
        }</select>`
        : `<input id="part-${i}" data-part="${i}" type="text" autocomplete="off" spellcheck="false"
            aria-describedby="unit-${i}"><span class="unit" id="unit-${i}">${part.unit}</span>`;
      return `<li>
        <div class="exam-part-label"><span class="mono muted" aria-hidden="true">(${partLetter(i)})</span><label for="part-${i}">${part.label}</label></div>
        <div class="exam-answer">${control}</div>
      </li>`;
    }).join('');
    item.responses.forEach((value, i) => { $('#part-' + i).value = value; });
    showTab(0, false);
    previous.disabled = index === 0;
    next.disabled = index === questions.length - 1;
    $('#question-title').focus();
  }

  function showTab(which, focus = true) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === which));
      tab.tabIndex = i === which ? 0 : -1;
      panels[i].hidden = i !== which;
    });
    if (focus) tabs[which].focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showTab(i));
    tab.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); showTab(1 - i); }
    });
  });

  function drawFigure(slot, diagram) {
    slot.replaceChildren();
    if (diagram?.template) slot.append(document.getElementById(diagram.template).content.cloneNode(true));
    else if (diagram) slot.append(P2ExamFigure(diagram));
    slot.hidden = !diagram;
  }

  $('#theme').addEventListener('click', () => {
    if (!question.hidden) drawFigure(figure, questions[index].figure);
    if (!results.hidden) [...scoreList.children].forEach((row, i) => {
      const slot = $('details[open] .review-figure', row);
      if (slot) drawFigure(slot, questions[i].figure);
    });
  });

  function updateClock(now = performance.now()) {
    if (!interval) return false;
    const remaining = Math.max(0, Math.min(budget, budget - (now - startedAt)));
    const time = displayTime(remaining);
    const display = $('#remaining');
    if (display.textContent !== time) display.textContent = time;
    $('#clock').classList.toggle('low', remaining <= 60 * 1000);
    $('#ring').setAttribute('stroke-dasharray', `${remaining / budget * 100} 100`);
    if (remaining > 0) return true;
    finishExam(startedAt + budget, true);
    return false;
  }

  function displayTime(ms) {
    const time = formatTime(ms);
    if (!finalMode) return time;
    const [minutes, seconds] = time.split(':');
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${seconds}`;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock();
  });

  parts.addEventListener('input', event => {
    const { dataset, value } = event.target;
    if (dataset.part !== undefined && updateClock()) {
      questions[index].responses[Number(dataset.part)] = value;
    }
  });

  derivation.addEventListener('input', () => {
    if (updateClock()) questions[index].derivation = derivation.value;
  });

  answerForm.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input') && !event.isComposing) {
      event.preventDefault();
      const i = Number(event.target.dataset.part);
      const nextControl = $('#part-' + (i + 1));
      (nextControl || (next.disabled ? submit : next)).focus();
    }
  });
  answerForm.addEventListener('submit', event => {
    event.preventDefault();
    const now = performance.now();
    if (updateClock(now)) finishExam(now, false);
  });

  function move(target) {
    const now = performance.now();
    if (!updateClock(now) || target === index || target < 0 || target >= questions.length) return;
    questions[index].elapsed += Math.max(0, now - openedAt);
    openedAt = now;
    index = target;
    showQuestion();
  }

  previous.addEventListener('click', () => move(index - 1));
  next.addEventListener('click', () => move(index + 1));
  jump.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) move(Number(button.dataset.question));
  });

  function finishExam(endedAt, timedOut) {
    clearInterval(interval);
    interval = undefined;
    questions[index].elapsed += Math.max(0, endedAt - openedAt);
    // Numeric problems precede the proof challenges in the preset.
    const problems = questions.filter(item => !item.proof);
    const proofs = questions.filter(item => item.proof);
    const scores = problems.map(item => item.parts.map((part, i) => isCorrect(part, item.responses[i])));
    const verdicts = proofs.map(item => P2ExamProof.isCorrect(item.proof, item.derivation));
    const marks = scores.flat();
    const correct = marks.filter(Boolean).length;
    const total = marks.length;
    $('#results-title').textContent = timedOut ? 'Time’s up' : 'Results';
    const problemScore = `<div><b>${correct}/${total}</b>${finalMode ? 'problem parts correct' : 'parts correct'}</div>`;
    $('#summary').innerHTML = (finalMode
      ? `${problemScore}<div><b>${verdicts.filter(Boolean).length}/${proofs.length}</b>challenges correct</div>`
      : `<div><b>${Math.round(100 * correct / total)}%</b>score</div>${problemScore}`)
      + `<div><b>${displayTime(endedAt - startedAt)}</b>time used</div>`;
    $('#final-results').hidden = !finalMode;
    $('#proof-scores').innerHTML = proofs.map((item, i) => {
      const right = verdicts[i];
      return `<li class="exam-verdict"><strong>${item.title}</strong>
        <span class="exam-mark ${right ? 'ok' : 'missed'}"><span aria-hidden="true">${right ? '✓' : '×'}</span>
        ${right ? 'Correct' : 'Incorrect'}</span></li>`;
    }).join('');
    scoreList.innerHTML = problems.map((item, i) => `<li><details>
      <summary><span>${i + 1}. ${item.title || item.topic.title}</span>
        <span class="mono">${scores[i].filter(Boolean).length}/${item.parts.length} correct</span>
        <span class="mono" aria-label="Time on question">${displayTime(item.elapsed)}</span></summary>
      <div class="exam-solutions">
        <p>${item.prompt}</p>
        ${item.figure ? '<div class="review-figure"></div>' : ''}
        ${item.setupStep ? `<p class="math"><b>${item.setupStep.label}</b><br>${item.setupStep.solution}</p>` : ''}
        <ol>${item.parts.map((part, j) => {
          const right = scores[i][j], answered = item.responses[j].trim() !== '';
          const status = right ? 'Correct' : answered ? 'Incorrect' : 'Unanswered';
          const mark = right ? '✓' : answered ? '×' : '—';
          return `<li><span class="exam-mark ${right ? 'ok' : 'missed'}" role="img" aria-label="${status}" title="${status}">${mark}</span>
            <b>(${partLetter(j)}) ${part.label}</b>
            ${answered ? '<div class="muted">Your answer: <span class="exam-response"></span></div>' : ''}
            <div class="math">${part.solution}</div></li>`;
        }).join('')}</ol>
        <a href="guide.html#${item.topic.id}">Review topic</a>
      </div></details></li>`
    ).join('');
    [...scoreList.children].forEach((row, i) => {
      const item = problems[i];
      row.querySelectorAll('.exam-solutions li').forEach((line, j) => {
        const answer = $('.exam-response', line);
        if (!answer) return;
        const part = item.parts[j];
        answer.textContent = part.options ? part.options[item.responses[j]] : `${item.responses[j].trim()} ${part.unit}`;
      });
      if (item.figure) {
        const details = $('details', row);
        details.addEventListener('toggle', () => {
          if (details.open) drawFigure($('.review-figure', row), item.figure);
        });
      }
    });
    question.hidden = true;
    results.hidden = false;
    $('#results-title').focus();
  }

  $('#retry').addEventListener('click', () => {
    results.hidden = true;
    setupView.hidden = false;
    $(finalMode ? '#final-mode' : '#start').focus();
  });
  updateSetup();
})();
