import { describe, expect, it } from "vitest";
import { getCheckoutState } from "./checkoutState";

const base = { cartLength: 1, submitting: false, pendingManualPayment: false, paymentMethod: "cash", received: 10, total: 10, mpesaPhone: "", selectedCustomer: null, isManualPayment: false, selectedDestination: null };

describe("checkout critical states", () => {
  it.each([
    ["empty cart", { cartLength: 0 }, true],
    ["cash underpayment", { received: 9 }, true],
    ["cash fully paid", {}, false],
    ["M-Pesa without phone", { paymentMethod: "mpesa" }, true],
    ["M-Pesa with phone", { paymentMethod: "mpesa", mpesaPhone: "0712345678" }, false],
    ["credit without customer", { paymentMethod: "credit" }, true],
    ["manual provider without destination", { paymentMethod: "till", isManualPayment: true }, true],
    ["pending manual sale", { paymentMethod: "till", isManualPayment: true, selectedDestination: { method: "till" }, pendingManualPayment: true }, true],
  ])("blocks %s correctly", (_name, overrides, expected) => {
    expect(getCheckoutState({ ...base, ...overrides }).disabled).toBe(expected);
  });
});
