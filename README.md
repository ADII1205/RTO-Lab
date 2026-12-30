# RTO Lab

**[Open the live demo on Vercel ↗](https://rto-lab.vercel.app/)**

**See what a cash-on-delivery return does to your margin before you ship.**

RTO Lab is an interactive unit-economics model for small commerce operators. A scenario starts with illustrative INR assumptions, not live merchant data. Adjust price, acquisition cost, shipping, recovery and return rate, then inspect exactly which costs change the outcome.

## Try it locally

Use Node.js 20+ for tests and Python 3 to serve the static app.

```sh
npm test
npm run dev
```

Open http://localhost:8000. Select **Stress test** to compare the same base selling price with higher return and advertising costs. Pin the current scenario before changing inputs to see how monthly contribution and per-dispatch margin change independently. The pin lasts until you clear it or reload. Open the sensitivity values and export a CSV to audit the full scenario. Use **Import scenario CSV** to reopen a saved export. The app validates the inputs before replacing them and recalculates all metrics locally. Imports are limited to 100 KB and require confirmation before replacing the current inputs; invalid files leave the current scenario unchanged. No installation, credentials, trackers, service calls, or backend are needed.

## Scenario CSV format

Exports use the header `kind,key,value,monthly_inr`. Rows marked `input` contain the editable model assumptions. The `metric` and `sensitivity` rows are included for review, but imports ignore those derived values and recalculate them from the validated inputs. Keep the header and all input rows intact when editing a saved scenario; missing, duplicate, malformed or out-of-range input rows are rejected.

## How the model works

| Quantity | Formula |
| --- | --- |
| Shared dispatch cost | Forward freight + packing + acquisition cost |
| Delivered contribution | Selling price − product cost − COD fee − shared dispatch cost |
| Returned contribution | −reverse freight − unrecoverable product cost − shared dispatch cost |
| Break-even selling price | Delivery costs plus the loss per return × returned orders ÷ delivered orders. Undefined at 100% returns. |
| Expected contribution | Delivered × (1 − RTO rate) + returned × RTO rate |
| Monthly contribution | Expected contribution × monthly dispatches |
| Break-even RTO | Delivered ÷ (delivered − returned), shown only if the result is between 0% and 100% |
| Acquisition-cost ceiling | Expected contribution + current acquisition cost |

Recoverable returns retain their inventory value; this is not a refund of cash on shipping. Expected counts can be fractional. Negative acquisition ceilings mean the scenario still loses money with free acquisition. The sensitivity curve holds all non-RTO inputs constant and is available in a keyboard-accessible table.

## Worked default scenario

The model defaults use 100 monthly dispatches, ₹649 selling price, ₹200 product cost, ₹65 forward freight, ₹70 reverse freight, ₹110 acquisition cost, ₹30 COD fee, ₹12 packing, 35% RTO and 95% recoverable stock.

- Shared dispatch cost: ₹65 + ₹110 + ₹12 = ₹187.
- Delivered contribution: ₹649 − ₹200 − ₹30 − ₹187 = ₹232.
- Returned contribution: −₹70 − ₹10 unrecoverable stock − ₹187 = −₹267.
- Expected contribution: 0.65 × ₹232 + 0.35 × (−₹267) = ₹57.35 per dispatch, or ₹5,735 across 100 dispatches.
- Break-even RTO: ₹232 ÷ ₹499 ≈ 46.49%, holding every other input constant.

These figures are an illustration, not actual merchant margins. A positive expected contribution is not net profit because fixed overhead and other excluded expenses remain.

## Architecture and deployment

- `model.mjs`: pure validated scenario model, financial outputs and sensitivity series.
- `app.mjs`: DOM rendering, original SVG visualization and CSV export.
- `test/model.test.mjs`: reconciliation, edge cases, threshold inversion and sensitivity checks.
- `.github/workflows/ci.yml`: tests and syntax validation on pushes and pull requests.

Serve the repository root on any static host. For GitHub Pages, deploy from `main`, root folder. For direct upload to a static host, the runtime files are `index.html`, `styles.css`, `model.mjs` and `app.mjs`.

This is a contribution model, not an accounting or forecasting system. It does not cover GST, fixed overhead, customer refunds after delivery, finance costs, COD settlement timing or cohort-level variance.
