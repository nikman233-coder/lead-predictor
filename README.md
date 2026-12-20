# LeadPredictor

A simple sales-funnel calculator. Enter the revenue you want to reach and the average order value, set the lead and prospect response rates, and LeadPredictor shows how many prospects, leads and customers you need — month by month.

## Formulas

1. **Customers** = Total Revenue / Avg. Order Value
2. **Leads** = Customers × 100 / Lead Response Rate
3. **Prospects** = Leads × 100 / Prospect Response Rate

Fractional people are rounded up. The chart shows the cumulative funnel at the end of every campaign month; a started month counts as a full month.

## Run locally

The project is plain HTML, CSS and ES modules, so any static server works:

```
npx http-server .
```
