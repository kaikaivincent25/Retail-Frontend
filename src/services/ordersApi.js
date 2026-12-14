import api from "./api";
import { normalizeListPage } from "./listPage";

export const listCustomerOrders = ({
  status = "",
  paymentStatus = "",
  search = "",
  remindersOnly = false,
  skip = 0,
  limit = 50,
} = {}) => {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (paymentStatus) params.set("payment_status", paymentStatus);
  if (search.trim()) params.set("search", search.trim());
  if (remindersOnly) params.set("reminders_only", "true");
  params.set("skip", skip);
  params.set("limit", limit);
  const query = params.toString();
  return api.get(`/orders?${query}`).then((r) =>
    normalizeListPage(r.data, { skip, limit })
  );
};
export const updateCustomerOrder = (id, data) => api.patch(`/orders/${id}`, data).then((r) => r.data);
export const confirmCustomerOrderPayment = (id, receipt) => api.post(`/orders/${id}/payment/confirm?receipt_number=${encodeURIComponent(receipt)}`).then((r) => r.data);
export const recordCustomerOrderPayment = (id, reference) =>
  api.post(`/orders/${id}/payment/record`, { reference: reference || null }).then((r) => r.data);
export const getCustomerOrderHistory = (id, { skip = 0, limit = 50 } = {}) =>
  api.get(`/orders/${id}/history?skip=${skip}&limit=${limit}`).then((r) =>
    normalizeListPage(r.data, { skip, limit })
  );
