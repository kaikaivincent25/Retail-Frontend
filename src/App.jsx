import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout/Layout";
import {ToastProvider} from "./context/ToastContext";
import "./App.css";
import DevelopmentNotice from "./components/DevelopmentNotice/DevelopmentNotice";
import ErrorBoundary from "./components/ErrorBoundary";
import { ConfirmProvider } from "./context/ConfirmContext";

const LAZY_RELOAD_KEY = "retail-lazy-reload";

function isChunkLoadError(error) {
  const message = String(error?.message || error || "");
  return (
    error?.name === "ChunkLoadError" ||
    message.includes("Failed to fetch dynamically imported module") ||
    message.includes("Importing a module script failed")
  );
}

function hasReloadedForChunkError() {
  try {
    return sessionStorage.getItem(LAZY_RELOAD_KEY) === "true";
  } catch {
    return false;
  }
}

function markChunkReload() {
  try {
    sessionStorage.setItem(LAZY_RELOAD_KEY, "true");
    return true;
  } catch {
    return false;
  }
}

function lazyWithRetry(importPage) {
  return lazy(async () => {
    try {
      const page = await importPage();
      try {
        sessionStorage.removeItem(LAZY_RELOAD_KEY);
      } catch {
        // Browser storage may be unavailable; the page can still render.
      }
      return page;
    } catch (error) {
      if (isChunkLoadError(error) && !hasReloadedForChunkError()) {
        if (markChunkReload()) {
          window.location.reload();
          return new Promise(() => {});
        }
      }

      throw error;
    }
  });
}

const Landing = lazyWithRetry(() => import("./pages/Landing/Landing"));
const Login = lazyWithRetry(() => import("./pages/Login/Login"));
const Signup = lazyWithRetry(() => import("./pages/Signup/Signup"));
const PublicShop = lazyWithRetry(() => import("./pages/PublicShop/PublicShop"));
const OrderTracking = lazyWithRetry(() => import("./pages/OrderTracking/OrderTracking"));
const Orders = lazyWithRetry(() => import("./pages/Orders/Orders"));
const PlatformLogin = lazyWithRetry(() => import("./pages/PlatformLogin/PlatformLogin"));
const PlatformDashboard = lazyWithRetry(() => import("./pages/PlatformDashboard/PlatformDashboard"));
const Dashboard = lazyWithRetry(() => import("./pages/Dashboard/Dashboard"));
const CashierDashboard = lazyWithRetry(() => import("./pages/Dashboard/CashierDashboard"));
const Sales = lazyWithRetry(() => import("./pages/Sales/Sales"));
const Expenses = lazyWithRetry(() => import("./pages/Expenses/Expenses"));
const Products = lazyWithRetry(() => import("./pages/Products/Products"));
const Inventory = lazyWithRetry(() => import("./pages/Inventory/Inventory"));
const Staff = lazyWithRetry(() => import("./pages/Staff/Staff"));
const Customers = lazyWithRetry(() => import("./pages/Customers/Customers"));
const SalesHistory = lazyWithRetry(() => import("./pages/SalesHistory/SalesHistory"));
const CashSessions = lazyWithRetry(() => import("./pages/CashSessions/CashSessions"));
const Reports = lazyWithRetry(() => import("./pages/Reports/Reports"));
const Accounting = lazyWithRetry(() => import("./pages/Accounting/Accounting"));
const ActivityLog = lazyWithRetry(() => import("./pages/ActivityLog/ActivityLog"));
const Profile = lazyWithRetry(() => import("./pages/Profile/Profile"));
const Billing = lazyWithRetry(() => import("./pages/Billing/Billing"));
const SyncIssues = lazyWithRetry(() => import("./pages/SyncIssues"));

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="route-loading" aria-live="polite" aria-busy="true">
        <div className="route-loading-spinner" aria-hidden="true" />
        <p>Loading your workspace…</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Layout>{children}</Layout>;
}

function RoleDashboard() {
  const { user } = useAuth();
  return user?.role === "cashier" ? <CashierDashboard /> : <Dashboard />;
}

function RouteLoading() {
  return (
    <main className="route-loading" aria-live="polite" aria-busy="true">
      <div className="route-loading-spinner" aria-hidden="true" />
      <p>Loading your workspace…</p>
    </main>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/shop/:slug" element={<PublicShop />} />
      <Route path="/track-order" element={<OrderTracking />} />
      <Route path="/orders" element={<ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}><Orders /></ProtectedRoute>} />
      <Route path="/platform/login" element={<PlatformLogin />} />
      <Route path="/platform" element={<PlatformDashboard />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <RoleDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sales"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <Sales />
          </ProtectedRoute>
        }
      />
      <Route
        path="/expenses"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <Expenses />
          </ProtectedRoute>
        }
      />
      <Route
        path="/products"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager"]}>
            <Products />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager"]}>
            <Inventory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Staff />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <Customers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/sales"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <SalesHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cashsessions"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <CashSessions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/sessions"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager", "cashier"]}>
            <CashSessions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager"]}>
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/accounting"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager"]}>
            <Accounting />
          </ProtectedRoute>
        }
      />
      <Route
        path="/audit"
        element={
          <ProtectedRoute allowedRoles={["admin", "manager"]}>
            <ActivityLog />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/billing"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Billing />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sync-issues"
        element={
          <ProtectedRoute>
            <SyncIssues />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function RouteErrorBoundary({ children }) {
  const location = useLocation();

  return <ErrorBoundary resetKey={location.pathname}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
      <AuthProvider>
        <BrowserRouter>
          <RouteErrorBoundary>
            <DevelopmentNotice>
              <Suspense fallback={<RouteLoading />}>
                <AppRoutes />
              </Suspense>
            </DevelopmentNotice>
          </RouteErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}

export default App;
