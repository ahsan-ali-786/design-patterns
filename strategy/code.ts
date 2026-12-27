type ShippingMethod = "standard" | "express" | "pickup";

interface Order {
  id: string;
  subtotalCents: number;
  weightKg: number;
}

interface ShippingStrategy {
  name: string;
  cost(order: Order): number;
  deliveryDays(order: Order): number;
}

const standardShipping: ShippingStrategy = {
  name: "standard",
  cost(order) {
    if (order.subtotalCents >= 5000) return 0;
    return 500 + Math.ceil(order.weightKg) * 50;
  },
  deliveryDays(order) {
    return order.weightKg > 20 ? 7 : 5;
  },
};

const expressShipping: ShippingStrategy = {
  name: "express",
  cost(order) {
    return 1500 + Math.ceil(order.weightKg) * 120;
  },
  deliveryDays() {
    return 1;
  },
};

const storePickup: ShippingStrategy = {
  name: "pickup",
  cost() {
    return 0;
  },
  deliveryDays() {
    return 0;
  },
};

// The only place that maps a request value to a strategy. Record makes a
// missing method a compile error.
const shippingStrategies: Record<ShippingMethod, ShippingStrategy> = {
  standard: standardShipping,
  express: expressShipping,
  pickup: storePickup,
};

class CheckoutService {
  checkout(order: Order, shipping: ShippingStrategy): void {
    const shippingCents = shipping.cost(order);
    const totalCents = order.subtotalCents + shippingCents;
    const days = shipping.deliveryDays(order);

    console.log(
      `${order.id} [${shipping.name}] shipping=${shippingCents} total=${totalCents} days=${days}`,
    );
  }
}

function main(): void {
  const checkout = new CheckoutService();
  const order: Order = { id: "ord_1", subtotalCents: 4000, weightKg: 2.5 };

  // Stands in for the shipping method a client sends in the request body.
  const requestedMethods: ShippingMethod[] = ["standard", "express", "pickup"];

  for (const method of requestedMethods) {
    checkout.checkout(order, shippingStrategies[method]);
  }
}

main();

// Makes this file a module so its names don't clash with without-pattern.ts.
export {};
