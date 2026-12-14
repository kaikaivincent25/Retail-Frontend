export function normalizeListPage(response, { skip = 0, limit = 50 } = {}) {
  if (!Array.isArray(response)) return response;

  const hasMore = response.length === limit;
  return {
    items: response,
    skip,
    limit,
    total: hasMore ? `${response.length}+` : response.length,
    has_more: hasMore,
  };
}
