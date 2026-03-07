import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import LoginPage          from './pages/auth/LoginPage';
import RegisterPage       from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import Layout             from './components/layout/Layout';

// Common
import ProfilePage from './pages/common/ProfilePage';

// Admin
import AdminDashboard       from './pages/admin/AdminDashboard';
import AdminVehicles        from './pages/admin/AdminVehicles';
import AdminVehicleForm     from './pages/admin/AdminVehicleForm';
import AdminUsers           from './pages/admin/AdminUsers';
import AdminOrders          from './pages/admin/AdminOrders';
import AdminServiceRequests from './pages/admin/AdminServiceRequests';

// Customer
import CustomerDashboard        from './pages/customer/CustomerDashboard';
import CustomerVehicles         from './pages/customer/CustomerVehicles';
import CustomerCart             from './pages/customer/CustomerCart';
import CustomerWishlist         from './pages/customer/CustomerWishlist';
import CustomerOrders           from './pages/customer/CustomerOrders';
import CustomerServiceRequests  from './pages/customer/CustomerServiceRequests';

// Sales
import SalesDashboard from './pages/sales/SalesDashboard';
import SalesOrders    from './pages/sales/SalesOrders';

// Technician
import TechnicianDashboard from './pages/technician/TechnicianDashboard';
import TechnicianRequests  from './pages/technician/TechnicianRequests';

const ROLE_HOME = { ADMIN: '/admin', CUSTOMER: '/customer', SALES: '/sales', TECHNICIAN: '/technician' };

/** Redirect already-logged-in users away from login/register/forgot-password */
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  return children;
}

/** Require authentication; optionally restrict to specific roles */
function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

/** Redirect to role-specific home after login */
function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#181b23', color: '#eef0f7', border: '1px solid #242836' },
            duration: 3500,
          }}
        />
        <Routes>
          {/* ── Auth pages — redirect to dashboard if already logged in ── */}
          <Route path="/login"           element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/register"        element={<GuestOnly><RegisterPage /></GuestOnly>} />
          <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />

          {/* ── Root redirect ── */}
          <Route path="/" element={<RequireAuth><RoleRedirect /></RequireAuth>} />

          {/* ── ADMIN ── */}
          <Route path="/admin" element={<RequireAuth roles={['ADMIN']}><Layout /></RequireAuth>}>
            <Route index                  element={<AdminDashboard />} />
            <Route path="vehicles"        element={<AdminVehicles />} />
            <Route path="vehicles/add"    element={<AdminVehicleForm />} />
            <Route path="vehicles/edit/:id" element={<AdminVehicleForm />} />
            <Route path="users"           element={<AdminUsers />} />
            <Route path="orders"          element={<AdminOrders />} />
            <Route path="service-requests" element={<AdminServiceRequests />} />
            <Route path="profile"         element={<ProfilePage />} />
          </Route>

          {/* ── CUSTOMER ── */}
          <Route path="/customer" element={<RequireAuth roles={['CUSTOMER']}><Layout /></RequireAuth>}>
            <Route index                   element={<CustomerDashboard />} />
            <Route path="vehicles"         element={<CustomerVehicles />} />
            <Route path="cart"             element={<CustomerCart />} />
            <Route path="wishlist"         element={<CustomerWishlist />} />
            <Route path="orders"           element={<CustomerOrders />} />
            <Route path="service-requests" element={<CustomerServiceRequests />} />
            <Route path="profile"          element={<ProfilePage />} />
          </Route>

          {/* ── SALES ── */}
          <Route path="/sales" element={<RequireAuth roles={['SALES']}><Layout /></RequireAuth>}>
            <Route index          element={<SalesDashboard />} />
            <Route path="orders"  element={<SalesOrders />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* ── TECHNICIAN ── */}
          <Route path="/technician" element={<RequireAuth roles={['TECHNICIAN']}><Layout /></RequireAuth>}>
            <Route index            element={<TechnicianDashboard />} />
            <Route path="requests"  element={<TechnicianRequests />} />
            <Route path="profile"   element={<ProfilePage />} />
          </Route>

          {/* ── Catch-all ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}