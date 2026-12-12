import api from "./api";
import { refreshCatalog, searchVariants } from "../db";
import { fetchAllCatalogPages } from "./catalogPagination";

export const getCurrentSession = () => api.get("/cash-sessions/current").then((r) => r.data);
export const openSession = () =>
  api.post("/cash-sessions/open", {}).then((r) => r.data);
export const getPopularProducts = () => api.get("/products/popular").then((r) => r.data);
export async function refreshCatalogFromServer() {
  const data = await fetchAllCatalogPages(async ({ limit, offset }) => {
    const response = await api.get(`/variants?limit=${limit}&offset=${offset}`);
    return response.data;
  });
  // fetchAllCatalogPages resolves only after the terminal page arrives.
  await refreshCatalog(data, { complete: true });
  return data;
}

export async function browseVariants(q = "") {
  try {
    if (!q) return refreshCatalogFromServer();
    const { data } = await api.get(`/variants?limit=500&q=${encodeURIComponent(q)}`);
    return data;
  } catch (error) {
    // Keep POS search and barcode lookup available offline. An empty search
    // returns the cached catalog without changing its completeness marker.
    const cached = await searchVariants(q);
    if (cached.length > 0 || !q) return cached;
    throw error;
  }
}
export const searchProducts = (q) => api.get(`/products?q=${encodeURIComponent(q)}`).then((r) => r.data);
export const getVariantsForProduct = (productId) =>
  api.get(`/products/${productId}/variants`).then((r) => r.data);
export const completeSale = (
  items,
  amountReceived,
  clientId,
  { customerId, isCredit = false, dueDate, initialPayment, initialPaymentMethod } = {}
) => {
  const payload = {
    items,
    amount_received: isCredit ? (Number(initialPayment) || 0) : (amountReceived || 0),
    client_id: clientId,
  };
  if (isCredit) {
    payload.is_credit = true;
    payload.customer_id = customerId;
    payload.due_date = dueDate;
    payload.payment_method = "cash";
    payload.initial_payment = Number(initialPayment) || 0;
    if (payload.initial_payment > 0) {
      payload.initial_payment_method = initialPaymentMethod || "cash";
    }
  }
  return api.post("/sales", payload).then((r) => r.data);
};


export const startMpesaPayment = (items, phoneNumber) =>
  api.post("/sales/mpesa", { items, phone_number: phoneNumber }).then((r) => r.data);
export const startManualMpesaPayment = (items, paymentMethod) =>
  api.post("/sales/manual-mpesa", { items, payment_method: paymentMethod }).then((r) => r.data);
export const confirmManualPayment = (saleId, receiptNumber) =>
  api.post(`/sales/${saleId}/manual-payment/confirm`, { receipt_number: receiptNumber }).then((r) => r.data);
export const cancelManualPayment = (saleId) =>
  api.post(`/sales/${saleId}/manual-payment/cancel`).then((r) => r.data);
export const reconcileMpesaPayment = (saleId) =>
  api.post(`/sales/${saleId}/mpesa/reconcile`).then((r) => r.data);
export const getSale = (saleId) => api.get(`/sales/${saleId}`).then((r) => r.data);
export const getProducts = () => api.get("/products").then((r) => r.data);
