import Dexie from 'dexie'

export const db = new Dexie('dukaos')

db.version(1).stores({
  // first name is the primary key; the rest are indexed fields
  variants: 'id, name',          // add other fields you search by (e.g. barcode)
  outbox: 'id, status, createdAt'
})

db.version(2).stores({
  variants: 'id, name',
  outbox: 'id, status, createdAt'
}).upgrade(async (transaction) => {
  await transaction.table('outbox').toCollection().modify((item) => {
    if (item.status === 'syncing' || item.status === 'failed') {
      item.status = 'pending'
    }
  })
})

db.version(3).stores({
  variants: 'id, name',
  outbox: 'id, status, createdAt',
  settings: 'key'
})

db.version(4).stores({
  variants: 'id, name, sku, barcode',
  outbox: 'id, status, createdAt',
  settings: 'key'
})

// --- Catalog ---
// Require callers to explicitly mark a dataset complete before it can replace
// the current catalog. A single search/page response must not clear a complete
// offline catalog.
export async function refreshCatalog(items, { complete = false } = {}) {
  const records = items.map((item) => ({
    ...item,
    id: item.variant_id,
    name: item.variant_name,
  }))
  await db.transaction('rw', db.variants, db.settings, async () => {
    const currentStatus = await db.settings.get('catalog-status')
    const nextComplete = complete || currentStatus?.complete === true
    if (complete) await db.variants.clear()
    await db.variants.bulkPut(records)
    await db.settings.put({
      key: 'catalog-status',
      complete: nextComplete,
      updatedAt: Date.now(),
    })
  })
}

export async function clearCatalog() {
  await db.transaction('rw', db.variants, db.settings, async () => {
    await db.variants.clear()
    await db.settings.put({ key: 'catalog-status', complete: false, updatedAt: Date.now() })
  })
}

export async function clearShopData() {
  await db.transaction('rw', db.variants, db.outbox, db.settings, async () => {
    await db.variants.clear()
    await db.outbox.clear()
    await db.settings.clear()
  })
}

export function searchVariants(term) {
  const t = term.trim().toLowerCase()
  if (!t) return db.variants.toArray()
  return db.variants.filter(v =>
    `${v.product_name} ${v.variant_name} ${v.sku || ''} ${v.barcode || ''}`.toLowerCase().includes(t)
  ).toArray()
}

export async function getCatalogStatus() {
  const status = await db.settings.get('catalog-status')
  return { complete: status?.complete === true, updatedAt: status?.updatedAt || null }
}

export async function getCachedSession() {
  const entry = await db.settings.get('active-session')
  return entry?.session_id === getLocalSessionId() ? entry.session : null
}

export function getLocalSessionId() {
  let sessionId = localStorage.getItem('retail_session_id')
  if (!sessionId) {
    sessionId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem('retail_session_id', sessionId)
  }
  return sessionId
}

export async function cacheSession(session) {
  if (!session) {
    await db.settings.delete('active-session')
    return
  }
  await db.settings.put({
    key: 'active-session',
    session_id: getLocalSessionId(),
    session,
  })
}

// --- Outbox ---
export async function queueSale(payload, id = crypto.randomUUID()) {
  const record = {
    id,
    payload,                 // exactly what your POST /sales sends today
    status: 'pending',
    createdAt: Date.now(),
    attempts: 0,
  }
  await db.outbox.add(record)
  return record
}

export function unsyncedCount() {
  return db.outbox.where('status').anyOf('pending', 'rejected').count()
}

export async function getSyncStatus() {
  const status = await db.settings.get('sync-status')
  return {
    state: status?.state || 'unknown',
    updatedAt: status?.updatedAt || null,
  }
}
