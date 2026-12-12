export async function fetchAllCatalogPages(fetchPage, pageSize = 500) {
  const items = [];
  let offset = 0;

  while (true) {
    const page = await fetchPage({ limit: pageSize, offset });
    items.push(...page);
    if (page.length < pageSize) return items;
    offset += page.length;
  }
}
