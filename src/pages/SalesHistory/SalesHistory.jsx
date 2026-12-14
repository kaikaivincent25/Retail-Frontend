import { useCallback, useEffect, useState } from "react";
import { listAllUsers } from "../../services/usersApi";
import {
  listSales, getSale,
} from "../../services/salesHistoryApi";
import {
  confirmManualPayment,
  cancelManualPayment,
  reconcileMpesaPayment,
} from "../../services/salesApi";
import { getMe, getReceiptProfile } from "../../services/profileApi";
import { extractErrorMessage } from "../../services/errorHandling";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Receipt, { printReceipt } from "../../components/Receipt/Receipt";
import "./SalesHistory.css";

const PAYMENT_METHOD_LABELS = {
  cash: "Cash",
  mpesa: "M-Pesa STK Push",
  pochi: "Pochi la Biashara",
  till: "Buy Goods Till",
  paybill: "PayBill",
};

function SalesHistory() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [sales, setSales] = useState([]);
  const [pagination, setPagination] = useState({ has_more: false, total: 0 });
  const [skip, setSkip] = useState(0);
  const [staff, setStaff] = useState([]);
  const [receiptProfile, setReceiptProfile] = useState(null);
  const [cashierName, setCashierName] = useState("");
  const [cashierId, setCashierId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedSale, setSelectedSale] = useState(null);
  const [receiptNumber, setReceiptNumber] = useState("");
  const [paymentActionError, setPaymentActionError] = useState("");
  const [paymentActionMessage, setPaymentActionMessage] = useState("");
  const [paymentActionBusy, setPaymentActionBusy] = useState(false);

  useEffect(() => {
    getReceiptProfile()
      .then(setReceiptProfile)
      .catch((err) => showToast(extractErrorMessage(err), "error"));
    getMe()
      .then((profile) => setCashierName(profile.full_name))
      .catch((err) => showToast(extractErrorMessage(err), "error"));
  }, [showToast]);

  useEffect(() => {
    if (user?.role === "cashier") return;
    listAllUsers().then(setStaff).catch(() => setStaff([])); // manager may not have /users access; fail quietly
  }, [user?.role]);

  const refresh = useCallback(() => {
    listSales({
      cashierId: cashierId || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      skip,
    }).then((result) => {
      setSales(result.items);
      setPagination(result);
    });
  }, [cashierId, startDate, endDate, skip]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function openDetail(saleId) {
    const full = await getSale(saleId);
    setSelectedSale(full);
    setReceiptNumber("");
    setPaymentActionError("");
    setPaymentActionMessage("");
  }

  async function handleConfirmPayment() {
    if (!selectedSale || !receiptNumber.trim() || paymentActionBusy) return;
    setPaymentActionBusy(true);
    setPaymentActionError("");
    setPaymentActionMessage("");
    try {
      const updated = await confirmManualPayment(selectedSale.id, receiptNumber);
      setSelectedSale(updated);
      setReceiptNumber("");
      refresh();
    } catch (err) {
      setPaymentActionError(extractErrorMessage(err));
    } finally {
      setPaymentActionBusy(false);
    }
  }

  async function handleCancelPayment() {
    if (!selectedSale || paymentActionBusy) return;
    setPaymentActionBusy(true);
    setPaymentActionError("");
    setPaymentActionMessage("");
    try {
      const updated = await cancelManualPayment(selectedSale.id);
      setSelectedSale(updated);
      refresh();
    } catch (err) {
      setPaymentActionError(extractErrorMessage(err));
    } finally {
      setPaymentActionBusy(false);
    }
  }

  async function handleReconcilePayment() {
    if (!selectedSale || paymentActionBusy) return;
    setPaymentActionBusy(true);
    setPaymentActionError("");
    setPaymentActionMessage("");
    try {
      const result = await reconcileMpesaPayment(selectedSale.id);
      setSelectedSale(result.sale);
      setPaymentActionMessage(result.message);
      refresh();
    } catch (err) {
      setPaymentActionError(extractErrorMessage(err));
    } finally {
      setPaymentActionBusy(false);
    }
  }

  return (
    <div className="sales-history-page">
      <div className="page-title-row">
        <h1>Sales History</h1>
        <button type="button" onClick={() => window.print()}>Print sales report</button>
      </div>

      <div className="history-filters">
        {user?.role !== "cashier" && (
          <select value={cashierId} onChange={(e) => { setCashierId(e.target.value); setSkip(0); }}>
            <option value="">All cashiers</option>
            {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
          </select>
        )}

        <label>
          From
          <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setSkip(0); }} />
        </label>
        <label>
          To
          <input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setSkip(0); }} />
        </label>

        {(cashierId || startDate || endDate) && (
          <button className="clear-filters" onClick={() => { setCashierId(""); setStartDate(""); setEndDate(""); setSkip(0); }}>
            Clear filters
          </button>
        )}
      </div>

      <a href="/reports/sessions" className="sessions-link">View cash session history</a>

      <table className="sales-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id}>
              <td>{sale.created_at ? new Date(sale.created_at).toLocaleString() : "—"}</td>
              <td>KSh {sale.total}</td>
              <td>{PAYMENT_METHOD_LABELS[sale.payment_method] || sale.payment_method}</td>
              <td><span className={`status-badge ${sale.status}`}>{sale.status}</span></td>
              <td><button onClick={() => openDetail(sale.id)}>View</button></td>
            </tr>
          ))}
          {sales.length === 0 && (
            <tr><td colSpan={5} className="empty-hint">No sales match these filters.</td></tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button type="button" disabled={skip === 0} onClick={() => setSkip(Math.max(0, skip - 50))}>
          ← Newer
        </button>
        <span>{pagination.total === 0 ? 0 : skip + 1}–{skip + sales.length} of {pagination.total} sales</span>
        <button type="button" disabled={!pagination.has_more} onClick={() => setSkip(skip + 50)}>
          Older →
        </button>
      </div>

      {selectedSale && (
        <>
          <div className="modal-overlay" onClick={() => setSelectedSale(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <h3>Sale #{selectedSale.id}</h3>
              <table className="sale-items-table">
                <thead>
                  <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr>
                </thead>
                <tbody>
                  {(selectedSale.items || []).map((item) => (
                    <tr key={item.id}>
                      <td>{item.variant_name}</td>
                      <td>{item.quantity}</td>
                      <td>KSh {item.unit_price}</td>
                      <td>KSh {item.line_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="sale-detail-totals">
                <div><span>Payment method</span><span>{PAYMENT_METHOD_LABELS[selectedSale.payment_method] || selectedSale.payment_method}</span></div>
                <div><span>Status</span><span>{selectedSale.status}</span></div>
                <div><span>Subtotal</span><span>KSh {selectedSale.subtotal}</span></div>
                <div><span>Total</span><span>KSh {selectedSale.total}</span></div>
                <div><span>Received</span><span>KSh {selectedSale.amount_received}</span></div>
                <div><span>Change</span><span>KSh {selectedSale.change}</span></div>
                {selectedSale.payment_destination_number && (
                  <div><span>Payment destination</span><span>{selectedSale.payment_destination_number}</span></div>
                )}
                {selectedSale.payment_account_number && (
                  <div><span>PayBill account</span><span>{selectedSale.payment_account_number}</span></div>
                )}
                {selectedSale.mpesa_receipt_number && (
                  <div><span>M-Pesa confirmation code</span><span>{selectedSale.mpesa_receipt_number}</span></div>
                )}
              </div>
              {selectedSale.status === "pending" &&
                ["pochi", "till", "paybill"].includes(selectedSale.payment_method) && (
                  <div className="manual-payment-history-actions">
                    <p>
                      Verify the customer's payment in M-Pesa and confirm the amount and destination before completing this sale.
                    </p>
                    <label htmlFor="history-mpesa-receipt">M-Pesa confirmation code</label>
                    <input
                      id="history-mpesa-receipt"
                      value={receiptNumber}
                      onChange={(e) => setReceiptNumber(e.target.value)}
                      maxLength={30}
                      placeholder="e.g. QGH123ABC"
                    />
                    {paymentActionError && <p className="payment-action-error">{paymentActionError}</p>}
                    <div>
                      <button
                        type="button"
                        onClick={handleConfirmPayment}
                        disabled={paymentActionBusy || !receiptNumber.trim()}
                      >
                        {paymentActionBusy ? "Processing..." : "Confirm payment received"}
                      </button>
                      <button type="button" onClick={handleCancelPayment} disabled={paymentActionBusy}>
                        Cancel and release stock
                      </button>
                    </div>
                  </div>
                )}
              {selectedSale.status === "pending" &&
                selectedSale.payment_method === "mpesa" &&
                user?.role !== "cashier" && (
                  <div className="mpesa-reconcile-history-actions">
                    <p>
                      Check the payment with Daraja. If the result is unclear, the sale remains pending and its stock stays reserved.
                    </p>
                    {paymentActionError && <p className="payment-action-error">{paymentActionError}</p>}
                    {paymentActionMessage && <p role="status">{paymentActionMessage}</p>}
                    <button
                      type="button"
                      onClick={handleReconcilePayment}
                      disabled={paymentActionBusy}
                    >
                      {paymentActionBusy ? "Checking..." : "Check Daraja payment status"}
                    </button>
                  </div>
                )}
              <div className="sale-history-modal-actions">
                {selectedSale.status === "completed" && (
                  <button
                    type="button"
                    className="sale-history-print"
                    onClick={printReceipt}
                  >
                    <span aria-hidden="true">▤</span>
                    Print receipt
                  </button>
                )}
                <button type="button" onClick={() => setSelectedSale(null)}>Close</button>
              </div>
            </div>
          </div>
          {selectedSale.status === "completed" && (
            <Receipt
              sale={selectedSale}
              shopName={receiptProfile?.name}
              shopLocation={receiptProfile?.location}
              cashierName={
                selectedSale.cashier_name ||
                staff.find((member) => member.id === selectedSale.cashier_id)?.full_name ||
                (selectedSale.cashier_id === user?.id ? cashierName : "")
              }
            />
          )}
        </>
      )}
    </div>
  );
}

export default SalesHistory;
