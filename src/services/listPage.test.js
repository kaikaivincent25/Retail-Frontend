import { describe, expect, it } from "vitest";
import { normalizeListPage } from "./listPage";

describe("normalizeListPage", () => {
  it("wraps a plain list response with pagination metadata", () => {
    const items = [{ id: 1 }, { id: 2 }];

    expect(normalizeListPage(items, { skip: 10, limit: 50 })).toEqual({
      items,
      skip: 10,
      limit: 50,
      total: 2,
      has_more: false,
    });
  });

  it("marks a full page as potentially having another page", () => {
    const items = Array.from({ length: 50 }, (_, id) => ({ id }));

    expect(normalizeListPage(items, { limit: 50 }).total).toBe("50+");
    expect(normalizeListPage(items, { limit: 50 }).has_more).toBe(true);
  });

  it("preserves an existing paginated response", () => {
    const page = { items: [{ id: 1 }], skip: 0, limit: 50, total: 1, has_more: false };

    expect(normalizeListPage(page)).toBe(page);
  });

  it("rejects malformed list responses instead of allowing a page to render with undefined items", () => {
    expect(() => normalizeListPage(undefined)).toThrow(
      "The server returned an invalid list response."
    );
  });
});
