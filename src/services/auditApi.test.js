import { beforeEach, describe, expect, it, vi } from "vitest";

const { api } = vi.hoisted(() => ({
  api: { get: vi.fn() },
}));

vi.mock("./api", () => ({ default: api }));

import { listActivity } from "./auditApi";

describe("auditApi", () => {
  beforeEach(() => {
    api.get.mockReset();
  });

  it("normalizes a plain array returned by the audit endpoint", async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] });

    await expect(listActivity({ skip: 0, limit: 50 })).resolves.toMatchObject({
      items: [{ id: 1 }, { id: 2 }],
      has_more: false,
    });
  });
});
