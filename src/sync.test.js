import { beforeEach, describe, expect, it, vi } from "vitest";
import { db, queueSale } from "./db";
import { syncOutbox } from "./sync";
import api from "./services/api";

vi.mock("./services/api", () => ({ default: { post: vi.fn() } }));

describe("offline sale retry", () => {
  beforeEach(async () => {
    await db.open();
    await db.outbox.clear();
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    vi.clearAllMocks();
  });

  it("removes a queued sale after the server accepts it", async () => {
    await queueSale({ items: [{ variant_id: "fixture-1", quantity: 1 }] }, "fixture-sale-accepted");
    api.post.mockResolvedValue({ data: { id: 901 } });
    await syncOutbox();
    expect(await db.outbox.get("fixture-sale-accepted")).toBeUndefined();
    expect(api.post).toHaveBeenCalledWith("/sales", expect.objectContaining({ client_id: "fixture-sale-accepted" }), expect.any(Object));
  });

  it("keeps transient failures pending with an increased retry count", async () => {
    await queueSale({ items: [{ variant_id: "fixture-1", quantity: 1 }] }, "fixture-sale-retry");
    api.post.mockRejectedValue({ request: {}, message: "offline" });
    await syncOutbox();
    const queued = await db.outbox.get("fixture-sale-retry");
    expect(queued.status).toBe("pending");
    expect(queued.attempts).toBe(1);
    expect(queued.nextAttemptAt).toBeGreaterThan(Date.now());
  });
});
