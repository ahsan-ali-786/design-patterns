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
  private static instance?: Database;

  // Private so that a second pool can't be created by accident.
  private constructor(poolSize = 10) {
    fakeServer.connect(poolSize);
  }

  // Created on first use, so scripts that never touch the database don't
  // open connections.
  static getInstance(): Database {
    Database.instance ??= new Database();
    return Database.instance;
  }

  async query(sql: string): Promise<void> {
    console.log(`Running: ${sql}`);
  }
}

// Repositories depend on this instead of the singleton, so tests can pass a
// fake without opening real connections.
interface QueryRunner {
  query(sql: string): Promise<void>;
}

class UserRepository {
  private db: QueryRunner;

  constructor(db: QueryRunner) {
    this.db = db;
  }

  async findAll(): Promise<void> {
    await this.db.query("SELECT * FROM users");
  }
}

class OrderRepository {
  private db: QueryRunner;

  constructor(db: QueryRunner) {
    this.db = db;
  }

  async findAll(): Promise<void> {
    await this.db.query("SELECT * FROM orders");
  }
}

class ProductRepository {
  private db: QueryRunner;

  constructor(db: QueryRunner) {
    this.db = db;
  }

  async findAll(): Promise<void> {
    await this.db.query("SELECT * FROM products");
  }
}

async function main(): Promise<void> {
  await new UserRepository(Database.getInstance()).findAll();
  await new OrderRepository(Database.getInstance()).findAll();
  await new ProductRepository(Database.getInstance()).findAll();

  console.log("Same instance:", Database.getInstance() === Database.getInstance());
}

main();

// Makes this file a module so its names don't clash with without-pattern.ts.
export {};
