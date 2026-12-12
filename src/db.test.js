import { beforeEach, describe, expect, it } from "vitest";
import { cacheSession, clearShopData, db, getCachedSession, queueSale, unsyncedCount } from "./db";

describe("offline sale outbox", () => {
  beforeEach(async () => {
    localStorage.removeItem("retail_access_token");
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

  it("only restores a cached cash session for the token that cached it", async () => {
    localStorage.setItem("retail_access_token", "shop-token-one");
    const session = { id: 12, status: "open" };
    await cacheSession(session);

    expect(await getCachedSession()).toEqual(session);

    localStorage.setItem("retail_access_token", "shop-token-two");
    expect(await getCachedSession()).toBeNull();
  });
});
