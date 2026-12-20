import { calculate, monthlyBreakdown, monthsBetween, percentOf } from './calc.js';
import { renderChart } from './chart.js';
import { CURRENCIES, fillCurrencies, formatDate, setLanguage, t } from './i18n.js';

const $ = (id) => document.getElementById(id);

const inputs = {
  language: $('language'),
  currency: $('currency'),
  start: $('start'),
  end: $('end'),
  revenue: $('revenue'),
  order: $('order'),
  leadRate: $('lead-rate'),
  prospectRate: $('prospect-rate'),
};

const number = (input) => Number.parseFloat(input.value) || 0;

function updateSlider(input) {
  const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.parentElement.style.setProperty('--pct', `${pct}%`);
  input.parentElement.nextElementSibling.textContent = `${Number(input.value).toFixed(2)}%`;
}

function updateStat(name, value, pct) {
  $(`${name}-value`).textContent = value.toLocaleString('en-US');
  $(`${name}-pct`).textContent = `${Math.round(pct)}%`;
  $(`${name}-bar`).style.width = `${Math.min(pct, 100)}%`;
}

function update() {
  if (inputs.end.value < inputs.start.value) inputs.end.value = inputs.start.value;
  inputs.end.min = inputs.start.value;
  $('start-text').textContent = formatDate(inputs.start.value);
  $('end-text').textContent = formatDate(inputs.end.value);

  [inputs.leadRate, inputs.prospectRate].forEach(updateSlider);

  const totals = calculate({
    revenue: number(inputs.revenue),
    orderValue: number(inputs.order),
    leadRate: number(inputs.leadRate),
    prospectRate: number(inputs.prospectRate),
  });

  updateStat('prospects', totals.prospects, totals.prospects ? 100 : 0);
  updateStat('leads', totals.leads, percentOf(totals.leads, totals.prospects));
  updateStat('customers', totals.customers, percentOf(totals.customers, totals.prospects));

  const months = monthsBetween(inputs.start.value, inputs.end.value);
  renderChart($('chart'), monthlyBreakdown(totals, months), {
    chartTitle: t('chartTitle'),
    month: t('month'),
    months: t('months'),
    prospects: t('prospects'),
    leads: t('leads'),
    customers: t('customers'),
    people: t('people'),
  });
}

function applyLanguage() {
  setLanguage(inputs.language.value);
  fillCurrencies(inputs.currency, inputs.currency.dataset.code || 'USD');
  update();
}

function applyCurrency() {
  inputs.currency.dataset.code = inputs.currency.value;
  const { symbol } = CURRENCIES[inputs.currency.value];
  document.querySelectorAll('[data-currency-symbol]').forEach((node) => {
    node.textContent = symbol;
  });
}

inputs.language.addEventListener('change', applyLanguage);
inputs.currency.addEventListener('change', applyCurrency);
[inputs.start, inputs.end, inputs.revenue, inputs.order, inputs.leadRate, inputs.prospectRate]
  .forEach((input) => input.addEventListener('input', update));

new ResizeObserver(update).observe($('chart'));

applyLanguage();
