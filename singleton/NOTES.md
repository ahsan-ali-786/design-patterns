# Singleton

**Type:** Creational

## What it is

A singleton is a class with exactly one instance, plus one well-known way to get it. A private constructor stops anyone else from creating a second.

```ts
Database.getInstance() === Database.getInstance(); // true
```

## Pain points in backend dev

Example: several repositories need the database. See [without-pattern.ts](without-pattern.ts).

- **Exhausted connections.** Each repository creates its own pool. Three pools of 10 need 30 connections, and the database refuses the extra ones.
- **Works locally, fails later.** With one or two repositories all is well. The error appears once the app grows.
- **Wasted resources.** Opening connections is slow, and most of the extra ones sit idle.
- **Split state.** With an in-memory cache or rate limiter, each copy holds different data.

## How the singleton helps

See [code.ts](code.ts).

| Pain | Fix |
| --- | --- |
| Exhausted connections | One pool, so one known limit |
| Hidden growth | A new repository adds no connections |
| Wasted resources | Created once, on first use, then shared |
| Split state | Everyone sees the same instance |

## When to use it

- The resource is expensive or limited and safe to share: DB pool, Redis client, logger, app config.

## When to skip it

- **Per-request data**, such as the current user. A shared instance would leak one user's data into another's request.
- When you only want easy global access. That hides dependencies and makes tests affect each other.

## Good to know

- **Pass it in.** In `code.ts` the repositories receive the database through their constructor, and only the startup code calls `getInstance()`. Tests can then pass a fake.
- **Simpler in Node.** Modules are cached, so `export const db = new Database()` usually gives you one shared instance with no class tricks.
- **One per process, not per system.** Four server instances with a pool of 10 still use 40 connections.
