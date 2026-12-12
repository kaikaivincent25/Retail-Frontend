export function getCheckoutState({
  cartLength,
  submitting,
  pendingManualPayment,
  paymentMethod,
  received,
  total,
  mpesaPhone,
  selectedCustomer,
  isManualPayment,
  selectedDestination,
}) {
  const disabled = cartLength === 0 || submitting || pendingManualPayment ||
    (paymentMethod === "cash" && received < total) ||
    (paymentMethod === "mpesa" && (!mpesaPhone.trim() || Math.round(total * 100) % 100 !== 0)) ||
    (paymentMethod === "credit" && !selectedCustomer) ||
    (isManualPayment && !selectedDestination);

  return { disabled };
}
