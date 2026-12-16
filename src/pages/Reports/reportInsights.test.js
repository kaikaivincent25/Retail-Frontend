import { describe, expect, it } from "vitest";
import { buildReportInsights } from "./reportInsights";
import { buildReportPrintHtml } from "./reportPrintView";

function report(overrides = {}) {
  return {
    total_sales: 1200,
    transaction_count: 12,
    estimated_profit: 180,
    cost_of_goods_sold: 600,
    expense_total: 250,
    staff_consumption_total: 100,
    damage_total: 70,
    cost_data_complete: true,
    cost_data_issues: [],
    low_stock_count: 0,
    missing_cost_products: [],
    loss_making_products: [],
    comparison: {
      total_sales: 1000,
      transaction_count: 10,
      estimated_profit: 220,
      cost_of_goods_sold: 450,
      expense_total: 200,
      staff_consumption_total: 80,
      damage_total: 50,
      cost_data_complete: true,
      sales_change_percent: 20,
    },
    ...overrides,
  };
}

describe("buildReportInsights", () => {
  it("explains when sales rise while profit falls and identifies the largest recorded cost movement", () => {
    const insights = buildReportInsights(report());

    expect(insights.headline).toBe("Sales grew, but estimated profit fell");
    expect(insights.summary).toContain("increased by");
    expect(insights.summary).toContain("decreased by");
    expect(insights.findings.find((finding) => finding.title === "Largest recorded cost movement").text)
      .toContain("cost of goods sold");
  });

  it("withholds profit conclusions and explains missing cost coverage", () => {
    const insights = buildReportInsights(report({
      cost_data_complete: false,
      cost_data_issues: ["paid_online_orders_missing_cost"],
      comparison: {
        ...report().comparison,
        cost_data_complete: true,
      },
    }));

    expect(insights.headline).toBe("Sales recorded; profitability needs attention");
    expect(insights.findings.find((finding) => finding.title === "Profit confidence").text)
      .toContain("not a dependable");
    expect(insights.dataNotes).toContain(
      "Paid online orders are included in sales, but their item costs are not available to calculate profit.",
    );
  });

  it("recommends specific follow-up for loss-making products and low stock", () => {
    const insights = buildReportInsights(report({
      loss_making_products: [{ variant_name: "Tea 250g", gross_profit: -45 }],
      low_stock_count: 2,
    }));

    expect(insights.actions.map((action) => action.title)).toEqual([
      "Review a product selling below cost",
      "Check replenishment needs",
    ]);
  });

  it("handles a zero-sales comparison period without presenting missing data as a cost problem", () => {
    const insights = buildReportInsights(report({
      total_sales: 500,
      transaction_count: 5,
      estimated_profit: 100,
      comparison: {
        ...report().comparison,
        total_sales: 0,
        transaction_count: 0,
        estimated_profit: -25,
        cost_data_complete: true,
        sales_change_percent: null,
      },
    }));

    expect(insights.headline).toBe("Sales activity returned after a quiet period");
    expect(insights.summary).not.toContain("cost data is incomplete");
  });

  it("builds a standalone print document and escapes shop and product names", () => {
    const data = report({
      top_products: [{
        variant_name: "<script>alert(1)</script>",
        quantity_sold: 2,
        revenue: 50,
        gross_profit: 10,
        cost_data_complete: true,
        gross_margin_percent: 20,
      }],
    });
    const insights = buildReportInsights(data);
    const html = buildReportPrintHtml(
      data,
      insights,
      { name: "<img src=x onerror=alert(1)>", location: "Town" },
      "Manager",
    );

    expect(html).toContain("Management Performance Report");
    expect(html).toContain("Print / Save as PDF");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
  });
});
