# Scenario comparison checklist

Use this checklist to compare cash-on-delivery scenarios without changing unrelated assumptions.

1. Start with a baseline using selling price, product cost, forward and reverse freight, packing, COD fee, advertising acquisition cost, RTO rate, recoverable stock and monthly dispatch count.
2. Record the expected contribution per dispatch and monthly contribution. Export the baseline CSV so assumptions can be reproduced.
3. Change one input at a time (for example, reverse freight or RTO rate), then export the comparison. Hold monthly dispatches constant if the goal is to isolate unit economics.
4. Inspect the delivered and returned contribution separately. A positive delivered contribution does not guarantee a positive blended contribution.
5. Review the break-even RTO threshold only when the model reports one. It depends on all the other inputs remaining unchanged.

## Interpreting scenarios

- A higher recovery percentage reduces the modeled loss of inventory value on returns; it does not recover freight already paid.
- A negative acquisition-cost ceiling means removing advertising spend alone cannot make the modeled scenario profitable.
- Fractional expected delivery counts describe an average, not a prediction of individual shipments.

The model excludes GST, fixed overhead, financing costs and other items listed in the README. Compare assumptions on a consistent basis and do not treat contribution as net profit. Keep exports with real merchant figures out of public issue reports.
