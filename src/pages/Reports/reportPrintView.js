import { formatCurrency } from "../../utils/money";

const METRICS = [
  ["Sales revenue", "total_sales"],
  ["Cost of goods sold", "cost_of_goods_sold"],
  ["Gross profit", "gross_profit"],
  ["Recorded expenses", "expense_total"],
  ["Staff stock use", "staff_consumption_total"],
  ["Stock write-offs", "damage_total"],
  ["Transactions", "transaction_count"],
  ["Estimated net profit", "estimated_profit"],
  ["Low-stock items", "low_stock_count"],
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dateLabel(value) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function reportMetric(value, key) {
  return key === "transaction_count" || key === "low_stock_count"
    ? Number(value || 0).toLocaleString()
    : formatCurrency(value || 0);
}

function buildTable(headers, rows, emptyMessage) {
  if (!rows.length) return `<p class="empty">${escapeHtml(emptyMessage)}</p>`;
  return `
    <table>
      <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
      <tbody>${rows.join("")}</tbody>
    </table>`;
}

export function buildReportPrintHtml(report, insights, shopProfile, preparedBy = "") {
  const comparison = report.comparison;
  const period = `${dateLabel(report.start_date)} – ${dateLabel(report.end_date)}`;
  const generatedAt = new Date().toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const metricRows = METRICS.map(([label, key]) => `
    <tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(reportMetric(report[key], key))}</td></tr>
  `);
  const dailyRows = (report.daily_breakdown || []).map((day) => `
    <tr>
      <td>${escapeHtml(dateLabel(day.date))}</td>
      <td class="number">${escapeHtml(formatCurrency(day.total))}</td>
      <td class="number">${escapeHtml(formatCurrency(day.expense_total))}</td>
      <td class="number">${escapeHtml(formatCurrency(day.staff_consumption_total))}</td>
      <td class="number">${escapeHtml(formatCurrency(day.net_sales))}</td>
    </tr>
  `);
  const productRows = (report.top_products || []).map((product, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(product.variant_name)}</td>
      <td class="number">${escapeHtml(Number(product.quantity_sold || 0).toLocaleString())}</td>
      <td class="number">${escapeHtml(formatCurrency(product.revenue))}</td>
      <td class="number">${escapeHtml(formatCurrency(product.gross_profit))}</td>
      <td class="number">${product.cost_data_complete && product.gross_margin_percent != null
        ? `${escapeHtml(Number(product.gross_margin_percent).toFixed(1))}%`
        : "—"}</td>
    </tr>
  `);
  const findingItems = insights.findings.map((finding) => `
    <li><strong>${escapeHtml(finding.title)}</strong><span>${escapeHtml(finding.text)}</span></li>
  `);
  const actionItems = insights.actions.map((action) => `
    <li><strong>${escapeHtml(action.title)}</strong><span>${escapeHtml(action.text)}</span></li>
  `);
  if (actionItems.length === 0) {
    actionItems.push("<li><span>No follow-up could be suggested from the available data.</span></li>");
  }
  const notes = insights.dataNotes.map((note) => `<li>${escapeHtml(note)}</li>`);
  const shopName = escapeHtml(shopProfile?.name || "Retail Shop");
  const shopLocation = shopProfile?.location
    ? `<p class="shop-location">${escapeHtml(shopProfile.location)}</p>`
    : "";
  const author = preparedBy ? `<p class="prepared">Prepared by: ${escapeHtml(preparedBy)}</p>` : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${shopName} — Management Performance Report</title>
    <style>
      @page { size: A4; margin: 15mm 14mm 17mm; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #202c29; background: #eef2f0; font: 14px/1.5 Arial, sans-serif; }
      .document { max-width: 900px; margin: 28px auto; padding: 38px 44px; background: white; }
      .print-actions { position: sticky; top: 0; z-index: 1; display: flex; justify-content: flex-end; padding: 12px max(16px, calc((100% - 900px) / 2)); background: #183d33; }
      .print-actions button { padding: 10px 16px; border: 0; border-radius: 6px; background: white; color: #183d33; font-weight: 700; cursor: pointer; }
      header { padding-bottom: 20px; border-bottom: 2px solid #244e40; }
      .brand-row { display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; }
      h1 { margin: 0; color: #183d33; font-size: 25px; line-height: 1.2; }
      .shop-location, .generated { margin: 5px 0 0; color: #5b6964; font-size: 12px; }
      .report-type { color: #38745f; font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; }
      .period { margin: 18px 0 0; font-size: 15px; font-weight: 700; }
      .prepared { margin: 4px 0 0; color: #5b6964; font-size: 11px; }
      main { display: grid; gap: 21px; padding-top: 20px; }
      section { break-inside: auto; }
      h2 { margin: 0 0 9px; color: #183d33; font-size: 16px; }
      h3 { margin: 0 0 8px; font-size: 13px; }
      .executive { padding: 16px 18px; border-left: 4px solid #38745f; background: #f3f8f5; break-inside: avoid; }
      .executive h2 { margin: 4px 0 7px; font-size: 19px; }
      .executive p { margin: 0; color: #43544c; }
      .insight-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
      ul { display: grid; gap: 9px; margin: 0; padding: 0; list-style: none; }
      li { display: grid; gap: 2px; padding-left: 10px; border-left: 2px solid #98b9aa; break-inside: avoid; }
      li span { color: #53615c; font-size: 11px; }
      .actions li { border-color: #d3a94f; }
      .notes { padding: 12px 14px; border: 1px solid #e4d6ae; background: #fffaf0; color: #6a5421; }
      .notes ul { margin-top: 6px; gap: 4px; padding-left: 16px; list-style: disc; }
      table { width: 100%; border-collapse: collapse; font-size: 10px; }
      th, td { padding: 7px 8px; border-bottom: 1px solid #dfe5e2; text-align: left; vertical-align: top; }
      thead th { background: #edf3ef; color: #344a40; font-weight: 700; }
      .number { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .metrics { max-width: 520px; }
      .metrics th { width: 58%; font-weight: 600; }
      .metrics td { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
      .empty { color: #66736e; font-size: 12px; }
      .definitions { padding-top: 12px; border-top: 1px solid #dfe5e2; color: #596862; font-size: 10px; }
      footer { margin-top: 24px; padding-top: 9px; border-top: 1px solid #dfe5e2; color: #65726d; font-size: 9px; text-align: center; }
      @media print {
        body { background: white; font-size: 11px; }
        .print-actions { display: none; }
        .document { max-width: none; margin: 0; padding: 0; }
        main { gap: 14px; }
        .executive, .notes { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        thead { display: table-header-group; }
        tr { break-inside: avoid; }
      }
      @media screen and (max-width: 700px) {
        .document { margin: 0; padding: 24px 18px; }
        .brand-row { display: block; }
        .insight-columns { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <div class="print-actions"><button type="button" id="print-report">Print / Save as PDF</button></div>
    <article class="document">
      <header>
        <div class="brand-row">
          <div><h1>${shopName}</h1>${shopLocation}</div>
          <div>
            <span class="report-type">Management Performance Report</span>
            <p class="generated">Generated ${escapeHtml(generatedAt)}</p>
            ${author}
          </div>
        </div>
        <p class="period">Reporting period: ${escapeHtml(period)}</p>
        <p class="prepared">Comparison period: ${escapeHtml(dateLabel(comparison.start_date))} – ${escapeHtml(dateLabel(comparison.end_date))}</p>
      </header>
      <main>
        <section class="executive">
          <span class="report-type">Executive summary</span>
          <h2>${escapeHtml(insights.headline)}</h2>
          <p>${escapeHtml(insights.summary)}</p>
        </section>
        <section class="insight-columns">
          <div><h3>What the numbers indicate</h3><ul>${findingItems.join("")}</ul></div>
          <div class="actions"><h3>Recommended follow-up</h3><ul>${actionItems.join("")}</ul></div>
        </section>
        ${notes.length ? `<section class="notes"><strong>Data limitations</strong><ul>${notes.join("")}</ul></section>` : ""}
        <section>
          <h2>Financial summary</h2>
          <table class="metrics"><tbody>${metricRows.join("")}</tbody></table>
        </section>
        <section>
          <h2>Daily sales and cash expenses</h2>
          ${buildTable(
            ["Date", "Sales revenue", "Cash expenses", "Staff stock use", "Net after cash expenses"],
            dailyRows,
            "No daily activity was recorded for this period.",
          )}
        </section>
        <section>
          <h2>Highest-volume products</h2>
          ${buildTable(
            ["#", "Product / variant", "Units sold", "Revenue", "Gross profit", "Margin"],
            productRows,
            "No product sales were recorded for this period.",
          )}
        </section>
        <section class="definitions">
          <strong>How to read this report</strong>
          <p>Gross profit is sales revenue less cost of goods sold. Estimated net profit further deducts recorded expenses, staff stock use, and stock write-offs. Daily net after cash expenses is sales revenue less cash expenses; staff stock use is shown separately. Profit figures are estimates and are marked provisional when cost coverage is incomplete.</p>
        </section>
      </main>
      <footer>Confidential business report · ${shopName} · Generated by Retail Shop Information System</footer>
    </article>
  </body>
</html>`;
}

export function openReportPrintView(report, insights, shopProfile, preparedBy) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return false;

  printWindow.opener = null;
  printWindow.document.open();
  printWindow.document.write(buildReportPrintHtml(report, insights, shopProfile, preparedBy));
  printWindow.document.close();
  printWindow.document.getElementById("print-report")?.addEventListener("click", () => {
    printWindow.focus();
    printWindow.print();
  });
  return true;
}
