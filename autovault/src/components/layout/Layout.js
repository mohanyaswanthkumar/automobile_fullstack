import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Car, Users, ShoppingCart, Heart,
  ClipboardList, Wrench, Settings, LogOut, Menu, X,
  Package, BarChart2, UserCog
} from 'lucide-react';
import toast from 'react-hot-toast';

const MENUS = {
  ADMIN: [
    { label: 'Dashboard',        path: '/admin',                 icon: LayoutDashboard },
    { label: 'Vehicles',         path: '/admin/vehicles',        icon: Car },
    { label: 'Users',            path: '/admin/users',           icon: Users },
    { label: 'Orders',           path: '/admin/orders',          icon: Package },
    { label: 'Service Requests', path: '/admin/service-requests',icon: Wrench },
    { label: 'Profile',          path: '/admin/profile',         icon: Settings },
  ],
  CUSTOMER: [
    { label: 'Dashboard',        path: '/customer',              icon: LayoutDashboard },
    { label: 'Browse Vehicles',  path: '/customer/vehicles',     icon: Car },
    { label: 'My Cart',          path: '/customer/cart',         icon: ShoppingCart },
    { label: 'Wishlist',         path: '/customer/wishlist',     icon: Heart },
    { label: 'My Orders',        path: '/customer/orders',       icon: Package },
    { label: 'Service Requests', path: '/customer/service-requests', icon: Wrench },
    { label: 'Profile',          path: '/customer/profile',      icon: Settings },
  ],
  SALES: [
    { label: 'Dashboard',  path: '/sales',         icon: BarChart2 },
    { label: 'Orders',     path: '/sales/orders',  icon: Package },
    { label: 'Profile',    path: '/sales/profile', icon: Settings },
  ],
  TECHNICIAN: [
    { label: 'Dashboard',         path: '/technician',           icon: LayoutDashboard },
    { label: 'Service Requests',  path: '/technician/requests',  icon: Wrench },
    { label: 'Profile',           path: '/technician/profile',   icon: Settings },
  ],
};

function initials(user) {
  return `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const menu = MENUS[user?.role] || [];

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      {/* Mobile overlay */}
      {open && <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:199 }} onClick={() => setOpen(false)} />}

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-text">
            <Car size={22} />
            AUTOVAULT
          </div>
          <div className="sidebar-logo-sub">Automobile Management</div>
        </div>

        <nav className="sidebar-nav">
          {menu.map(item => {
            const Icon = item.icon;
            const active = location.pathname === item.path || (item.path !== '/admin' && item.path !== '/customer' && item.path !== '/sales' && item.path !== '/technician' && location.pathname.startsWith(item.path));
            return (
              <div
                key={item.path}
                className={`nav-item${active ? ' active' : ''}`}
                onClick={() => { navigate(item.path); setOpen(false); }}
              >
                <Icon size={16} />
                {item.label}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials(user)}</div>
            <div>
              <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm btn-block" onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <button className="btn-icon" style={{ display:'none' }} onClick={() => setOpen(true)}>
            <Menu size={18} />
          </button>
          <style>{`@media(max-width:960px){.topbar .btn-icon{display:flex!important}}`}</style>
          <span className="topbar-title">AUTOVAULT</span>
          <span className="text-secondary" style={{ fontSize:13 }}>
            Welcome, {user?.firstName}
          </span>
        </div>
        <div className="page-body fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
