import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }      from './context/AuthContext.jsx';
import { ThemeProvider }     from './context/ThemeContext.jsx';
import { ToastProvider }     from './context/ToastContext.jsx';
import ProtectedRoute, {
  FarmerRoute, BuyerRoute, TransporterRoute, AdminRoute,
  FarmerAdminRoute, BuyerAdminRoute, TransporterAdminRoute, AnyRoleRoute
}                            from './components/ProtectedRoute.jsx';
import Layout                from './components/Layout.jsx';

// ── Auth pages ────────────────────────────────────────────────────
import LoginPage             from './pages/LoginPage.jsx';
import SignupPage            from './pages/SignupPage.jsx';
import UnauthorizedPage      from './pages/UnauthorizedPage.jsx';
import ForgotPasswordPage    from './pages/ForgotPasswordPage.jsx';
import OnboardingPage        from './pages/OnboardingPage.jsx';

// ── Role Dashboards ───────────────────────────────────────────────
import Dashboard             from './pages/Dashboard.jsx';          // Farmer
import BuyerDashboard        from './pages/buyer/BuyerDashboard.jsx';
import TransporterDashboard  from './pages/transporter/TransporterDashboard.jsx';
import AdminDashboard        from './pages/admin/AdminDashboard.jsx';

// ── Shared marketplace API
import MarketplacePage from './pages/buyer/MarketplacePage.jsx';
import FarmerEarningsPage from './pages/farmer/FarmerEarningsPage.jsx';

// ── Farmer pages ──────────────────────────────────────────────────
import FieldPage             from './pages/FieldPage.jsx';
import HarvestPlanPage       from './pages/HarvestPlanPage.jsx';
import PestDiseasePage       from './pages/PestDiseasePage.jsx';
import WaterUsagePage        from './pages/WaterUsagePage.jsx';
import SoilCropPage          from './pages/SoilCropPage.jsx';
import EquipmentPage         from './pages/EquipmentPage.jsx';
import LivestockPage         from './pages/LivestockPage.jsx';
import InventoryPage         from './pages/InventoryPage.jsx';
import LabResultsPage        from './pages/LabResultsPage.jsx';
import CropCalendarPage      from './pages/CropCalendarPage.jsx';
import FarmMapPage           from './pages/FarmMapPage.jsx';
import DroneOperationsPage   from './pages/DroneOperationsPage.jsx';
import PrecisionAgPage       from './pages/PrecisionAgPage.jsx';
import SatelliteMonitoringPage from './pages/SatelliteMonitoringPage.jsx';
import CarbonCreditPage      from './pages/CarbonCreditPage.jsx';
import TraceabilityPage      from './pages/TraceabilityPage.jsx';
import MyProductsPage        from './pages/farmer/MyProductsPage.jsx';
import FarmerOrdersPage      from './pages/farmer/FarmerOrdersPage.jsx';
import FarmerShipmentsPage   from './pages/farmer/FarmerShipmentsPage.jsx';
import FarmerContractsPage   from './pages/farmer/FarmerContractsPage.jsx';

// ── v17 Diamond — Farmer pages ──────────────────────────────────
import QualityCertPage       from './pages/farmer/QualityCertPage.jsx';
import BulkPricingPage       from './pages/farmer/BulkPricingPage.jsx';
import FarmAnalyticsPage     from './pages/farmer/FarmAnalyticsPage.jsx';
import PostHarvestPage       from './pages/farmer/PostHarvestPage.jsx';

// ── v17 Diamond — Buyer pages ────────────────────────────────────
import SupplierDirectoryPage  from './pages/buyer/SupplierDirectoryPage.jsx';
import PurchaseAnalyticsPage  from './pages/buyer/PurchaseAnalyticsPage.jsx';
import PriceAlertsPage        from './pages/buyer/PriceAlertsPage.jsx';
import OrderTemplatesPage     from './pages/buyer/OrderTemplatesPage.jsx';

