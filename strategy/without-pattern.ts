type ShippingMethod = "standard" | "express" | "pickup";

interface Order {
  id: string;
  subtotalCents: number;
  weightKg: number;
}

class CheckoutService {
  checkout(order: Order, method: ShippingMethod): void {
    const shippingCents = this.shippingCost(order, method);
    const totalCents = order.subtotalCents + shippingCents;
    const days = this.deliveryDays(order, method);

    console.log(
      `${order.id} [${method}] shipping=${shippingCents} total=${totalCents} days=${days}`,
    );
  }

  // Every method's pricing shares this function, so a change to one rule
  // puts all the others at risk.
  private shippingCost(order: Order, method: ShippingMethod): number {
    if (method === "standard") {
      if (order.subtotalCents >= 5000) {
        return 0;
      }
      return 500 + Math.ceil(order.weightKg) * 50;
    } else if (method === "express") {
      return 1500 + Math.ceil(order.weightKg) * 120;
    } else {
      return 0;
    }
  }

  // The same branching again: a new method must be added in both places, and
  // the trailing else hides it when someone forgets.
  private deliveryDays(order: Order, method: ShippingMethod): number {
    if (method === "standard") {
      return order.weightKg > 20 ? 7 : 5;
    } else if (method === "express") {
      return 1;
    } else {
      return 0;
    }
  }
}

function main(): void {
  const checkout = new CheckoutService();
  const order: Order = { id: "ord_1", subtotalCents: 4000, weightKg: 2.5 };

  checkout.checkout(order, "standard");
  checkout.checkout(order, "express");
  checkout.checkout(order, "pickup");
}

main();

// Makes this file a module so its names don't clash with code.ts.
export {};
