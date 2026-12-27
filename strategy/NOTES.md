# Strategy

**Type:** Behavioral

## What it is

Strategy takes several ways of doing the same job and puts each one in its own object behind a shared interface. The code that needs the job done receives a strategy and calls it, without knowing which one it got.

```
CheckoutService ──> ShippingStrategy ──> standard | express | pickup
```

## Pain points in backend dev

Example: checkout supports several shipping methods, each with its own price and delivery rules. See [without-pattern.ts](without-pattern.ts).

- **Growing `if/else` chains.** Each new shipping method makes the checkout service longer.
- **One rule set, scattered.** Express pricing sits in one method and express delivery time in another, each with its own `if/else`.
- **Risky edits.** Changing the express price means editing a function that also prices every other method.
- **Hard to test.** You can't test one rule alone; you have to go through checkout.

## How strategy helps

See [code.ts](code.ts).

| Pain | Fix |
| --- | --- |
| Growing `if/else` | One object per shipping method |
| Scattered rules | Price and delivery time for a method live together |
| Risky edits | Changing express can't break standard |
| Hard to test | Call `expressShipping.cost(order)` directly |

## When to use it

- Several interchangeable algorithms, picked at runtime: pricing, shipping, tax, payment, retry, file parsing.
- The same `if (type === ...)` check shows up in more than one method.

## When to skip it

- Two short branches that rarely change. A plain `if` is easier to read.

## Good to know

- If a strategy has only one method, a plain function works just as well in TypeScript. You already do this with `array.sort(compareFn)`.
- Something still has to pick the strategy. Here that is a small lookup map, so the choice is made once.