// ── v17 Diamond — Transporter pages ─────────────────────────────
import FleetManagementPage    from './pages/transporter/FleetManagementPage.jsx';
import DriverManagementPage   from './pages/transporter/DriverManagementPage.jsx';
import BidStrategyPage        from './pages/transporter/BidStrategyPage.jsx';
import ExpenseTrackerPage     from './pages/transporter/ExpenseTrackerPage.jsx';

// ── v17 Diamond — Admin pages ────────────────────────────────────
import PayoutManagementPage   from './pages/admin/PayoutManagementPage.jsx';
import KYCVerificationPage    from './pages/admin/KYCVerificationPage.jsx';
import PlatformConfigPage     from './pages/admin/PlatformConfigPage.jsx';
import NotificationCenterPage from './pages/admin/NotificationCenterPage.jsx';

// ── v17 Diamond NEW — Farmer ──────────────────────────────────────
import CropInsightsPage       from './pages/farmer/CropInsightsPage.jsx';
import FarmerMarketPage       from './pages/farmer/FarmerMarketPage.jsx';
import FarmReportsPage        from './pages/farmer/FarmReportsPage.jsx';
import AgriToolsPage          from './pages/farmer/AgriToolsPage.jsx';

// ── v17 Diamond NEW — Buyer ───────────────────────────────────────
import BuyerDemandPlannerPage   from './pages/buyer/BuyerDemandPlannerPage.jsx';
import BuyerContractTrackerPage from './pages/buyer/BuyerContractTrackerPage.jsx';
import BuyerSpendAnalysisPage   from './pages/buyer/BuyerSpendAnalysisPage.jsx';
import BuyerQualityReviewPage   from './pages/buyer/BuyerQualityReviewPage.jsx';

// ── v17 Diamond NEW — Transporter ────────────────────────────────
import RouteOptimizerPage         from './pages/transporter/RouteOptimizerPage.jsx';
import TransporterAnalyticsPage   from './pages/transporter/TransporterAnalyticsPage.jsx';
import TransporterInsurancePage   from './pages/transporter/TransporterInsurancePage.jsx';

// ── v17 Diamond NEW — Admin ───────────────────────────────────────
import AdminRevenueAnalyticsPage  from './pages/admin/AdminRevenueAnalyticsPage.jsx';
import AdminPlatformHealthPage    from './pages/admin/AdminPlatformHealthPage.jsx';
import AdminUserRolesPage         from './pages/admin/AdminUserRolesPage.jsx';
import AdminAuditLogsPage         from './pages/admin/AdminAuditLogsPage.jsx';

// ── Buyer pages ───────────────────────────────────────────────────
import MarketplacePage       from './pages/MarketplacePage.jsx';
import BuyerOrdersPage       from './pages/buyer/BuyerOrdersPage.jsx';
import BuyerShipmentsPage    from './pages/buyer/BuyerShipmentsPage.jsx';
import BuyerPaymentsPage     from './pages/buyer/BuyerPaymentsPage.jsx';
import BuyerInvoicesPage     from './pages/buyer/BuyerInvoicesPage.jsx';
import BuyerFavouritesPage   from './pages/buyer/BuyerFavouritesPage.jsx';
import BuyerContractsPage    from './pages/buyer/BuyerContractsPage.jsx';

// ── Transporter pages ─────────────────────────────────────────────
import AvailableJobsPage     from './pages/transporter/AvailableJobsPage.jsx';
import TransporterShipmentsPage from './pages/transporter/TransporterShipmentsPage.jsx';
import TransporterVehiclesPage from './pages/transporter/TransporterVehiclesPage.jsx';
import TransporterEarningsPage from './pages/transporter/TransporterEarningsPage.jsx';
import TransporterRoutesPage from './pages/transporter/TransporterRoutesPage.jsx';
import TransporterPaymentsPage from './pages/transporter/TransporterPaymentsPage.jsx';

