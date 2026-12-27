type Channel = "email" | "sms" | "push";

interface Notifier {
  send(to: string, message: string): Promise<void>;
}

interface NotifierConfig {
  email: { smtpHost: string; from: string };
  sms: { apiKey: string; senderId: string };
  push: { projectId: string };
}

class EmailNotifier implements Notifier {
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

class SmsNotifier implements Notifier {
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

class PushNotifier implements Notifier {
  private projectId: string;

  constructor(projectId: string) {
    this.projectId = projectId;
  }

  async send(to: string, message: string): Promise<void> {
    console.log(`[push via ${this.projectId}] -> ${to}: ${message}`);
  }
}

class NotifierFactory {
  // Record<Channel, ...> makes a missing channel a compile error, so a new
  // channel can't be silently forgotten.
  private creators: Record<Channel, () => Notifier>;

  constructor(config: NotifierConfig) {
    this.creators = {
      email: () => new EmailNotifier(config.email.smtpHost, config.email.from),
      sms: () => new SmsNotifier(config.sms.apiKey, config.sms.senderId),
      push: () => new PushNotifier(config.push.projectId),
    };
  }

  create(channel: Channel): Notifier {
    return this.creators[channel]();
  }
}

class OrderService {
  private notifiers: NotifierFactory;

  constructor(notifiers: NotifierFactory) {
    this.notifiers = notifiers;
  }

  async markShipped(orderId: string, channel: Channel, to: string): Promise<void> {
    await this.notifiers.create(channel).send(to, `Order ${orderId} has shipped`);
  }
}

class AuthService {
  private notifiers: NotifierFactory;

  constructor(notifiers: NotifierFactory) {
    this.notifiers = notifiers;
  }

  async sendOtp(code: string, channel: Channel, to: string): Promise<void> {
    await this.notifiers.create(channel).send(to, `Your login code is ${code}`);
  }
}

async function main(): Promise<void> {
  // Hardcoded for the demo; a real app would load these from env or a vault.
  const notifiers = new NotifierFactory({
    email: { smtpHost: "smtp.shop.com", from: "no-reply@shop.com" },
    sms: { apiKey: "sms-key", senderId: "SHOP" },
    push: { projectId: "shop-mobile" },
  });

  const orders = new OrderService(notifiers);
  const auth = new AuthService(notifiers);

  await orders.markShipped("ord_1", "sms", "+15550100");
  await auth.sendOtp("482910", "sms", "+15550100");
  await auth.sendOtp("482910", "push", "device_42");
}

main();

// Makes this file a module so its names don't clash with without-pattern.ts.
export {};
