# COD Profit Lab

A browser-based contribution planner for online sellers that ship cash-on-delivery and prepaid orders. Compare how return-to-origin (RTO), recovered inventory value, shipping, fees and acquisition costs change your estimated contribution.

- Live scenario presets and a COD-return sensitivity chart
- Break-even selling price and maximum tolerable COD return rate, where applicable
- Itemized contribution ledger and CSV export
- No sign-in, analytics, third-party scripts or server-side storage; assumptions are stored in the current browser

## Live
[Vercel deployment](https://cod-profit-lab.vercel.app/)

## Develop locally
Run `python3 -m http.server 8000` here and open [localhost:8000](http://localhost:8000). Run the tests with `node --test model.test.mjs`. No dependencies or credentials are required.

## Model scope
Results are estimates, not booked profit. Forward shipping and ads apply to every shipped order; returned orders earn no revenue. Recovery is the share of the original product cost recovered per return. Cash timing, GST and post-delivery refunds are not modeled separately. The bundled scenarios are synthetic.

## Source
`model.mjs` holds the unit-economics model, `model.test.mjs` checks its accounting and boundary cases, and `app.mjs` renders controls, stores local assumptions and exports the ledger.
