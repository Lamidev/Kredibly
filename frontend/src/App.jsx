import { Route, Routes, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ScrollToTop from "./components/ui/ScrollToTop";

import LandingPage from "./pages/public/landing-page";
import AboutUs from "./pages/public/about-us";
import SupportHub from "./pages/public/support-hub";
import PrivacyPolicy from "./pages/public/privacy-policy";
import TermsOfService from "./pages/public/terms-of-service";
import ProductPage from "./pages/public/ProductPage";
import SolutionPage from "./pages/public/SolutionPage";
import PricingPage from "./pages/public/PricingPage";
// V2: PublicInvoicePage and PublicReceiptPage removed — customers no longer have browser invoice/receipt pages
// import PublicInvoicePage from "./pages/public/PublicInvoicePage";
// import PublicReceiptPage from "./pages/public/PublicReceiptPage";
import AuthLayout from "./components/auth/layout";
import Login from "./pages/auth/login";
import Register from "./pages/auth/register";
import VerifyEmail from "./pages/auth/verify-email";
import ForgotPassword from "./pages/auth/forgotPassword";
import ResetPassword from "./pages/auth/resetPassword";
import Onboarding from "./pages/merchant/onboarding";
import Activate from "./pages/auth/activate";
import Dashboard from "./pages/merchant/dashboard";
import CreateSale from "./pages/merchant/create-sale";
import InvoicePage from "./pages/merchant/invoice-page";
import Workspace from "./pages/merchant/workspace";
import Customers from "./pages/merchant/customers";
import Money from "./pages/merchant/money";
import Tasks from "./pages/merchant/tasks";
import Kreddy from "./pages/merchant/kreddy";
import SettingsLayout from "./pages/merchant/settings/SettingsLayout";
import SettingsIdentityPage from "./pages/merchant/settings/SettingsIdentityPage";
import SettingsNotificationsPage from "./pages/merchant/settings/SettingsNotificationsPage";
import SettingsKreddyPage from "./pages/merchant/settings/SettingsKreddyPage";
import SettingsPayoutsPage from "./pages/merchant/settings/SettingsPayoutsPage";
import SettingsVerificationPage from "./pages/merchant/settings/SettingsVerificationPage";
import SettingsStaffPage from "./pages/merchant/settings/SettingsStaffPage";
import SettingsPlanPage from "./pages/merchant/settings/SettingsPlanPage";
import ReportsPage from "./pages/merchant/reports";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminMerchants from "./pages/admin/AdminMerchants";
import AdminMerchantDetail from "./pages/admin/AdminMerchantDetail";
import AdminSupport from "./pages/admin/AdminSupport";
import AdminRevenue from "./pages/admin/AdminRevenue";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminMissionControl from "./pages/admin/AdminMissionControl";
import AdminLayout from "./components/admin/AdminLayout";

import DashboardLayout from "./components/dashboard/DashboardLayout";

const App = () => {
  const { user, profile, loading } = useAuth();

  if (loading) return null;

  const getHomeRedirect = () => {
    if (!user) return "/";
    if (user.role === 'admin') return "/admin";
    // If email is not yet verified, user must complete verification first
    if (!user.isVerified) return "/auth/verify-email";
    // A merchant is only truly active when they have BOTH an invoice name AND a WhatsApp number.
    const isFullyActive = profile?.displayName && profile?.whatsappNumber;
    if (isFullyActive) return "/dashboard";
    // Email verified, but needs to complete account setup (name + WhatsApp)
    return "/activate";
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Landing page accessible at /home for development/reference */}
        <Route path="/home" element={<LandingPage />} />
        
        {/* Legacy public pages redirected to home */}
        <Route path="/about" element={<Navigate to="/" replace />} />
        <Route path="/contact" element={<Navigate to="/" replace />} />
        <Route path="/product/:id" element={<Navigate to="/" replace />} />
        <Route path="/product" element={<Navigate to="/" replace />} />
        <Route path="/solution/:id" element={<Navigate to="/" replace />} />
        <Route path="/solution" element={<Navigate to="/" replace />} />
        <Route path="/pricing" element={<Navigate to="/" replace />} />
        <Route path="/waitlist" element={<Navigate to="/" replace />} />

        {/* Legal pages */}
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        {/* V2: Public invoice/receipt browser routes removed — all customer interactions are WhatsApp-native */}
        {/* <Route path="/invoice/:id" element={<PublicInvoicePage />} /> */}
        {/* <Route path="/i/:id" element={<PublicInvoicePage />} /> */}
        {/* <Route path="/r/:id" element={<PublicReceiptPage />} /> */}

        {/* Auth Routes Wrapped in AuthLayout */}
        <Route element={<AuthLayout />}>
          <Route path="/auth/login" element={!user ? <Login /> : <Navigate to={getHomeRedirect()} />} />
          <Route path="/auth/register" element={<Navigate to="/" replace />} />
          <Route path="/auth/verify-email" element={<VerifyEmail />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Protected Routes with Sidebar Layout */}
        <Route
          element={user && user.isVerified && profile?.displayName && profile?.whatsappNumber ? <DashboardLayout /> : <Navigate to={getHomeRedirect()} />}
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/money" element={<Money />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/kreddy" element={<Kreddy />} />
          
          {/* Legacy route fallbacks */}
          <Route path="/sales" element={<Workspace />} />
          <Route path="/sales/new" element={<Workspace />} />
          <Route path="/debtors" element={<Workspace />} />
          <Route path="/pending-balances" element={<Workspace />} />
          <Route path="/reports" element={<Kreddy />} />
          <Route path="/settings" element={<SettingsLayout />}>
            <Route index element={<SettingsIdentityPage />} />
            <Route path="identity" element={<Navigate to="/settings" replace />} />
            <Route path="payouts" element={<SettingsPayoutsPage />} />
            <Route path="verification" element={<SettingsVerificationPage />} />
            <Route path="plan" element={<SettingsPlanPage />} />
          </Route>
          <Route path="/dashboard/invoice/:id" element={<InvoicePage />} />
        </Route>

        {/* /activate — the single account setup screen (invoice name + WhatsApp) */}
        <Route
          path="/activate"
          element={
            !user ? <Navigate to="/auth/login" /> :
            user.role === 'admin' ? <Navigate to="/admin" /> :
            !user.isVerified ? <Navigate to="/auth/verify-email" /> :
            (profile?.displayName && profile?.whatsappNumber) ? <Navigate to="/dashboard" /> :
            <Activate />
          }
        />

        {/* /onboarding — legacy redirect to /activate for backward compatibility */}
        <Route
          path="/onboarding"
          element={<Navigate to="/activate" replace />}
        />

        {/* Admin Routes - Restricted to Founders */}
        <Route
          element={user && user.role === 'admin' ? <AdminLayout /> : <Navigate to={getHomeRedirect()} />}
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/merchants" element={<AdminMerchants />} />
          <Route path="/admin/merchants/:id" element={<AdminMerchantDetail />} />
          <Route path="/admin/support" element={<AdminSupport />} />
          <Route path="/admin/revenue" element={<AdminRevenue />} />
           <Route path="/admin/coupons" element={<AdminCoupons />} />
          <Route path="/admin/mission-control" element={<AdminMissionControl />} />
        </Route>

        {/* Default Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

export default App;