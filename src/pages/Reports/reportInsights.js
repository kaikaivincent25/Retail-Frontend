import { formatCurrency } from "../../utils/money";

const COST_DRIVERS = [
  ["cost_of_goods_sold", "cost of goods sold"],
  ["expense_total", "recorded expenses"],
  ["staff_consumption_total", "staff stock use"],
  ["damage_total", "stock write-offs"],
];

function amount(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function movement(value) {
  if (value > 0) return "increased";
  if (value < 0) return "decreased";
  return "was unchanged";
}

function changeDescription(label, difference) {
  return difference === 0
    ? `${label} was unchanged`
    : `${label} ${movement(difference)} by ${formatCurrency(Math.abs(difference))}`;
}

function changeSentence(label, current, previous, percentChange) {
  const difference = current - previous;
  if (previous === 0) {
    return current === 0
      ? `No ${label.toLowerCase()} was recorded in either period.`
      : `${label} reached ${formatCurrency(current)}; there was no recorded ${label.toLowerCase()} baseline in the comparison period.`;
  }
  if (difference === 0) {
    return `${label} was unchanged compared with the previous equal period.`;
  }
  const percent = percentChange == null
    ? ""
    : ` (${difference > 0 ? "+" : ""}${Number(percentChange).toFixed(1)}%)`;
  return `${changeDescription(label, difference)}${percent} compared with the previous equal period.`;
}

function averageSale(count, sales) {
  return count > 0 ? sales / count : 0;
}

export function buildReportInsights(report) {
  const comparison = report?.comparison;
  if (!report || !comparison) {
    return { headline: "", summary: "", findings: [], actions: [], dataNotes: [] };
  }

  const currentSales = amount(report.total_sales);
  const previousSales = amount(comparison.total_sales);
  const salesChange = currentSales - previousSales;
  const salesSentence = changeSentence(
    "Sales revenue",
    currentSales,
    previousSales,
    comparison.sales_change_percent,
  );
  const costsComplete = Boolean(report.cost_data_complete && comparison.cost_data_complete);
  const currentProfit = amount(report.estimated_profit);
  const previousProfit = amount(comparison.estimated_profit);
  const profitChange = currentProfit - previousProfit;
  const currentTransactions = amount(report.transaction_count);
  const previousTransactions = amount(comparison.transaction_count);
  const currentAverageSale = averageSale(currentTransactions, currentSales);
  const previousAverageSale = averageSale(previousTransactions, previousSales);

  let headline;
  let summary;
  if (!costsComplete) {
    headline = currentSales > 0 ? "Sales recorded; profitability needs attention" : "No sales recorded in this period";
    summary = `${salesSentence} Estimated profit cannot be compared reliably because cost data is incomplete in at least one of the two periods.`;
  } else if (previousSales === 0) {
    headline = currentSales > 0
      ? "Sales activity returned after a quiet period"
      : "No sales recorded in either period";
    summary = `${salesSentence} ${changeDescription("Estimated net profit", profitChange)} compared with a period with no recorded sales.`;
  } else {
    if (salesChange > 0 && profitChange < 0) {
      headline = "Sales grew, but estimated profit fell";
      summary = `${salesSentence} However, estimated net profit decreased by ${formatCurrency(Math.abs(profitChange))}. Review the cost changes below before treating the extra sales as improved performance.`;
    } else if (salesChange < 0 && profitChange > 0) {
      headline = "Estimated profit improved despite lower sales";
      summary = `${salesSentence} Estimated net profit increased by ${formatCurrency(profitChange)}. Check the cost movement below to understand what supported the improvement.`;
    } else {
      headline = salesChange > 0
        ? "Sales increased over the comparison period"
        : salesChange < 0
          ? "Sales decreased over the comparison period"
          : "Sales were unchanged over the comparison period";
      summary = `${salesSentence} ${changeDescription("Estimated net profit", profitChange)}.`;
    }
  }

  const findings = [
    { title: "Sales trend", text: salesSentence },
  ];

  if (costsComplete) {
    findings.push({
      title: "Profit trend",
      text: `${changeDescription("Estimated net profit", profitChange)}, from ${formatCurrency(previousProfit)} to ${formatCurrency(currentProfit)}.`,
    });
  } else {
    findings.push({
      title: "Profit confidence",
      text: "Estimated profit is not a dependable period-to-period comparison until costs are recorded for all sales and relevant stock movements.",
    });
  }

  const costChanges = COST_DRIVERS
    .map(([key, label]) => ({
      label,
      delta: amount(report[key]) - amount(comparison[key]),
    }))
    .filter((item) => item.delta !== 0)
    .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta));
  if (costChanges.length > 0) {
    const largestCostMovement = costChanges[0];
    findings.push({
      title: "Largest recorded cost movement",
      text: `${largestCostMovement.label} ${movement(largestCostMovement.delta)} by ${formatCurrency(Math.abs(largestCostMovement.delta))}. ${costsComplete ? "Review this cost alongside sales and profit." : "This is a recorded-cost signal only; incomplete costs may change the picture."}`,
    });
  }

  if (costsComplete && currentSales > 0 && previousSales > 0) {
    const currentGrossMargin = amount(report.gross_profit) / currentSales * 100;
    const previousGrossMargin = amount(comparison.gross_profit) / previousSales * 100;
    const marginChange = currentGrossMargin - previousGrossMargin;
    findings.push({
      title: "Gross margin",
      text: `Gross margin ${marginChange > 0 ? "improved" : marginChange < 0 ? "fell" : "was unchanged"} by ${Math.abs(marginChange).toFixed(1)} percentage points, from ${previousGrossMargin.toFixed(1)}% to ${currentGrossMargin.toFixed(1)}%.`,
    });
  }

  if (currentTransactions > 0 && previousTransactions > 0) {
    const averageChange = currentAverageSale - previousAverageSale;
    findings.push({
      title: "Average sale",
      text: `${changeDescription("Average sale", averageChange)}, from ${formatCurrency(previousAverageSale)} to ${formatCurrency(currentAverageSale)}.`,
    });
  } else if (currentTransactions > 0 && previousTransactions === 0) {
    findings.push({
      title: "Average sale",
      text: `The average sale was ${formatCurrency(currentAverageSale)}; there were no transactions in the comparison period.`,
    });
  }

  const actions = [];
  const lossProduct = report.loss_making_products?.[0];
  if (lossProduct) {
    actions.push({
      title: "Review a product selling below cost",
      text: `${lossProduct.variant_name} recorded a gross loss of ${formatCurrency(amount(lossProduct.gross_profit))}. Check its selling price and recorded cost.`,
      href: "/inventory",
      linkText: "Review inventory",
    });
  }
  if (report.missing_cost_products?.length > 0) {
    actions.push({
      title: "Complete missing product costs",
      text: `${report.missing_cost_products.length} product${report.missing_cost_products.length === 1 ? "" : "s"} sold without a recorded cost. Add costs before relying on profit figures.`,
      href: "/inventory",
      linkText: "Update product costs",
    });
  }
  if (amount(report.low_stock_count) > 0) {
    actions.push({
      title: "Check replenishment needs",
      text: `${Number(report.low_stock_count).toLocaleString()} active item${Number(report.low_stock_count) === 1 ? " is" : "s are"} at or below its reorder level.`,
      href: "/inventory",
      linkText: "Review stock",
    });
  }
  if (actions.length === 0 && costsComplete) {
    actions.push({
      title: "No priority flag from tracked measures",
      text: "No loss-making products, missing product costs, or low-stock items were flagged for this period. Continue monitoring the next reporting period.",
    });
  }

  const issueLabels = {
    sale_items_missing_cost: "Some sale items have no recorded cost.",
    stock_movements_missing_cost: "Some staff-use or stock write-off movements have no recorded cost.",
    paid_online_orders_missing_cost: "Paid online orders are included in sales, but their item costs are not available to calculate profit.",
  };
  const dataNotes = (report.cost_data_issues || [])
    .map((issue) => issueLabels[issue])
    .filter(Boolean);
  if (!comparison.cost_data_complete) {
    dataNotes.push("The previous comparison period also has incomplete cost data.");
  }
  if (dataNotes.length === 0 && !costsComplete) {
    dataNotes.push("Some costs are incomplete; treat estimated profit as provisional.");
  }

  return { headline, summary, findings, actions, dataNotes };
}
