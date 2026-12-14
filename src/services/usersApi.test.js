import { beforeEach, describe, expect, it, vi } from "vitest";

const { api } = vi.hoisted(() => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

vi.mock("./api", () => ({ default: api }));

import { listAllUsers, listUsers } from "./usersApi";

describe("usersApi", () => {
  beforeEach(() => {
    api.get.mockReset();
  });

  it("normalizes a plain array returned by the users endpoint", async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] });

    await expect(listUsers({ skip: 0, limit: 50 })).resolves.toMatchObject({
      items: [{ id: 1 }, { id: 2 }],
      has_more: false,
    });
  });

  it("loads the plain-array users response without spreading undefined items", async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] });

    await expect(listAllUsers()).resolves.toEqual([{ id: 1 }, { id: 2 }]);
    expect(api.get).toHaveBeenCalledTimes(1);
  });
});
