import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout/Layout";
import {ToastProvider} from "./context/ToastContext";
import "./App.css";
import DevelopmentNotice from "./components/DevelopmentNotice/DevelopmentNotice";
import ErrorBoundary from "./components/ErrorBoundary";

const Landing = lazy(() => import("./pages/Landing/Landing"));
const Login = lazy(() => import("./pages/Login/Login"));
const Signup = lazy(() => import("./pages/Signup/Signup"));
const PublicShop = lazy(() => import("./pages/PublicShop/PublicShop"));
const OrderTracking = lazy(() => import("./pages/OrderTracking/OrderTracking"));
const Orders = lazy(() => import("./pages/Orders/Orders"));
const PlatformLogin = lazy(() => import("./pages/PlatformLogin/PlatformLogin"));
const PlatformDashboard = lazy(() => import("./pages/PlatformDashboard/PlatformDashboard"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const CashierDashboard = lazy(() => import("./pages/Dashboard/CashierDashboard"));
const Sales = lazy(() => import("./pages/Sales/Sales"));
const Expenses = lazy(() => import("./pages/Expenses/Expenses"));
const Products = lazy(() => import("./pages/Products/Products"));
const Inventory = lazy(() => import("./pages/Inventory/Inventory"));
const Staff = lazy(() => import("./pages/Staff/Staff"));
const Customers = lazy(() => import("./pages/Customers/Customers"));
const SalesHistory = lazy(() => import("./pages/SalesHistory/SalesHistory"));
const CashSessions = lazy(() => import("./pages/CashSessions/CashSessions"));
const Reports = lazy(() => import("./pages/Reports/Reports"));
const Accounting = lazy(() => import("./pages/Accounting/Accounting"));
const ActivityLog = lazy(() => import("./pages/ActivityLog/ActivityLog"));
const Profile = lazy(() => import("./pages/Profile/Profile"));
const Billing = lazy(() => import("./pages/Billing/Billing"));
const SyncIssues = lazy(() => import("./pages/SyncIssues"));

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
    </ToastProvider>
  );
}

export default App;
