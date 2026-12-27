interface SqlQuery {
  text: string;
  values: unknown[];
}

function searchOrders(
  customerId?: string,
  status?: string,
  minTotalCents?: number,
  sortBy?: "createdAt" | "totalCents",
  limit?: number,
  offset?: number,
): SqlQuery {
  let text = `SELECT * FROM "orders"`;
  const values: unknown[] = [];

  // Each filter has to work out whether it comes first and which placeholder
  // number it gets, and this is repeated for every table's search.
  if (customerId !== undefined) {
    values.push(customerId);
    text += ` WHERE "customerId" = $${values.length}`;
  }
  if (status !== undefined) {
    values.push(status);
    text += values.length === 1 ? " WHERE" : " AND";
    text += ` "status" = $${values.length}`;
  }
  if (minTotalCents !== undefined) {
    values.push(minTotalCents);
    text += values.length === 1 ? " WHERE" : " AND";
    text += ` "totalCents" >= $${values.length}`;
  }

  if (sortBy !== undefined) {
    text += ` ORDER BY "${sortBy}" DESC`;
  }
  if (limit !== undefined) {
    values.push(limit);
    text += ` LIMIT $${values.length}`;
  }
  if (offset !== undefined) {
    values.push(offset);
    text += ` OFFSET $${values.length}`;
  }

  return { text, values };
}

function main(): void {
  console.log(searchOrders(undefined, "paid", 10000, "createdAt", 20, 40));

  // Limit and offset are swapped here, yet it compiles and runs.
  console.log(searchOrders(undefined, "paid", 10000, "createdAt", 40, 20));

  // Paging without a sort order can repeat or skip rows between pages, and
  // nothing here prevents it.
  console.log(searchOrders("cus_1", undefined, undefined, undefined, 20, 40));
}

main();

// Makes this file a module so its names don't clash with code.ts.
export {};
