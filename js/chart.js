const SVG_NS = 'http://www.w3.org/2000/svg';
const HEIGHT = 360;
const MARGIN = { top: 36, right: 32, bottom: 50, left: 40 };
const TICK_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.append(node);
  return node;
}

function tickStep(max) {
  const wanted = max / 7;
  const fixed = TICK_STEPS.find((step) => step >= wanted);
  if (fixed) return fixed;
  const magnitude = 10 ** Math.ceil(Math.log10(wanted));
  return magnitude;
}

export function renderChart(container, rows, labels) {
  container.querySelector('svg')?.remove();
  const tooltip = container.querySelector('.tooltip') || createTooltip(container);
  tooltip.hidden = true;

  const width = Math.max(container.clientWidth, MARGIN.left + MARGIN.right + 60);
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const step = plotHeight / rows.length;
  const barHeight = Math.min(40, step * 0.88);
  const max = Math.max(rows[rows.length - 1]?.prospects || 0, 1);
  const x = (value) => MARGIN.left + (value / max) * plotWidth;

  const svg = el('svg', { width, height: HEIGHT, viewBox: `0 0 ${width} ${HEIGHT}`, role: 'img', 'aria-label': labels.chartTitle });
  const grid = el('g', {}, svg);
  const axis = el('g', {}, svg);

  const interval = tickStep(max);
  for (let value = 0; value <= max + 1e-9; value += interval) {
    const px = x(value);
    el('line', { class: 'grid', x1: px, x2: px, y1: MARGIN.top, y2: MARGIN.top + plotHeight }, grid);
    const text = el('text', { x: px, y: MARGIN.top + plotHeight + 15, 'text-anchor': 'middle' }, axis);
    text.textContent = labels.people(value);
  }

  const bars = el('g', {}, svg);
  rows.forEach((row, index) => {
    const top = MARGIN.top + index * step;
    const center = top + step / 2;
    const y = center - barHeight / 2;

    el('line', { class: 'grid', x1: MARGIN.left, x2: MARGIN.left + plotWidth, y1: top, y2: top }, grid);
    const label = el('text', { x: MARGIN.left - 4, y: center + 3, 'text-anchor': 'end' }, axis);
    label.textContent = row.month;

    for (const key of ['prospects', 'leads', 'customers']) {
      el('rect', { class: `bar--${key}`, x: MARGIN.left, y, width: Math.max(x(row[key]) - MARGIN.left, 0), height: barHeight }, bars);
    }

    const hit = el('rect', { x: MARGIN.left, y: top, width: plotWidth, height: step, fill: 'transparent' }, bars);
    hit.addEventListener('mousemove', (event) => showTooltip(event, row));
    hit.addEventListener('mouseleave', () => { tooltip.hidden = true; });
  });
  el('line', { class: 'grid', x1: MARGIN.left, x2: MARGIN.left + plotWidth, y1: MARGIN.top + plotHeight, y2: MARGIN.top + plotHeight }, grid);

  const title = el('text', {
    transform: `translate(24 ${MARGIN.top + plotHeight / 2}) rotate(-90)`,
    'text-anchor': 'middle',
  }, axis);
  title.textContent = labels.months;

  container.prepend(svg);

  function showTooltip(event, row) {
    const box = container.getBoundingClientRect();
    tooltip.innerHTML = `<div>${labels.month} #${row.month}</div>`
      + `<div>${labels.prospects}: ${row.prospects}</div>`
      + `<div>${labels.leads}: ${row.leads}</div>`
      + `<div>${labels.customers}: ${row.customers}</div>`;
    tooltip.hidden = false;
    const left = Math.min(event.clientX - box.left, box.width - tooltip.offsetWidth - 4);
    tooltip.style.left = `${Math.max(left, 0)}px`;
    tooltip.style.top = `${event.clientY - box.top - tooltip.offsetHeight / 2}px`;
  }
}

function createTooltip(container) {
  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.hidden = true;
  container.append(tooltip);
  return tooltip;
}
