type Operator = "=" | ">=" | "<=";

interface SqlQuery {
  text: string;
  values: unknown[];
}

interface Condition {
  column: string;
  operator: Operator;
  value: unknown;
}

interface Order {
  id: string;
  customerId: string;
  status: "pending" | "paid" | "shipped";
  totalCents: number;
  createdAt: Date;
}

interface OrderFilters {
  customerId?: string;
  status?: Order["status"];
  minTotalCents?: number;
}

class QueryBuilder<Row> {
  private table: string;
  private conditions: Condition[] = [];
  private sort?: { column: string; direction: "ASC" | "DESC" };
  private limitCount?: number;
  private offsetCount?: number;

  constructor(table: string) {
    this.table = table;
  }

  // Column names can't be sent as SQL parameters, so they are restricted to
  // known keys of Row. Never cast user input to get past this type.
  where<K extends keyof Row & string>(column: K, operator: Operator, value: Row[K]): this {
    this.conditions.push({ column, operator, value });
    return this;
  }

  orderBy(column: keyof Row & string, direction: "ASC" | "DESC" = "ASC"): this {
    this.sort = { column, direction };
    return this;
  }

  limit(count: number): this {
    this.limitCount = count;
    return this;
  }

  offset(count: number): this {
    this.offsetCount = count;
    return this;
  }

  build(): SqlQuery {
    // Without a sort order the database may return rows in any order, so pages
    // could repeat or skip rows.
    if (this.offsetCount !== undefined && !this.sort) {
      throw new Error("offset() requires orderBy()");
    }

    const values: unknown[] = [];
    const placeholder = (value: unknown): string => {
      values.push(value);
      return `$${values.length}`;
    };

    const parts = [`SELECT * FROM "${this.table}"`];

    if (this.conditions.length > 0) {
      const clauses = this.conditions.map(
        (c) => `"${c.column}" ${c.operator} ${placeholder(c.value)}`,
      );
      parts.push(`WHERE ${clauses.join(" AND ")}`);
    }
    if (this.sort) {
      parts.push(`ORDER BY "${this.sort.column}" ${this.sort.direction}`);
    }
    if (this.limitCount !== undefined) {
      parts.push(`LIMIT ${placeholder(this.limitCount)}`);
    }
    if (this.offsetCount !== undefined) {
      parts.push(`OFFSET ${placeholder(this.offsetCount)}`);
    }

    return { text: parts.join(" "), values };
  }
}

function searchOrders(filters: OrderFilters, page: number, pageSize = 20): SqlQuery {
  const query = new QueryBuilder<Order>("orders");

  if (filters.customerId !== undefined) query.where("customerId", "=", filters.customerId);
  if (filters.status !== undefined) query.where("status", "=", filters.status);
  if (filters.minTotalCents !== undefined) query.where("totalCents", ">=", filters.minTotalCents);

  return query
    .orderBy("createdAt", "DESC")
    .limit(pageSize)
    .offset((page - 1) * pageSize)
    .build();
}

function main(): void {
  console.log(searchOrders({ status: "paid", minTotalCents: 10000 }, 3));

  try {
    new QueryBuilder<Order>("orders").where("customerId", "=", "cus_1").limit(20).offset(40).build();
  } catch (error) {
    console.log("Rejected:", (error as Error).message);
  }
}

main();

// Makes this file a module so its names don't clash with without-pattern.ts.
export {};
