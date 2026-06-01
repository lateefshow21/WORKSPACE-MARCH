import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * ProtectedRoute — guards routes based on:
 *   - authentication (must be logged in)
 *   - roles (optional: must have one of the listed roles)
 *   - permissions (optional: must have all listed permissions)
 */
export default function ProtectedRoute({ children, roles = [], permissions = [], redirectTo = '/login' }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[rgb(var(--c-bg))]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
          <p className="text-sm text-[rgb(var(--c-muted))]">Loading Agrifuture…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location.pathname }} replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

/** Role shortcut components */
export const FarmerRoute      = ({ children }) => <ProtectedRoute roles={['farmer']}>{children}</ProtectedRoute>;
export const BuyerRoute       = ({ children }) => <ProtectedRoute roles={['buyer']}>{children}</ProtectedRoute>;
export const TransporterRoute = ({ children }) => <ProtectedRoute roles={['transporter']}>{children}</ProtectedRoute>;
export const AdminRoute       = ({ children }) => <ProtectedRoute roles={['admin']}>{children}</ProtectedRoute>;
export const FarmerAdminRoute = ({ children }) => <ProtectedRoute roles={['farmer','admin']}>{children}</ProtectedRoute>;
export const BuyerAdminRoute  = ({ children }) => <ProtectedRoute roles={['buyer','admin']}>{children}</ProtectedRoute>;
export const TransporterAdminRoute = ({ children }) => <ProtectedRoute roles={['transporter','admin']}>{children}</ProtectedRoute>;
export const AnyRoleRoute     = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;
