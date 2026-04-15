import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Role-based dashboard routes
export const ROLE_DASHBOARDS = {
  farmer:      '/',
  buyer:       '/buyer/dashboard',
  transporter: '/transporter/dashboard',
  admin:       '/admin/dashboard',
};

// Role-based sidebar navigation
export const ROLE_NAV = {
  farmer: [
    { path: '/',                 label: 'Dashboard',         icon: '🏠', section: 'main' },
    { path: '/fields',           label: 'My Fields',         icon: '🌾', section: 'farm' },
    { path: '/soil-crop',        label: 'Soil & Crops',      icon: '🧪', section: 'farm' },
    { path: '/harvest-plan',     label: 'Harvest Planning',  icon: '🌿', section: 'farm' },
    { path: '/inventory',        label: 'Inventory',         icon: '📦', section: 'farm' },
    { path: '/pest-disease',     label: 'Pest & Disease',    icon: '🐛', section: 'farm' },
    { path: '/my-products',      label: 'My Products',       icon: '🛒', section: 'market' },
    { path: '/orders',           label: 'Orders',            icon: '📋', section: 'market' },
    { path: '/shipments',        label: 'Shipments',         icon: '🚛', section: 'market' },
    { path: '/contracts',        label: 'Contracts',         icon: '📄', section: 'market' },
    { path: '/financial',        label: 'Financial',         icon: '💰', section: 'finance' },
    { path: '/financing',        label: 'Financing',         icon: '🏦', section: 'finance' },
    { path: '/carbon-credits',   label: 'Carbon Credits',    icon: '🌍', section: 'extras' },
    { path: '/compliance',       label: 'Compliance',        icon: '✅', section: 'extras' },
    { path: '/weather',          label: 'Weather',           icon: '🌤️', section: 'tools' },
    { path: '/sensor-hub',       label: 'Sensor Hub',        icon: '📡', section: 'tools' },
    { path: '/ai-advisor',       label: 'AI Advisor',        icon: '🤖', section: 'tools' },
    { path: '/reports',          label: 'Reports',           icon: '📊', section: 'tools' },
    { path: '/disputes',         label: 'Disputes',          icon: '⚖️', section: 'support' },
    { path: '/settings',         label: 'Settings',          icon: '⚙️', section: 'system' },
  ],
  buyer: [
    { path: '/buyer/dashboard',  label: 'Dashboard',         icon: '🏠', section: 'main' },
    { path: '/marketplace',      label: 'Marketplace',       icon: '🛍️', section: 'market' },
    { path: '/orders',           label: 'My Orders',         icon: '📋', section: 'market' },
    { path: '/shipments',        label: 'My Shipments',      icon: '🚛', section: 'market' },
    { path: '/contracts',        label: 'Contracts',         icon: '📄', section: 'market' },
    { path: '/buyer/favourites', label: 'Favourite Farmers', icon: '❤️', section: 'market' },
    { path: '/buyer/payments',   label: 'Payments',          icon: '💳', section: 'finance' },
    { path: '/buyer/invoices',   label: 'Invoices',          icon: '🧾', section: 'finance' },
    { path: '/disputes',         label: 'Disputes',          icon: '⚖️', section: 'support' },
    { path: '/market-intelligence', label: 'Market Intel',  icon: '📈', section: 'tools' },
    { path: '/reports',          label: 'Reports',           icon: '📊', section: 'tools' },
    { path: '/settings',         label: 'Settings',          icon: '⚙️', section: 'system' },
  ],
  transporter: [
    { path: '/transporter/dashboard', label: 'Dashboard',       icon: '🏠', section: 'main' },
    { path: '/transporter/available', label: 'Available Jobs',  icon: '🔍', section: 'jobs' },
    { path: '/shipments',             label: 'My Shipments',    icon: '🚛', section: 'jobs' },
    { path: '/transporter/vehicles',  label: 'My Vehicles',     icon: '🚗', section: 'fleet' },
    { path: '/transporter/routes',    label: 'Route Planner',   icon: '🗺️', section: 'fleet' },
    { path: '/transporter/earnings',  label: 'Earnings',        icon: '💰', section: 'finance' },
    { path: '/transporter/payments',  label: 'Payments',        icon: '💳', section: 'finance' },
    { path: '/disputes',              label: 'Disputes',        icon: '⚖️', section: 'support' },
    { path: '/settings',              label: 'Settings',        icon: '⚙️', section: 'system' },
  ],
  admin: [
    { path: '/admin/dashboard',  label: 'Admin Dashboard',   icon: '🏠', section: 'main' },
    { path: '/admin/users',      label: 'User Management',   icon: '👥', section: 'admin' },
    { path: '/admin/farmers',    label: 'Farmers',           icon: '👨‍🌾', section: 'admin' },
    { path: '/admin/buyers',     label: 'Buyers',            icon: '🛍️', section: 'admin' },
    { path: '/admin/transporters',label: 'Transporters',     icon: '🚛', section: 'admin' },
    { path: '/admin/products',   label: 'Product Approvals', icon: '✅', section: 'admin' },
    { path: '/admin/orders',     label: 'All Orders',        icon: '📋', section: 'admin' },
    { path: '/admin/shipments',  label: 'All Shipments',     icon: '📦', section: 'admin' },
    { path: '/admin/disputes',   label: 'Disputes',          icon: '⚖️', section: 'admin' },
    { path: '/admin/finance',    label: 'Financials',        icon: '💰', section: 'finance' },
    { path: '/admin/analytics',  label: 'Analytics',         icon: '📊', section: 'analytics' },
    { path: '/admin/reports',    label: 'Reports',           icon: '📄', section: 'analytics' },
    { path: '/admin/broadcast',  label: 'Broadcast',         icon: '📢', section: 'system' },
    { path: '/admin/audit',      label: 'Audit Log',         icon: '🔍', section: 'system' },
    { path: '/admin/settings',   label: 'System Settings',   icon: '⚙️', section: 'system' },
    // Admin can also access farmer tools
    { path: '/',                 label: 'Farm Dashboard',    icon: '🌾', section: 'farm_tools' },
  ],
};

