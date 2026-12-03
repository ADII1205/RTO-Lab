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

Open http://localhost:8000. Select **Stress test** to compare the same base selling price with higher return and advertising costs. Open the sensitivity values and export a CSV to audit the full scenario. No installation, credentials, trackers, service calls, or backend are needed.

## How the model works

| Quantity | Formula |
| --- | --- |
| Shared dispatch cost | Forward freight + packing + acquisition cost |
| Delivered contribution | Selling price − product cost − COD fee − shared dispatch cost |
| Returned contribution | −reverse freight − unrecoverable product cost − shared dispatch cost |
| Expected contribution | Delivered × (1 − RTO rate) + returned × RTO rate |
| Monthly contribution | Expected contribution × monthly dispatches |
| Break-even RTO | Delivered ÷ (delivered − returned), shown only if the result is between 0% and 100% |
| Acquisition-cost ceiling | Expected contribution + current acquisition cost |

Recoverable returns retain their inventory value; this is not a refund of cash on shipping. Expected counts can be fractional. Negative acquisition ceilings mean the scenario still loses money with free acquisition. The sensitivity curve holds all non-RTO inputs constant and is available in a keyboard-accessible table.

## Architecture and deployment

- `model.mjs`: pure validated scenario model, financial outputs and sensitivity series.
- `app.mjs`: DOM rendering, original SVG visualization and CSV export.
- `test/model.test.mjs`: reconciliation, edge cases, threshold inversion and sensitivity checks.
- `.github/workflows/ci.yml`: tests and syntax validation on pushes and pull requests.

Serve the repository root on any static host. For GitHub Pages, deploy from `main`, root folder. For direct upload to a static host, the runtime files are `index.html`, `styles.css`, `model.mjs` and `app.mjs`.

This is a contribution model, not an accounting or forecasting system. It does not cover GST, fixed overhead, customer refunds after delivery, finance costs, COD settlement timing or cohort-level variance.
