import { beforeEach, describe, expect, it } from "vitest";
import { clearShopData, db, queueSale, unsyncedCount } from "./db";

describe("offline sale outbox", () => {
  beforeEach(async () => {
    await db.open();
    await clearShopData();
  });

  it("stores disposable sales as pending and counts rejected work for review", async () => {
    const record = await queueSale({ items: [{ variant_id: "fixture-1", quantity: 1 }], amount_received: 10 }, "fixture-sale-1");
    expect(record.status).toBe("pending");
    expect(await unsyncedCount()).toBe(1);
    await db.outbox.update(record.id, { status: "rejected", lastError: "Out of stock" });
    expect(await unsyncedCount()).toBe(1);
  });
});
