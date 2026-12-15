# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: critical-flows.spec.js >> order lifecycle advances through mocked status update
- Location: e2e\critical-flows.spec.js:59:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('FIX-20')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('FIX-20') with timeout 5000ms
  - waiting for getByText('FIX-20')

```

```yaml
- alert:
  - heading "This page ran into a problem" [level=1]
  - paragraph: Your data is still safe. Try loading the page again, or reload the app if the problem continues.
  - paragraph:
    - strong: "Cause:"
    - text: Cannot read properties of undefined (reading 'map')
  - button "Try again"
  - button "Reload app"
```

# Test source

```ts
  1  | import { expect, test } from "@playwright/test";
  2  | 
  3  | const user = { id: 1, username: "xc02-fixture", role: "cashier", shop_id: 1 };
  4  | const session = { id: 10, opening_cash: "0.00", status: "open", cash_sales_total: "0.00" };
  5  | const product = { variant_id: "fixture-variant-1", product_name: "Fixture Coffee", variant_name: "Small", selling_price: "10.00", quantity_in_stock: 5, category: "Drinks" };
  6  | 
  7  | async function mockBackend(page, { paymentFailure = false } = {}) {
  8  |   let order = { id: 20, order_number: "FIX-20", status: "pending", payment_status: "pending", payment_method: "cash", customer_name: "Fixture Customer", total: "10.00", created_at: new Date().toISOString(), fulfilment: "pickup" };
  9  |   await page.route("https://retail-backend-nhfk.onrender.com/**", async (route) => {
  10 |     const request = route.request();
  11 |     const path = new URL(request.url()).pathname;
  12 |     if (path === "/auth/login") return route.fulfill({ status: 200, json: { access_token: "test-token", token_type: "bearer" } });
  13 |     if (path === "/auth/me") {
  14 |       const authenticated = request.headers().authorization === "Bearer test-token";
  15 |       return route.fulfill({
  16 |         status: authenticated ? 200 : 401,
  17 |         json: authenticated ? user : { detail: "Not authenticated" },
  18 |       });
  19 |     }
  20 |     if (path === "/cash-sessions/current") return route.fulfill({ status: 200, json: session });
  21 |     if (path === "/products/popular" || path === "/variants") return route.fulfill({ status: 200, json: [product] });
  22 |     if (path === "/profile/me" || path === "/profile/receipt") return route.fulfill({ status: 200, json: { name: "Fixture Shop" } });
  23 |     if (path === "/profile/payment-destinations") return route.fulfill({ status: 200, json: [{ method: "till", label: "Fixture Till", number: "000000" }] });
  24 |     if (path === "/sales/mpesa") return paymentFailure ? route.fulfill({ status: 502, json: { detail: "Payment provider unavailable" } }) : route.fulfill({ status: 200, json: { id: 901, status: "pending", total: "10.00" } });
  25 |     if (path === "/sales") return route.fulfill({ status: 201, json: { id: 902, status: "completed", total: "10.00", payment_method: "cash" } });
  26 |     if (path === "/orders" && request.method() === "GET") return route.fulfill({ status: 200, json: [order] });
  27 |     if (path === "/orders/20" && request.method() === "PATCH") { order = { ...order, ...request.postDataJSON() }; return route.fulfill({ status: 200, json: order }); }
  28 |     if (path === "/orders/20/history") return route.fulfill({ status: 200, json: [] });
  29 |     return route.fulfill({ status: 200, json: [] });
  30 |   });
  31 | }
  32 | 
  33 | async function signIn(page) {
  34 |   await page.goto("/login");
  35 |   await page.getByLabel("Username").fill("xc02-fixture");
  36 |   await page.getByLabel("Password").fill("disposable-password");
  37 |   await page.getByRole("button", { name: /sign in/i }).click();
  38 |   await expect(page).toHaveURL(/dashboard|sales/);
  39 | }
  40 | 
  41 | test("login uses a disposable mocked identity", async ({ page }) => {
  42 |   await mockBackend(page); await signIn(page);
  43 |   expect(await page.evaluate(() => JSON.parse(localStorage.getItem("retail_user")).username)).toBe("xc02-fixture");
  44 |   expect(await page.evaluate(() => localStorage.getItem("retail_access_token"))).toBe("test-token");
  45 | });
  46 | 
  47 | test("POS cash sale completes against mocked sales API", async ({ page }) => {
  48 |   await mockBackend(page); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/sales");
  49 |   await page.getByRole("button", { name: /fixture coffee/i }).click(); await page.getByLabel(/amount received/i).fill("10"); await page.getByRole("button", { name: /complete sale/i }).click();
  50 |   await expect(page.getByRole("heading", { name: "Sale complete" })).toBeVisible();
  51 | });
  52 | 
  53 | test("offline queue retries after connectivity returns", async ({ page }) => {
  54 |   await mockBackend(page); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/sales");
  55 |   await page.evaluate(() => Object.defineProperty(navigator, "onLine", { configurable: true, value: false })); await page.getByRole("button", { name: /fixture coffee/i }).click(); await page.getByLabel(/amount received/i).fill("10"); await page.getByRole("button", { name: /complete sale/i }).click();
  56 |   await expect(page.getByRole("status")).toContainText(/saved|offline|sync/i); await page.evaluate(() => Object.defineProperty(navigator, "onLine", { configurable: true, value: true })); await page.evaluate(() => window.dispatchEvent(new Event("online")));
  57 | });
  58 | 
  59 | test("order lifecycle advances through mocked status update", async ({ page }) => {
  60 |   await mockBackend(page); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/orders");
> 61 |   await expect(page.getByText("FIX-20")).toBeVisible(); await page.getByRole("button", { name: /accept/i }).click(); await expect(page.getByText(/accepted/i)).toBeVisible();
     |                                          ^ Error: expect(locator).toBeVisible() failed
  62 | });
  63 | 
  64 | test("M-Pesa provider failure is shown without real provider traffic", async ({ page }) => {
  65 |   await mockBackend(page, { paymentFailure: true }); await page.addInitScript(({ user }) => { localStorage.setItem("retail_user", JSON.stringify(user)); localStorage.setItem("retail_access_token", "test-token"); }, { user }); await page.goto("/sales");
  66 |   await page.getByRole("button", { name: /fixture coffee/i }).click(); await page.getByRole("button", { name: /M-Pesa/i }).click(); await page.getByLabel(/phone/i).fill("0712345678"); await page.getByRole("button", { name: /send stk push/i }).click();
  67 |   await expect(page.getByText(/payment provider unavailable|could not|failed/i)).toBeVisible();
  68 | });
  69 | 
```