// ── Admin pages ───────────────────────────────────────────────────
import AdminUsersPage        from './pages/admin/AdminUsersPage.jsx';
import AdminFarmersPage      from './pages/admin/AdminFarmersPage.jsx';
import AdminBuyersPage       from './pages/admin/AdminBuyersPage.jsx';
import AdminTransportersPage from './pages/admin/AdminTransportersPage.jsx';
import AdminProductsPage     from './pages/admin/AdminProductsPage.jsx';
import AdminOrdersPage       from './pages/admin/AdminOrdersPage.jsx';
import AdminShipmentsPage    from './pages/admin/AdminShipmentsPage.jsx';
import AdminDisputesPage     from './pages/admin/AdminDisputesPage.jsx';
import AdminFinancePage      from './pages/admin/AdminFinancePage.jsx';
import AdminAnalyticsPage    from './pages/admin/AdminAnalyticsPage.jsx';
import AdminBroadcastPage    from './pages/admin/AdminBroadcastPage.jsx';
import AdminSettingsPage     from './pages/admin/AdminSettingsPage.jsx';

// ── Shared pages (multi-role) ────────────────────────────────────
import DisputesPage          from './pages/shared/DisputesPage.jsx';
import WeatherPage           from './pages/WeatherPage.jsx';
import TaskPage              from './pages/TaskPage.jsx';
import FinancialPage         from './pages/FinancialPage.jsx';
import FinancingPage         from './pages/FinancingPage.jsx';
import CompliancePage        from './pages/CompliancePage.jsx';
import SettingsPage          from './pages/SettingsPage.jsx';
import HelpPage              from './pages/HelpPage.jsx';
import ReportsPage           from './pages/ReportsPage.jsx';
import AnalyticsPage         from './pages/AnalyticsPage.jsx';
import AlertsPage            from './pages/AlertsPage.jsx';
import AIAdvisorPage         from './pages/AIAdvisorPage.jsx';
import SensorHubPage         from './pages/SensorHubPage.jsx';
import ForecastingPage       from './pages/ForecastingPage.jsx';
import AuditPage             from './pages/AuditPage.jsx';
import MarketIntelligencePage from './pages/MarketIntelligencePage.jsx';
import SupplyChainPage       from './pages/SupplyChainPage.jsx';
import FarmIntelligencePage  from './pages/FarmIntelligencePage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* ── Public routes ──────────────────────────────── */}
              <Route path="/login"           element={<LoginPage />} />
              <Route path="/signup"          element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/unauthorized"    element={<UnauthorizedPage />} />

              {/* ── Onboarding (any authenticated, not yet verified) */}
              <Route path="/onboarding" element={<AnyRoleRoute><OnboardingPage /></AnyRoleRoute>} />

              {/* ── Main App Shell (Layout) ────────────────────── */}
              <Route path="/" element={<AnyRoleRoute><Layout /></AnyRoleRoute>}>

                {/* Root redirect — role-aware */}
                <Route index element={<RoleRedirect />} />

                {/* ── FARMER Dashboard & Pages ─────────────────── */}
                <Route path="dashboard"           element={<FarmerAdminRoute><Dashboard /></FarmerAdminRoute>} />
                <Route path="fields"              element={<FarmerAdminRoute><FieldPage /></FarmerAdminRoute>} />
                <Route path="field"               element={<FarmerAdminRoute><FieldPage /></FarmerAdminRoute>} />
                <Route path="harvest-plan"        element={<FarmerAdminRoute><HarvestPlanPage /></FarmerAdminRoute>} />
                <Route path="pest-disease"        element={<FarmerAdminRoute><PestDiseasePage /></FarmerAdminRoute>} />
                <Route path="water-usage"         element={<FarmerAdminRoute><WaterUsagePage /></FarmerAdminRoute>} />
                <Route path="soil-crop"           element={<FarmerAdminRoute><SoilCropPage /></FarmerAdminRoute>} />
                <Route path="equipment"           element={<FarmerAdminRoute><EquipmentPage /></FarmerAdminRoute>} />
                <Route path="livestock"           element={<FarmerAdminRoute><LivestockPage /></FarmerAdminRoute>} />
                <Route path="inventory"           element={<FarmerAdminRoute><InventoryPage /></FarmerAdminRoute>} />
                <Route path="lab-results"         element={<FarmerAdminRoute><LabResultsPage /></FarmerAdminRoute>} />
                <Route path="crop-calendar"       element={<FarmerAdminRoute><CropCalendarPage /></FarmerAdminRoute>} />
                <Route path="farm-map"            element={<FarmerAdminRoute><FarmMapPage /></FarmerAdminRoute>} />
                <Route path="drone-operations"    element={<FarmerAdminRoute><DroneOperationsPage /></FarmerAdminRoute>} />
                <Route path="precision-ag"        element={<FarmerAdminRoute><PrecisionAgPage /></FarmerAdminRoute>} />
                <Route path="satellite"           element={<FarmerAdminRoute><SatelliteMonitoringPage /></FarmerAdminRoute>} />
                <Route path="carbon-credits"      element={<FarmerAdminRoute><CarbonCreditPage /></FarmerAdminRoute>} />
                <Route path="traceability"        element={<FarmerAdminRoute><TraceabilityPage /></FarmerAdminRoute>} />
                <Route path="my-products"         element={<FarmerAdminRoute><MyProductsPage /></FarmerAdminRoute>} />
                <Route path="farmer/orders"       element={<FarmerAdminRoute><FarmerOrdersPage /></FarmerAdminRoute>} />
                <Route path="farmer/shipments"    element={<FarmerAdminRoute><FarmerShipmentsPage /></FarmerAdminRoute>} />
                <Route path="farmer/contracts"    element={<FarmerAdminRoute><FarmerContractsPage /></FarmerAdminRoute>} />

                {/* ── v17 Diamond — Farmer routes ──────────────── */}
                <Route path="farmer/quality-certs"  element={<FarmerAdminRoute><QualityCertPage /></FarmerAdminRoute>} />
                <Route path="farmer/bulk-pricing"   element={<FarmerAdminRoute><BulkPricingPage /></FarmerAdminRoute>} />
                <Route path="farmer/farm-analytics" element={<FarmerAdminRoute><FarmAnalyticsPage /></FarmerAdminRoute>} />
                <Route path="farmer/post-harvest"   element={<FarmerAdminRoute><PostHarvestPage /></FarmerAdminRoute>} />

                {/* ── BUYER Dashboard & Pages ──────────────────── */}
                <Route path="buyer/dashboard"     element={<BuyerAdminRoute><BuyerDashboard /></BuyerAdminRoute>} />
                <Route path="marketplace"         element={<AnyRoleRoute><MarketplacePage /></AnyRoleRoute>} />
                <Route path="buyer/orders"        element={<BuyerAdminRoute><BuyerOrdersPage /></BuyerAdminRoute>} />
                <Route path="buyer/shipments"     element={<BuyerAdminRoute><BuyerShipmentsPage /></BuyerAdminRoute>} />
                <Route path="buyer/payments"      element={<BuyerAdminRoute><BuyerPaymentsPage /></BuyerAdminRoute>} />
                <Route path="buyer/invoices"      element={<BuyerAdminRoute><BuyerInvoicesPage /></BuyerAdminRoute>} />
                <Route path="buyer/favourites"    element={<BuyerAdminRoute><BuyerFavouritesPage /></BuyerAdminRoute>} />
                <Route path="buyer/contracts"     element={<BuyerAdminRoute><BuyerContractsPage /></BuyerAdminRoute>} />

                {/* ── v17 Diamond — Buyer routes ────────────────── */}
                <Route path="buyer/suppliers"          element={<BuyerAdminRoute><SupplierDirectoryPage /></BuyerAdminRoute>} />
                <Route path="buyer/purchase-analytics" element={<BuyerAdminRoute><PurchaseAnalyticsPage /></BuyerAdminRoute>} />
                <Route path="buyer/price-alerts"       element={<BuyerAdminRoute><PriceAlertsPage /></BuyerAdminRoute>} />
                <Route path="buyer/order-templates"    element={<BuyerAdminRoute><OrderTemplatesPage /></BuyerAdminRoute>} />

                {/* ── TRANSPORTER Dashboard & Pages ────────────── */}
                <Route path="transporter/dashboard" element={<TransporterAdminRoute><TransporterDashboard /></TransporterAdminRoute>} />
                <Route path="transporter/available" element={<TransporterAdminRoute><AvailableJobsPage /></TransporterAdminRoute>} />
                <Route path="transporter/shipments" element={<TransporterAdminRoute><TransporterShipmentsPage /></TransporterAdminRoute>} />
                <Route path="transporter/vehicles"  element={<TransporterAdminRoute><TransporterVehiclesPage /></TransporterAdminRoute>} />
                <Route path="transporter/earnings"  element={<TransporterAdminRoute><TransporterEarningsPage /></TransporterAdminRoute>} />
                <Route path="transporter/routes"    element={<TransporterAdminRoute><TransporterRoutesPage /></TransporterAdminRoute>} />
                <Route path="transporter/payments"  element={<TransporterAdminRoute><TransporterPaymentsPage /></TransporterAdminRoute>} />

                {/* ── v17 Diamond — Transporter routes ──────────── */}
                <Route path="transporter/fleet"        element={<TransporterAdminRoute><FleetManagementPage /></TransporterAdminRoute>} />
                <Route path="transporter/drivers"      element={<TransporterAdminRoute><DriverManagementPage /></TransporterAdminRoute>} />
                <Route path="transporter/bid-strategy" element={<TransporterAdminRoute><BidStrategyPage /></TransporterAdminRoute>} />
                <Route path="transporter/expenses"     element={<TransporterAdminRoute><ExpenseTrackerPage /></TransporterAdminRoute>} />

                {/* ── ADMIN Dashboard & Pages ───────────────────── */}
                <Route path="admin/dashboard"    element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="admin/users"        element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
                <Route path="admin/farmers"      element={<AdminRoute><AdminFarmersPage /></AdminRoute>} />
                <Route path="admin/buyers"       element={<AdminRoute><AdminBuyersPage /></AdminRoute>} />
                <Route path="admin/transporters" element={<AdminRoute><AdminTransportersPage /></AdminRoute>} />
                <Route path="admin/products"     element={<AdminRoute><AdminProductsPage /></AdminRoute>} />
                <Route path="admin/orders"       element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
                <Route path="admin/shipments"    element={<AdminRoute><AdminShipmentsPage /></AdminRoute>} />
                <Route path="admin/disputes"     element={<AdminRoute><AdminDisputesPage /></AdminRoute>} />
                <Route path="admin/finance"      element={<AdminRoute><AdminFinancePage /></AdminRoute>} />
                <Route path="admin/analytics"    element={<AdminRoute><AdminAnalyticsPage /></AdminRoute>} />
                <Route path="admin/broadcast"    element={<AdminRoute><AdminBroadcastPage /></AdminRoute>} />
                <Route path="admin/settings"     element={<AdminRoute><AdminSettingsPage /></AdminRoute>} />
                <Route path="admin/audit"        element={<AdminRoute><AuditPage /></AdminRoute>} />
                <Route path="admin/reports"      element={<AdminRoute><ReportsPage /></AdminRoute>} />
                <Route path="user-management"    element={<AdminRoute><AdminUsersPage /></AdminRoute>} />

                {/* ── v17 Diamond — Admin routes ────────────────── */}
                <Route path="admin/payouts"            element={<AdminRoute><PayoutManagementPage /></AdminRoute>} />
                <Route path="admin/kyc"                element={<AdminRoute><KYCVerificationPage /></AdminRoute>} />
                <Route path="admin/platform-config"    element={<AdminRoute><PlatformConfigPage /></AdminRoute>} />
                <Route path="admin/notification-center" element={<AdminRoute><NotificationCenterPage /></AdminRoute>} />

                {/* ── v17 Diamond NEW — Farmer ───────────────────── */}
                <Route path="farmer/crop-insights"  element={<FarmerAdminRoute><CropInsightsPage /></FarmerAdminRoute>} />
                <Route path="farmer/market"         element={<FarmerAdminRoute><FarmerMarketPage /></FarmerAdminRoute>} />
                <Route path="farmer/reports"        element={<FarmerAdminRoute><FarmReportsPage /></FarmerAdminRoute>} />
                <Route path="farmer/agri-tools"     element={<FarmerAdminRoute><AgriToolsPage /></FarmerAdminRoute>} />

                {/* ── v17 Diamond NEW — Buyer ────────────────────── */}
                <Route path="buyer/demand-planner"    element={<BuyerAdminRoute><BuyerDemandPlannerPage /></BuyerAdminRoute>} />
                <Route path="buyer/contract-tracker"  element={<BuyerAdminRoute><BuyerContractTrackerPage /></BuyerAdminRoute>} />
                <Route path="buyer/spend-analysis"    element={<BuyerAdminRoute><BuyerSpendAnalysisPage /></BuyerAdminRoute>} />
                <Route path="buyer/quality-reviews"   element={<BuyerAdminRoute><BuyerQualityReviewPage /></BuyerAdminRoute>} />

                {/* ── v17 Diamond NEW — Transporter ─────────────── */}
                <Route path="transporter/route-optimizer" element={<TransporterAdminRoute><RouteOptimizerPage /></TransporterAdminRoute>} />
                <Route path="transporter/my-analytics"    element={<TransporterAdminRoute><TransporterAnalyticsPage /></TransporterAdminRoute>} />
                <Route path="transporter/insurance"       element={<TransporterAdminRoute><TransporterInsurancePage /></TransporterAdminRoute>} />

                {/* ── v17 Diamond NEW — Admin ────────────────────── */}
                <Route path="admin/revenue-analytics"  element={<AdminRoute><AdminRevenueAnalyticsPage /></AdminRoute>} />
                <Route path="admin/platform-health"    element={<AdminRoute><AdminPlatformHealthPage /></AdminRoute>} />
                <Route path="admin/user-roles"         element={<AdminRoute><AdminUserRolesPage /></AdminRoute>} />
                <Route path="admin/audit-logs"         element={<AdminRoute><AdminAuditLogsPage /></AdminRoute>} />

                {/* ── v19 Platinum NEW — Farmer ───────────────────── */}
                <Route path="farmer/earnings"       element={<FarmerAdminRoute><FarmerEarningsPage /></FarmerAdminRoute>} />

                {/* ── v19 Platinum NEW — Buyer ────────────────────── */}
                <Route path="buyer/contract-tracker" element={<BuyerAdminRoute><BuyerContractTrackerPage /></BuyerAdminRoute>} />
                <Route path="buyer/wishlist"         element={<BuyerAdminRoute><BuyerFavouritesPage /></BuyerAdminRoute>} />

                {/* ── v19 Platinum NEW — Transporter ─────────────── */}
                <Route path="transporter/analytics"  element={<TransporterAdminRoute><TransporterAnalyticsPage /></TransporterAdminRoute>} />

                {/* ── SHARED (multi-role) ───────────────────────── */}
                <Route path="orders"             element={<AnyRoleRoute><OrdersRedirect /></AnyRoleRoute>} />
                <Route path="shipments"          element={<AnyRoleRoute><ShipmentsRedirect /></AnyRoleRoute>} />
                <Route path="contracts"          element={<AnyRoleRoute><ContractsRedirect /></AnyRoleRoute>} />
                <Route path="disputes"           element={<AnyRoleRoute><DisputesPageWrapper /></AnyRoleRoute>} />
                <Route path="weather"            element={<AnyRoleRoute><WeatherPage /></AnyRoleRoute>} />
                <Route path="tasks"              element={<FarmerAdminRoute><TaskPage /></FarmerAdminRoute>} />
                <Route path="financial"          element={<FarmerAdminRoute><FinancialPage /></FarmerAdminRoute>} />
                <Route path="financing"          element={<FarmerAdminRoute><FinancingPage /></FarmerAdminRoute>} />
                <Route path="compliance"         element={<FarmerAdminRoute><CompliancePage /></FarmerAdminRoute>} />
                <Route path="reports"            element={<AnyRoleRoute><ReportsPage /></AnyRoleRoute>} />
                <Route path="analytics"          element={<AnyRoleRoute><AnalyticsPage /></AnyRoleRoute>} />
                <Route path="alerts"             element={<AnyRoleRoute><AlertsPage /></AnyRoleRoute>} />
                <Route path="ai-advisor"         element={<FarmerAdminRoute><AIAdvisorPage /></FarmerAdminRoute>} />
                <Route path="sensor-hub"         element={<FarmerAdminRoute><SensorHubPage /></FarmerAdminRoute>} />
                <Route path="forecasting"        element={<FarmerAdminRoute><ForecastingPage /></FarmerAdminRoute>} />
                <Route path="market-intelligence" element={<AnyRoleRoute><MarketIntelligencePage /></AnyRoleRoute>} />
                <Route path="supply-chain"       element={<FarmerAdminRoute><SupplyChainPage /></FarmerAdminRoute>} />
                <Route path="farm-intelligence"  element={<FarmerAdminRoute><FarmIntelligencePage /></FarmerAdminRoute>} />
                <Route path="audit"              element={<AdminRoute><AuditPage /></AdminRoute>} />
                <Route path="settings"           element={<AnyRoleRoute><SettingsPage /></AnyRoleRoute>} />
                <Route path="help"               element={<AnyRoleRoute><HelpPage /></AnyRoleRoute>} />

                {/* Catch-all */}
                <Route path="*" element={<RoleRedirect />} />
              </Route>
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

