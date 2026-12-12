import test from "node:test";
import assert from "node:assert/strict";
import { fetchAllCatalogPages } from "./catalogPagination.js";

test("loads every catalog page beyond the server page limit", async () => {
  const catalog = Array.from({ length: 1001 }, (_, index) => ({ variant_id: index + 1 }));
  const requests = [];
  const result = await fetchAllCatalogPages(async ({ limit, offset }) => {
    requests.push({ limit, offset });
    return catalog.slice(offset, offset + limit);
  });

  assert.equal(result.length, 1001);
  assert.deepEqual(requests, [
    { limit: 500, offset: 0 },
    { limit: 500, offset: 500 },
    { limit: 500, offset: 1000 },
  ]);
});
