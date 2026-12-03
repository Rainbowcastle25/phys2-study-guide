(() => {
  const { $, shuffle } = P2u;
  const { build, isCorrect, formatTime, questionTime } = P2Exam;
  const setup = $('#setup');
  const question = $('#question');
  const results = $('#results');
  const answerForm = $('#answer-form');
  const parts = $('#parts');
  const submit = $('#submit');
  const next = $('#next');
  let questions, index, scores, responses, started, interval;

  $('#topics').innerHTML = P2.topics.map(topic =>
    `<label><input type="checkbox" name="topic" value="${topic.id}" checked><span>${topic.title}</span></label>`
  ).join('');
  const topicInputs = [...setup.querySelectorAll('[name="topic"]')];

  function updateSetup() {
    const count = topicInputs.filter(input => input.checked).length;
    $('#topic-count').textContent = `${count} ${count === 1 ? 'topic' : 'topics'}`;
    $('#start').disabled = count === 0;
    $('#budget').textContent = `${formatTime(questionTime * Number(setup.elements.count.value))} total`;
  }

  setup.addEventListener('change', updateSetup);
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
    questions = build(selected, Number(setup.elements.count.value), shuffle);
    index = 0;
    scores = [];
    setup.hidden = true;
    question.hidden = false;
    showQuestion();
  });

  function showQuestion() {
    const item = questions[index];
    responses = item.parts.map(() => '');
    $('#position').textContent = `Question ${index + 1} of ${questions.length}`;
    $('#progress').innerHTML = questions.map((_, i) =>
      `<span class="${i === index ? 'current' : i < index ? 'done' : ''}"></span>`
    ).join('');
    $('#question-title').textContent = item.topic.title;
    $('#prompt').innerHTML = item.prompt;
    parts.innerHTML = item.parts.map((part, i) => {
      const control = part.options
        ? `<select id="part-${i}" data-part="${i}"><option value="">Choose…</option>${
          part.options.map((option, j) => `<option value="${j}">${option}</option>`).join('')
        }</select>`
        : `<input id="part-${i}" data-part="${i}" type="text" autocomplete="off" spellcheck="false"
            aria-describedby="unit-${i}"><span class="unit" id="unit-${i}">${part.unit}</span>`;
      return `<li>
        <div class="exam-part-label"><span class="mono muted" aria-hidden="true">(${'abcd'[i]})</span><label for="part-${i}">${part.label}</label></div>
        <div class="exam-answer">${control}<span class="exam-mark" hidden></span></div>
      </li>`;
    }).join('');
    $('#notation').hidden = false;
    $('#feedback').hidden = true;
    submit.hidden = false;
    next.hidden = true;
    started = Date.now();
    drawClock(questionTime);
    interval = setInterval(() => {
      const elapsed = Date.now() - started;
      if (elapsed >= questionTime) finishQuestion(elapsed);
      else drawClock(questionTime - elapsed);
    }, 200);
    $('#question-title').focus();
  }

  function drawClock(remaining) {
    const time = formatTime(remaining);
    const display = $('#remaining');
    if (display.textContent !== time) display.textContent = time;
    $('#clock').classList.toggle('low', remaining <= 60 * 1000);
    $('#ring').setAttribute('stroke-dasharray', `${Math.min(100, remaining / questionTime * 100)} 100`);
  }

  parts.addEventListener('input', event => {
    const { dataset, value } = event.target;
    if (dataset.part === undefined || submit.hidden) return;
    const elapsed = Date.now() - started;
    if (elapsed >= questionTime) {
      finishQuestion(elapsed);
      return;
    }
    responses[Number(dataset.part)] = value;
  });

  answerForm.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input') && !event.isComposing) {
      event.preventDefault();
      const i = Number(event.target.dataset.part);
      const nextControl = $('#part-' + (i + 1));
      (nextControl || submit).focus();
    }
  });
  answerForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!submit.hidden) finishQuestion(Date.now() - started);
  });

  function finishQuestion(duration) {
    clearInterval(interval);
    const timedOut = duration >= questionTime;
    const elapsed = Math.min(questionTime, Math.max(0, duration));
    drawClock(questionTime - elapsed);
    const item = questions[index];
    const marks = [...parts.querySelectorAll('.exam-mark')];
    let correct = 0;
    $('#solutions').innerHTML = item.parts.map((part, i) => {
      const answered = responses[i].trim() !== '';
      const right = isCorrect(part, responses[i]);
      if (right) correct++;
      const control = $('#part-' + i);
      control.value = responses[i];
      control.disabled = true;
      marks[i].textContent = right ? '✓' : answered ? '×' : '—';
      marks[i].classList.add(right ? 'ok' : 'missed');
      const status = right ? 'Correct' : answered ? 'Incorrect' : 'Unanswered';
      marks[i].title = status;
      marks[i].setAttribute('aria-label', status);
      marks[i].setAttribute('role', 'img');
      marks[i].hidden = false;
      return `<li><span class="mono muted">(${'abcd'[i]})</span><span class="math">${part.solution}</span></li>`;
    }).join('');
    scores.push({ correct, total: item.parts.length, elapsed, timedOut, topic: item.topic });
    $('#notation').hidden = true;
    $('#grade').textContent = `${timedOut ? 'Time’s up. ' : ''}${correct} of ${item.parts.length} parts correct`;
    $('#feedback').hidden = false;
    submit.hidden = true;
    next.textContent = index + 1 === questions.length ? 'See results' : 'Next question';
    next.hidden = false;
    $('#grade').focus();
  }

  next.addEventListener('click', () => {
    index++;
    if (index < questions.length) showQuestion();
    else showResults();
  });

  function showResults() {
    const correct = scores.reduce((sum, score) => sum + score.correct, 0);
    const total = scores.reduce((sum, score) => sum + score.total, 0);
    const used = scores.reduce((sum, score) => sum + score.elapsed, 0);
    $('#summary').innerHTML = `<div><b>${Math.round(100 * correct / total)}%</b>score</div>
      <div><b>${correct}/${total}</b>parts correct</div><div><b>${formatTime(used)}</b>time used</div>`;
    $('#scores').innerHTML = scores.map((score, i) => `<tr>
      <th scope="row">${i + 1}. <a href="guide.html#${score.topic.id}">${score.topic.title}</a></th>
      <td>${score.correct}/${score.total}</td>
      <td>${formatTime(score.elapsed)}${score.timedOut ? '<span>Timed out</span>' : ''}</td>
    </tr>`).join('');
    question.hidden = true;
    results.hidden = false;
    $('#results-title').focus();
  }

  $('#retry').addEventListener('click', () => {
    results.hidden = true;
    setup.hidden = false;
    $('#start').focus();
  });
  updateSetup();
})();
