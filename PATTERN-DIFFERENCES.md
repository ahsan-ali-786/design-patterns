# Pattern Differences

Patterns that look alike, and how to tell them apart.

- [Factory vs Strategy](#factory-vs-strategy)

## Factory vs Strategy

They get mixed up because both have an interface with several implementations behind it. The difference is the problem each one solves.

| | Factory | Strategy |
| --- | --- | --- |
| **Question** | How do I *get* the right object? | How do I *swap* the way a job is done? |
| **Type** | Creational | Behavioral |
| **Hides** | Constructors and config | The rules of each algorithm |
| **Its job ends** | Once it hands you the object | After the object has done the work |
| **Pain it removes** | `new X(config, keys, ...)` repeated everywhere | `if (type === ...)` choosing between different logic |

### Analogy

You need to get to the airport. Car, bus and train are **strategies**: different ways to do the same job. The rental desk that hands you a ready-to-drive car is a **factory**: you don't care how the car was prepared.

### In code

**Factory:** the pattern is in the *creation*. See [factory/code.ts](factory/code.ts).

```ts
create(channel: Channel): Notifier {
  return this.creators[channel](); // runs `new SmsNotifier(apiKey, senderId)`
}
```

Without it, `OrderService` has to know API keys and SMTP hosts just to build a notifier.

**Strategy:** the pattern is in the *usage*. See [strategy/code.ts](strategy/code.ts).

```ts
checkout(order: Order, shipping: ShippingStrategy): void {
  const shippingCents = shipping.cost(order); // the rule varies, checkout doesn't
}
```

Nothing is hard to create here: `expressShipping` is a plain object. Without the pattern, every pricing rule sits in an `if/else` inside checkout.

### They often work together

`EmailNotifier`, `SmsNotifier` and `PushNotifier` are effectively strategies too: interchangeable ways to send a message. The factory is only the part that builds them.

```ts
const notifier = factory.create("sms"); // Factory: build the right one
await notifier.send(to, message);       // Strategy: use it without knowing which one
```

### How to choose

- Messy **creation** repeated in many places: factory.
- Messy **branching between different logic**: strategy.
- Both: a factory that returns strategies.
