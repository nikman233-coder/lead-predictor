const EPSILON = 1e-9;
const MIN_RATE = 0.01;

const ceil = (value) => Math.ceil(value - EPSILON);

/**
 * Whole campaign months between two ISO dates (YYYY-MM-DD). A started month
 * counts as a full one, so 08-May-2026 .. 04-Nov-2026 is 6 months.
 */
export function monthsBetween(startIso, endIso) {
  const start = parseIso(startIso);
  const end = parseIso(endIso);
  if (!start || !end || endIso <= startIso) return 1;

  let months = (end.y - start.y) * 12 + (end.m - start.m);
  if (end.d > start.d) months += 1;
  return Math.max(1, months);
}

export function parseIso(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return null;
  const [, y, m, d] = match;
  return { y: Number(y), m: Number(m), d: Number(d) };
}

/**
 * Formula 01: customers = revenue / average order value
 * Formula 02: leads = customers * 100 / lead response rate
 * Formula 03: prospects = leads * 100 / prospect response rate
 */
export function calculate({ revenue, orderValue, leadRate, prospectRate }) {
  if (!(revenue > 0) || !(orderValue > 0)) {
    return { customers: 0, leads: 0, prospects: 0 };
  }

  const customers = ceil(revenue / orderValue);
  const leads = ceil((customers * 100) / Math.max(leadRate, MIN_RATE));
  const prospects = ceil((leads * 100) / Math.max(prospectRate, MIN_RATE));
  return { customers, leads, prospects };
}

/** Cumulative funnel numbers at the end of every campaign month. */
export function monthlyBreakdown(totals, months) {
  return Array.from({ length: months }, (_, index) => {
    const share = (index + 1) / months;
    return {
      month: index + 1,
      prospects: Math.round(totals.prospects * share),
      leads: Math.round(totals.leads * share),
      customers: Math.round(totals.customers * share),
    };
  });
}

export function percentOf(part, whole) {
  return whole > 0 ? (part / whole) * 100 : 0;
}