export function AuthProvider({ children }) {
  const [user,        setUser]    = useState(null);
  const [loading,     setLoading] = useState(true);
  const [authError,   setAuthError] = useState(null);

  // ── Fetch current user ────────────────────────────────────────
  const fetchMe = useCallback(async () => {
    try {
      const res  = await fetch(`${API}/auth/me`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setUser(data.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  // ── Login ──────────────────────────────────────────────────────
  const login = async (email, password, role) => {
    setAuthError(null);
    const res  = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, role }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Login failed');
    setUser(data.data.user);
    return data.data.user;
  };

  // ── Register ───────────────────────────────────────────────────
  const register = async (payload) => {
    setAuthError(null);
    const res  = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Registration failed');
    setUser(data.data.user);
    return data.data.user;
  };

  // ── Logout ─────────────────────────────────────────────────────
  const logout = async () => {
    try {
      await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' });
    } finally {
      setUser(null);
    }
  };

  // ── Update profile ────────────────────────────────────────────
  const updateProfile = async (updates) => {
    const res  = await fetch(`${API}/auth/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (data.success) setUser(data.data.user);
    return data;
  };

  // ── Complete onboarding ────────────────────────────────────────
  const completeOnboarding = async (profileData) => {
    const res  = await fetch(`${API}/auth/me/onboarding`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(profileData),
    });
    const data = await res.json();
    if (data.success) setUser(data.data.user);
    return data;
  };

  // ── Permission check ──────────────────────────────────────────
  const hasPermission = (permission) => {
    if (!user) return false;
    // Permissions can be in user.permissions map or role defaults
    return true; // The server enforces this — frontend just hints
  };

  const isRole = (...roles) => roles.includes(user?.role);
  const isAdmin = () => user?.role === 'admin';
  const isFarmer = () => user?.role === 'farmer';
  const isBuyer = () => user?.role === 'buyer';
  const isTransporter = () => user?.role === 'transporter';

  const getNavItems = () => ROLE_NAV[user?.role] || [];
  const getDashboardPath = () => ROLE_DASHBOARDS[user?.role] || '/';

  const profile = user?.role === 'farmer'      ? user?.farmerProfile
               :  user?.role === 'buyer'       ? user?.buyerProfile
               :  user?.role === 'transporter' ? user?.transporterProfile
               :  null;

  const value = {
    user, loading, authError,
    login, register, logout, updateProfile, completeOnboarding,
    hasPermission, isRole, isAdmin, isFarmer, isBuyer, isTransporter,
    getNavItems, getDashboardPath, profile,
    refetchUser: fetchMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
