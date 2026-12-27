// Stands in for a real database server, which caps its total connections.
const fakeServer = {
  maxConnections: 20,
  openConnections: 0,

  connect(count: number): void {
    if (this.openConnections + count > this.maxConnections) {
      throw new Error("sorry, too many clients already");
    }
    this.openConnections += count;
    console.log(`Opened ${count} connections (${this.openConnections}/${this.maxConnections})`);
  },
};

class Database {
  constructor(poolSize = 10) {
    fakeServer.connect(poolSize);
  }

  async query(sql: string): Promise<void> {
    console.log(`Running: ${sql}`);
  }
}

// Each repository looks harmless alone, but every one opens its own pool.
class UserRepository {
  private db = new Database();

  async findAll(): Promise<void> {
    await this.db.query("SELECT * FROM users");
  }
}

class OrderRepository {
  private db = new Database();

  async findAll(): Promise<void> {
    await this.db.query("SELECT * FROM orders");
  }
}

class ProductRepository {
  private db = new Database();

  async findAll(): Promise<void> {
    await this.db.query("SELECT * FROM products");
  }
}

async function main(): Promise<void> {
  try {
    await new UserRepository().findAll();
    await new OrderRepository().findAll();
    await new ProductRepository().findAll();
  } catch (error) {
    console.log("Failed:", (error as Error).message);
  }
}

main();

// Makes this file a module so its names don't clash with code.ts.
export {};
