# Builder

**Type:** Creational

## What it is

A builder creates a complex object step by step. You call small, named methods for the parts you need, then `build()` checks everything and returns the finished object.

```ts
new QueryBuilder<Order>("orders").where("status", "=", "paid").limit(20).build();
```

## Pain points in backend dev

Example: an orders endpoint with optional filters, sorting and paging. See [without-pattern.ts](without-pattern.ts).

- **Unreadable calls.** `searchOrders(undefined, "paid", undefined, undefined, 20, 40)` tells you nothing about what each value means.
- **Silent mistakes.** Swap `limit` and `offset` and it still compiles, because both are numbers.
- **Fragile assembly.** Every optional filter adds another `if` plus manual `$1`, `$2` numbering.
- **No reuse.** A products or users search needs the same code written again.

## How the builder helps

See [code.ts](code.ts).

| Pain | Fix |
| --- | --- |
| Unreadable calls | Each value is set by a named method |
| Swapped arguments | `.limit(20).offset(40)` can't be mixed up by position |
| Fragile assembly | The builder numbers the placeholders itself |
| No reuse | The same builder works for any table type |
| Invalid combinations | `build()` rejects them in one place |

## When to use it

- Many optional parts, or parts added conditionally: queries, HTTP requests, emails, test data.
- Some combinations are invalid and should be caught before the object is used.

## When to skip it

- A few options with no rules between them. In TypeScript an options object, `search({ status: "paid", limit: 20 })`, already fixes the readability problem with less code.

## Good to know

- You have probably used builders already: Knex, the TypeORM `QueryBuilder`, and Zod's chained schemas.
- This builder changes itself on each call, so create a new one per query instead of sharing it.
