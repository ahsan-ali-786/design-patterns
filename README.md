# design-patterns

Design patterns for backend developers, in TypeScript. Each one solves a realistic backend problem twice: once the common way, and once with the pattern.

## Patterns

| Pattern | Type | Example |
| --- | --- | --- |
| [Factory](factory/NOTES.md) | Creational | Sending email, SMS and push notifications |
| [Builder](builder/NOTES.md) | Creational | Searching orders with optional filters and paging |
| [Singleton](singleton/NOTES.md) | Creational | Sharing one database connection pool |
| [Strategy](strategy/NOTES.md) | Behavioral | Shipping price and delivery time at checkout |

Mixing two of them up? See [Pattern Differences](PATTERN-DIFFERENCES.md).

## What's in each folder

| File | Contents |
| --- | --- |
| `NOTES.md` | What the pattern is, the pain points it solves, and when to skip it |
| `without-pattern.ts` | The common way, with its problems |
| `code.ts` | The same use case with the pattern |

Read `NOTES.md` first, then compare the two code files side by side.

## Running the examples

You need Node.js 22.18 or later, which runs TypeScript files directly. There is nothing to install.

```sh
node factory/without-pattern.ts
node factory/code.ts
```

Databases and notification providers are simulated, so no accounts or setup are needed.
