# Factory

**Type:** Creational

## What it is

A factory puts object creation in one place. The caller says *which kind* of object it needs and gets back something that satisfies a shared interface. It never touches the concrete class or its constructor.

```
OrderService ──> NotifierFactory.create("sms") ──> Notifier (actually an SmsNotifier)
```

## Pain points in backend dev

Example: an app sends notifications by email, SMS and push. See [without-pattern.ts](without-pattern.ts).

- **Duplicated creation logic.** Every service that sends a notification repeats the same `switch` and `new XNotifier(...)`.
- **Copies drift apart.** Someone updates the SMS sender ID in one service and forgets the other.
- **Services know too much.** `OrderService` has to know about SMTP hosts and API keys just to send a message.
- **Adding a type is risky.** A new WhatsApp channel means finding and editing every `switch`.

## How the factory helps

See [code.ts](code.ts).

| Pain | Fix |
| --- | --- |
| Duplicated `switch` | One factory owns creation |
| Drifting config | Config is passed once, to the factory |
| Services tied to concrete classes | Services only see the `Notifier` interface |
| Risky additions | Add a class and one factory entry; services don't change |

## When to use it

- The concrete type is only known at runtime (request body, DB column, env var).
- Building the object needs config or several steps, and more than one place needs it.

## When to skip it

- There is only one implementation, or creation is a plain `new Thing()`. A factory would just add a layer.

## Good to know

- This example is a **simple factory**, the version you will meet most in backend code. The classic GoF **Factory Method** has subclasses override a creation method instead.
- **Factory vs Strategy:** a factory decides *which object to create*. A strategy decides *which algorithm to run*. They are often used together.
