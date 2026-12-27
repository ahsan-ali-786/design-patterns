type Channel = "email" | "sms" | "push";

class EmailNotifier {
  private smtpHost: string;
  private from: string;

  constructor(smtpHost: string, from: string) {
    this.smtpHost = smtpHost;
    this.from = from;
  }

  async send(to: string, message: string): Promise<void> {
    console.log(`[email via ${this.smtpHost}] ${this.from} -> ${to}: ${message}`);
  }
}

class SmsNotifier {
  private apiKey: string;
  private senderId: string;

  constructor(apiKey: string, senderId: string) {
    this.apiKey = apiKey;
    this.senderId = senderId;
  }

  async send(to: string, message: string): Promise<void> {
    if (!this.apiKey) throw new Error("SMS API key is missing");
    console.log(`[sms] ${this.senderId} -> ${to}: ${message}`);
  }
}

class PushNotifier {
  private projectId: string;

  constructor(projectId: string) {
    this.projectId = projectId;
  }

  async send(to: string, message: string): Promise<void> {
    console.log(`[push via ${this.projectId}] -> ${to}: ${message}`);
  }
}

class OrderService {
  async markShipped(orderId: string, channel: Channel, to: string): Promise<void> {
    const message = `Order ${orderId} has shipped`;

    // Order logic is now coupled to SMTP hosts, API keys and project ids.
    switch (channel) {
      case "email":
        await new EmailNotifier("smtp.shop.com", "no-reply@shop.com").send(to, message);
        break;
      case "sms":
        await new SmsNotifier("sms-key", "SHOP").send(to, message);
        break;
      case "push":
        await new PushNotifier("shop-mobile").send(to, message);
        break;
    }
  }
}

class AuthService {
  async sendOtp(code: string, channel: Channel, to: string): Promise<void> {
    const message = `Your login code is ${code}`;

    // This copy has drifted: the sender ID is outdated and "push" was never
    // added, so push users silently receive no code.
    switch (channel) {
      case "email":
        await new EmailNotifier("smtp.shop.com", "no-reply@shop.com").send(to, message);
        break;
      case "sms":
        await new SmsNotifier("sms-key", "OLDSHOP").send(to, message);
        break;
    }
  }
}

async function main(): Promise<void> {
  const orders = new OrderService();
  const auth = new AuthService();

  await orders.markShipped("ord_1", "sms", "+15550100");
  await auth.sendOtp("482910", "sms", "+15550100");
  await auth.sendOtp("482910", "push", "device_42");
}

main();

// Makes this file a module so its names don't clash with code.ts.
export {};
