export function normalizeListPage(response, { skip = 0, limit = 50 } = {}) {
  if (Array.isArray(response)) {
    const hasMore = response.length === limit;
    return {
      items: response,
      skip,
      limit,
      total: hasMore ? `${response.length}+` : response.length,
      has_more: hasMore,
    };
  }

  if (response && Array.isArray(response.items)) return response;

  throw new TypeError("The server returned an invalid list response.");
}
