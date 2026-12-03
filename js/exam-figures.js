// Draw the givens for the generated problem. Prompts carry the same information
// in text so the diagrams also work as optional visual aids.
window.P2ExamFigure = figure => {
  const canvas = document.createElement('canvas');
  canvas.className = 'exam-figure';
  canvas.width = 760;
  canvas.height = 340;
  canvas.setAttribute('role', 'img');
  const ctx = canvas.getContext('2d');
  const theme = getComputedStyle(document.documentElement);
  const [ink, blue, red, muted, paper] = ['--ink', '--structure', '--accent-text', '--muted', '--surface']
    .map(name => theme.getPropertyValue(name).trim());
  ctx.scale(2, 2);
  ctx.font = '15px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  function line(points, color = ink) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function label(text, x, y, color = ink) {
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function circle(x, y, r, color = ink, fill = paper) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function arrow(x, y, x2, y2, color = ink) {
    const angle = Math.atan2(y2 - y, x2 - x);
    line([[x, y], [x2, y2]], color);
    line([[x2 - 8 * Math.cos(angle - 0.45), y2 - 8 * Math.sin(angle - 0.45)],
      [x2, y2], [x2 - 8 * Math.cos(angle + 0.45), y2 - 8 * Math.sin(angle + 0.45)]], color);
  }

  function measure(from, to, y, text) {
    line([[from, y - 4], [from, y + 4]], muted);
    line([[to, y - 4], [to, y + 4]], muted);
    line([[from, y], [to, y]], muted);
    label(text, (from + to) / 2, y + 14, muted);
  }

  function component(type, x, y, text) {
    if (type === 'R') {
      line([[-28, 0], [-22, 0], [-17, -8], [-9, 8], [-1, -8], [7, 8], [15, -8], [22, 0], [28, 0]]
        .map(([a, b]) => [x + a, y + b]));
    } else if (type === 'C' || type === 'DC') {
      line([[x - 28, y], [x - 4, y]]);
      line([[x + 4, y], [x + 28, y]]);
      line([[x - 4, y - 8], [x - 4, y + 8]]);
      const radius = type === 'DC' ? 14 : 8;
      line([[x + 4, y - radius], [x + 4, y + radius]]);
    } else if (type === 'AC') {
      circle(x, y, 14);
      label('~', x, y);
      line([[x - 28, y], [x - 14, y]]);
      line([[x + 14, y], [x + 28, y]]);
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 28, y);
      for (let i = 0; i < 4; i++) ctx.arc(x - 21 + i * 14, y, 7, Math.PI, 2 * Math.PI);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    label(text, x, y - 24);
  }

  function field(glyph, xs, ys) {
    for (const x of xs) for (const y of ys) label(glyph, x, y, blue);
  }

  let description;
  switch (figure.kind) {
    case 'charges':
      arrow(26, 73, 352, 73, muted);
      label('x', 352, 55, muted);
      circle(74, 73, 8, red, red);
      circle(190, 73, 4, ink, ink);
      circle(306, 73, 8, blue, blue);
      label(figure.left, 74, 45, red);
      label('P', 190, 45);
      label(figure.right, 306, 45, blue);
      measure(74, 190, 106, figure.gap);
      measure(190, 306, 106, figure.gap);
      description = `The point P is ${figure.gap} from each charge, between ${figure.left} and ${figure.right}.`;
      break;
    case 'sphere':
    case 'plates': {
      const plates = figure.kind === 'plates';
      circle(190, 85, 40, ink, theme.getPropertyValue('--grid').trim());
      ctx.setLineDash([4, 5]);
      circle(190, 85, 20, blue, '');
      circle(190, 85, 80, blue, '');
      ctx.setLineDash([]);
      label('R/2', 184, 84, blue);
      label('R', 220, 63);
      label('2R', 279, 84, blue);
      description = plates
        ? 'Looking down on the circular plates. Dashed circular paths at R/2 and 2R surround the same center.'
        : 'Cross section of the charged sphere. Concentric dashed contours are marked R/2 and 2R.';
      break;
    }
    case 'circuit': {
      const { source, components } = figure;
      let end = 38;
      components.forEach(([type, text], i) => {
        const x = components.length === 3 ? 87 + 103 * i : 108 + 164 * i;
        line([[end, 57], [x - 28, 57]]);
        component(type, x, 57, text);
        end = x + 28;
      });
      line([[end, 57], [342, 57], [342, 132], [218, 132]]);
      component(source === 'AC' ? 'AC' : 'DC', 190, 132, source);
      line([[162, 132], [38, 132], [38, 57]]);
      description = `Single series loop with a ${source} source and components labeled ${components.map(([, text]) => text).join(', ')}.`;
      break;
    }
    case 'junction':
      label(figure.high, 46, 50);
      label(figure.low, 46, 123);
      line([[76, 50], [91, 50]]);
      line([[76, 123], [91, 123]]);
      component('R', 119, 50, figure.resistances[0]);
      component('R', 119, 123, figure.resistances[1]);
      line([[147, 50], [190, 50], [190, 123], [147, 123]]);
      circle(190, 86, 4, ink, ink);
      line([[190, 86], [225, 86]]);
      component('R', 253, 86, figure.resistances[2]);
      line([[281, 86], [326, 86], [326, 105]]);
      line([[316, 105], [336, 105]]);
      line([[320, 111], [332, 111]]);
      line([[324, 117], [328, 117]]);
      description = `The ${figure.high} and ${figure.low} rails connect through ${figure.resistances[0]} and ${figure.resistances[1]} to one junction. The ${figure.resistances[2]} load connects the junction to ground.`;
      break;
    case 'electron':
      field('⊙', [105, 162, 219, 276], [40, 130]);
      circle(143, 84, 10, blue, paper);
      label('−', 143, 84, blue);
      arrow(162, 84, 248, 84);
      label('v', 206, 67);
      label('B out of page', 190, 153, blue);
      description = 'Electron moving to the right in a uniform magnetic field pointing out of the page.';
      break;
    case 'moment': {
      const angle = figure.theta * Math.PI / 180;
      arrow(130, 130, 272, 130, blue);
      label('B', 286, 130, blue);
      arrow(130, 130, 130 + Math.cos(angle) * 108, 130 - Math.sin(angle) * 108);
      label('μ', 140 + Math.cos(angle) * 108, 119 - Math.sin(angle) * 108);
      ctx.beginPath();
      ctx.arc(130, 130, 43, -angle, 0);
      ctx.strokeStyle = muted;
      ctx.stroke();
      label(`${figure.theta}°`, 130 + 65 * Math.cos(angle / 2), 129 - 65 * Math.sin(angle / 2), muted);
      description = `The moment vector μ makes an angle of ${figure.theta} degrees with the magnetic field B.`;
      break;
    }
    case 'wires':
      field('⊙', [106], [66]);
      field(figure.opposite ? '⊗' : '⊙', [274], [66]);
      label(figure.first, 106, 43);
      label(figure.second, 274, 43);
      measure(106, 274, 100, figure.gap);
      description = `End-on view of ${figure.first} and ${figure.second} wires ${figure.gap} apart carrying ${figure.opposite ? 'opposite' : 'parallel'} currents.`;
      break;
    case 'coil':
      field('⊙', [80, 122, 163, 216, 256, 298], [35, 83, 129]);
      line([[143, 35], [237, 35], [237, 129], [143, 129], [143, 35]]);
      measure(143, 237, 144, figure.side);
      label('B', 315, 38, blue);
      description = `Square coil with ${figure.side} sides in a field normal to the coil, pointing out of the page.`;
      break;
    case 'rails':
      field('⊗', [111, 156, 201, 302], [39, 85, 134]);
      line([[316, 57], [82, 57], [82, 114], [316, 114]]);
      line([[242, 48], [242, 123]], blue);
      arrow(252, 85, 280, 85);
      label(figure.speed, 276, 105);
      label(figure.gap, 44, 85, muted);
      label('B', 317, 39, blue);
      description = `The rails are joined on the left. A bar spans their ${figure.gap} gap and moves right at ${figure.speed} in a field into the page.`;
      break;
  }
  canvas.setAttribute('aria-label', description);
  return canvas;
};
