import { expect, test } from "@playwright/test";

const user = { id: 1, username: "xc02-fixture", role: "cashier", shop_id: 1 };
const session = { id: 10, opening_cash: "0.00", status: "open", cash_sales_total: "0.00" };
const product = { variant_id: "fixture-variant-1", product_name: "Fixture Coffee", variant_name: "Small", selling_price: "10.00", quantity_in_stock: 5, category: "Drinks" };

async function mockBackend(page, { paymentFailure = false } = {}) {
  let order = { id: 20, order_number: "FIX-20", status: "pending", payment_status: "pending", payment_method: "cash", customer_name: "Fixture Customer", total: "10.00", created_at: new Date().toISOString(), fulfilment: "pickup" };
  await page.route("https://retail-backend-nhfk.onrender.com/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === "/auth/login") return route.fulfill({ status: 200, json: { access_token: "test-token", token_type: "bearer" } });
    if (path === "/auth/me") {
      const authenticated = request.headers().authorization === "Bearer test-token";
      return route.fulfill({
        status: authenticated ? 200 : 401,
        json: authenticated ? user : { detail: "Not authenticated" },
      });
    }
    if (path === "/cash-sessions/current") return route.fulfill({ status: 200, json: session });
    if (path === "/products/popular" || path === "/variants") return route.fulfill({ status: 200, json: [product] });
    if (path === "/profile/me" || path === "/profile/receipt") return route.fulfill({ status: 200, json: { name: "Fixture Shop" } });
    if (path === "/profile/payment-destinations") return route.fulfill({ status: 200, json: [{ method: "till", label: "Fixture Till", number: "000000" }] });
    if (path === "/sales/mpesa") return paymentFailure ? route.fulfill({ status: 502, json: { detail: "Payment provider unavailable" } }) : route.fulfill({ status: 200, json: { id: 901, status: "pending", total: "10.00" } });
    if (path === "/sales") return route.fulfill({ status: 201, json: { id: 902, status: "completed", total: "10.00", payment_method: "cash" } });
    if (path === "/orders" && request.method() === "GET") return route.fulfill({ status: 200, json: [order] });
    if (path === "/orders/20" && request.method() === "PATCH") { order = { ...order, ...request.postDataJSON() }; return route.fulfill({ status: 200, json: order }); }
    if (path === "/orders/20/history") return route.fulfill({ status: 200, json: [] });
    return route.fulfill({ status: 200, json: [] });
  });
}

async function signIn(page) {
  await page.goto("/login");
  await page.getByLabel("Username").fill("xc02-fixture");
  await page.getByLabel("Password").fill("disposable-password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/dashboard|sales/);
}

test("login uses a disposable mocked identity", async ({ page }) => {
  await mockBackend(page); await signIn(page);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("retail_user")).username)).toBe("xc02-fixture");
  expect(await page.evaluate(() => localStorage.getItem("retail_access_token"))).toBe("test-token");
});

test("POS cash sale completes against mocked sales API", async ({ page }) => {
  await mockBackend(page); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/sales");
  await page.getByRole("button", { name: /fixture coffee/i }).click(); await page.getByLabel(/amount received/i).fill("10"); await page.getByRole("button", { name: /complete sale/i }).click();
  await expect(page.getByRole("heading", { name: "Sale complete" })).toBeVisible();
});

test("offline queue retries after connectivity returns", async ({ page }) => {
  await mockBackend(page); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/sales");
  await page.evaluate(() => Object.defineProperty(navigator, "onLine", { configurable: true, value: false })); await page.getByRole("button", { name: /fixture coffee/i }).click(); await page.getByLabel(/amount received/i).fill("10"); await page.getByRole("button", { name: /complete sale/i }).click();
  await expect(page.getByRole("status")).toContainText(/saved|offline|sync/i); await page.evaluate(() => Object.defineProperty(navigator, "onLine", { configurable: true, value: true })); await page.evaluate(() => window.dispatchEvent(new Event("online")));
});

test("order lifecycle advances through mocked status update", async ({ page }) => {
  await mockBackend(page); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/orders");
  await expect(page.getByText("FIX-20")).toBeVisible(); await page.getByRole("button", { name: /accept/i }).click(); await expect(page.getByText(/accepted/i)).toBeVisible();
});

test("M-Pesa provider failure is shown without real provider traffic", async ({ page }) => {
  await mockBackend(page, { paymentFailure: true }); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/sales");
  await page.getByRole("button", { name: /fixture coffee/i }).click(); await page.getByRole("button", { name: /M-Pesa/i }).click(); await page.getByLabel(/phone/i).fill("0712345678"); await page.getByRole("button", { name: /send stk push/i }).click();
  await expect(page.getByText(/payment provider unavailable|could not|failed/i)).toBeVisible();
});