// Redirect to correct dashboard based on role
import { useAuth } from './context/AuthContext.jsx';
function RoleRedirect() {
  const { user } = useAuth();
  const map = { farmer:'dashboard', buyer:'buyer/dashboard', transporter:'transporter/dashboard', admin:'admin/dashboard' };
  return <Navigate to={`/${map[user?.role] || 'dashboard'}`} replace />;
}

// Shared-route smart redirects
function OrdersRedirect() {
  const { user } = useAuth();
  const map = { farmer:'farmer/orders', buyer:'buyer/orders', transporter:'transporter/shipments', admin:'admin/orders' };
  return <Navigate to={`/${map[user?.role] || 'buyer/orders'}`} replace />;
}
function ShipmentsRedirect() {
  const { user } = useAuth();
  const map = { farmer:'farmer/shipments', buyer:'buyer/shipments', transporter:'transporter/shipments', admin:'admin/shipments' };
  return <Navigate to={`/${map[user?.role] || 'buyer/shipments'}`} replace />;
}
function ContractsRedirect() {
  const { user } = useAuth();
  const map = { farmer:'farmer/contracts', buyer:'buyer/contracts', transporter:'transporter/shipments', admin:'admin/orders' };
  return <Navigate to={`/${map[user?.role] || 'buyer/contracts'}`} replace />;
}

// DisputesPage role wrapper (added v15)
function DisputesPageWrapper() {
  const { user } = useAuth();
  return <DisputesPage role={user?.role || 'buyer'} />;
}
