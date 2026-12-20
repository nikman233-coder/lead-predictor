const FLAGS = {
  en: `<svg viewBox="0 0 17 12"><rect width="17" height="12" fill="#fff"/>
    <g fill="#d0243a"><rect width="17" height="1"/><rect y="2" width="17" height="1"/><rect y="4" width="17" height="1"/><rect y="6" width="17" height="1"/><rect y="8" width="17" height="1"/><rect y="10" width="17" height="1"/><rect y="11" width="17" height="1"/></g>
    <rect width="7.5" height="6.500" fill="#2a3b8f"/></svg>`,
  bg: `<svg viewBox="0 0 17 12"><rect width="17" height="12" fill="#fff"/><rect y="4" width="17" height="4" fill="#00966e"/><rect y="8" width="17" height="4" fill="#d62612"/></svg>`,
};

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  bg: ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'],
};

export const CURRENCIES = {
  USD: { symbol: '$', names: { en: 'US Dollar', bg: 'Щатски долар' } },
  EUR: { symbol: '€', names: { en: 'Euro', bg: 'Евро' } },
  GBP: { symbol: '£', names: { en: 'British Pound', bg: 'Британска лира' } },
  BGN: { symbol: 'лв.', names: { en: 'Bulgarian Lev', bg: 'Български лев' } },
};

const DICTIONARY = {
  en: {
    language: 'Language',
    currency: 'Currency',
    campaignStart: 'Campaign Start',
    campaignEnd: 'Campaign End',
    totalRevenue: 'Total Revenue',
    avgOrderValue: 'Avg. Order Value',
    prospects: 'Prospects',
    leads: 'Leads',
    customers: 'Customers',
    leadResponseRate: 'Lead Response Rate',
    prospectResponseRate: 'Prospect Response Rate',
    month: 'Month',
    months: 'Months',
    chartTitle: 'Funnel by month',
    people: (count) => `${count} people`,
  },
  bg: {
    language: 'Език',
    currency: 'Валута',
    campaignStart: 'Начало на кампанията',
    campaignEnd: 'Край на кампанията',
    totalRevenue: 'Общ оборот',
    avgOrderValue: 'Средна стойност на поръчка',
    prospects: 'Контакти',
    leads: 'Потенциални клиенти',
    customers: 'Клиенти',
    leadResponseRate: 'Процент на отговорите от потенциални клиенти',
    prospectResponseRate: 'Процент на отговорите от контакти',
    month: 'Месец',
    months: 'Месеци',
    chartTitle: 'Фуния по месеци',
    people: (count) => `${count} души`,
  },
};

let current = 'en';

export function setLanguage(language) {
  current = DICTIONARY[language] ? language : 'en';
  document.documentElement.lang = current;
  document.getElementById('language-flag').innerHTML = FLAGS[current];

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = DICTIONARY[current][node.dataset.i18n];
  });
  return current;
}

export const t = (key) => DICTIONARY[current][key];

export function fillCurrencies(select, selected) {
  select.innerHTML = '';
  for (const [code, { symbol, names }] of Object.entries(CURRENCIES)) {
    const option = new Option(`${symbol} ${names[current]}`, code, false, code === selected);
    select.append(option);
  }
}

export function formatDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year) return '';
  return `${String(day).padStart(2, '0')}-${MONTHS[current][month - 1]}-${year}`;
}
