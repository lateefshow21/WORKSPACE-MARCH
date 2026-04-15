import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }      from './context/AuthContext';
import { ThemeProvider }     from './context/ThemeContext';
import { ToastProvider }     from './context/ToastContext';
import ProtectedRoute        from './components/ProtectedRoute';
import Layout                from './components/Layout';

import LoginPage             from './pages/LoginPage';
import SignupPage            from './pages/SignupPage';
import Dashboard             from './pages/Dashboard';
import FieldPage             from './pages/FieldPage';
import HarvestPlanPage       from './pages/HarvestPlanPage';
import PestDiseasePage       from './pages/PestDiseasePage';
import WaterUsagePage        from './pages/WaterUsagePage';
import SoilCropPage          from './pages/SoilCropPage';
import EquipmentPage         from './pages/EquipmentPage';
import WeatherPage           from './pages/WeatherPage';
import TaskPage              from './pages/TaskPage';
import FinancialPage         from './pages/FinancialPage';
import AuditPage             from './pages/AuditPage';
import UserManagementPage    from './pages/UserManagementPage';
import SettingsPage          from './pages/SettingsPage';
import HelpPage              from './pages/HelpPage';
import InventoryPage         from './pages/InventoryPage';
import MarketplacePage       from './pages/MarketplacePage';
import AnalyticsPage         from './pages/AnalyticsPage';
import ReportsPage           from './pages/ReportsPage';
import CropCalendarPage      from './pages/CropCalendarPage';
import LivestockPage         from './pages/LivestockPage';
import SupplyChainPage       from './pages/SupplyChainPage';
import CompliancePage        from './pages/CompliancePage';
import AIAdvisorPage         from './pages/AIAdvisorPage';
import DroneOperationsPage   from './pages/DroneOperationsPage';
import AlertsPage            from './pages/AlertsPage';
import MarketIntelligencePage from './pages/MarketIntelligencePage';
import CarbonCreditPage      from './pages/CarbonCreditPage';
import TraceabilityPage      from './pages/TraceabilityPage';
import FinancingPage         from './pages/FinancingPage';
import SensorHubPage         from './pages/SensorHubPage';
import FarmMapPage           from './pages/FarmMapPage';
import ForecastingPage       from './pages/ForecastingPage';
import LabResultsPage        from './pages/LabResultsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login"  element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard"       element={<Dashboard />} />
                <Route path="field"           element={<FieldPage />} />
                <Route path="harvest-plan"    element={<HarvestPlanPage />} />
                <Route path="pest-disease"    element={<PestDiseasePage />} />
                <Route path="water-usage"     element={<WaterUsagePage />} />
                <Route path="soil-crop"       element={<SoilCropPage />} />
                <Route path="equipment"       element={<EquipmentPage />} />
                <Route path="weather"         element={<WeatherPage />} />
                <Route path="tasks"           element={<TaskPage />} />
                <Route path="financial"       element={<FinancialPage />} />
                <Route path="inventory"       element={<InventoryPage />} />
                <Route path="marketplace"     element={<MarketplacePage />} />
                <Route path="analytics"       element={<AnalyticsPage />} />
                <Route path="audit"           element={<AuditPage />} />
                <Route path="user-management" element={<UserManagementPage />} />
                <Route path="settings"        element={<SettingsPage />} />
                <Route path="help"            element={<HelpPage />} />
                <Route path="reports"         element={<ReportsPage />} />
                <Route path="crop-calendar"   element={<CropCalendarPage />} />
                <Route path="livestock"       element={<LivestockPage />} />
                <Route path="supply-chain"    element={<SupplyChainPage />} />
                <Route path="compliance"      element={<CompliancePage />} />
                {/* ── v8 Intelligence Routes ─────────────────────── */}
                <Route path="ai-advisor"      element={<AIAdvisorPage />} />
                <Route path="sensor-hub"      element={<SensorHubPage />} />
                <Route path="farm-map"        element={<FarmMapPage />} />
                <Route path="forecasting"     element={<ForecastingPage />} />
                <Route path="lab-results"     element={<LabResultsPage />} />
                {/* v11 Meridian Pro Routes */}
                <Route path="drone-operations"    element={<DroneOperationsPage />} />
                <Route path="market-intelligence" element={<MarketIntelligencePage />} />
                <Route path="carbon-credits"      element={<CarbonCreditPage />} />
                <Route path="traceability"        element={<TraceabilityPage />} />
                <Route path="financing"           element={<FinancingPage />} />
                <Route path="alerts"              element={<AlertsPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
