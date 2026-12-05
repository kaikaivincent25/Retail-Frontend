import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout/Layout";
import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import Dashboard from "./pages/Dashboard/Dashboard";
import Sales from "./pages/Sales/Sales";
import Products from "./pages/Products/Products";
import Inventory from "./pages/Inventory/Inventory";
import Staff from "./pages/Staff/Staff";
import Customers from "./pages/Customers/Customers";
import SalesHistory from "./pages/SalesHistory/SalesHistory";
import CashSessions from "./pages/CashSessions/CashSessions";
import ActivityLog from "./pages/ActivityLog/ActivityLog";
import Reports from "./pages/Reports/Reports"; 
import Accounting from "./pages/Accounting/Accounting"; 
import {ToastProvider} from "./context/ToastContext";
import Profile from "./pages/Profile/Profile";
import CashierDashboard from "./pages/Dashboard/CashierDashboard";
import Expenses from "./pages/Expenses/Expenses";
import Billing from "./pages/Billing/Billing";
import PlatformLogin from "./pages/PlatformLogin/PlatformLogin";
import PlatformDashboard from "./pages/PlatformDashboard/PlatformDashboard";
import SyncIssues from "./pages/SyncIssues";
import "./App.css";
import "./pages/Landing/Landing.css";
import DevelopmentNotice from "./components/DevelopmentNotice/DevelopmentNotice";
import PublicShop from "./pages/PublicShop/PublicShop";
import OrderTracking from "./pages/OrderTracking/OrderTracking";
import Orders from "./pages/Orders/Orders";
import ErrorBoundary from "./components/ErrorBoundary";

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
              <AppRoutes />
            </DevelopmentNotice>
          </RouteErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
