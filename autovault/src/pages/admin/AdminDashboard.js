import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Users, Package, Wrench, TrendingUp, RefreshCw, ArrowRight } from 'lucide-react';
import { vehicleAPI, authAPI, orderAPI, serviceAPI } from '../../api/services';
import { formatPrice, formatDate, Badge } from '../../components/common';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [vehicleCount, setVehicleCount] = useState(0);
  const [userCount,    setUserCount]    = useState(0);
  const [orderCount,   setOrderCount]   = useState(0);
  const [srCount,      setSrCount]      = useState(0);
  const [orderStats,   setOrderStats]   = useState(null);
  const [srStats,      setSrStats]      = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshKey,   setRefreshKey]   = useState(0);

  useEffect(() => {
    setLoading(true);

    vehicleAPI.getAll(0, 1)
      .then(r => setVehicleCount(r.data.totalElements ?? 0))
      .catch(() => {});

    authAPI.getAllUsers()
      .then(r => setUserCount(Array.isArray(r.data) ? r.data.length : 0))
      .catch(() => {});

    orderAPI.getSummary()
      .then(r => {
        setOrderCount(r.data.totalOrders ?? 0);
        setOrderStats(r.data);
      })
      .catch(() => {});

    serviceAPI.getSummary()
      .then(r => {
        setSrCount(r.data.totalRequests ?? 0);
        setSrStats(r.data);
      })
      .catch(() => {});

    orderAPI.getAll(0, 6)
      .then(r => setRecentOrders(r.data.content ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));

  }, [refreshKey]);

  const refresh = () => setRefreshKey(k => k + 1);

  const StatCard = ({ label, value, icon, color, path }) => (
    <div
      onClick={() => navigate(path)}
      style={{
        background:'var(--bg-card)', border:'1px solid var(--border)',
        borderRadius:'var(--radius-lg)', padding:'18px 20px',
        cursor:'pointer', transition:'all 0.2s', position:'relative', overflow:'hidden',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:color, borderRadius:'3px 3px 0 0' }}/>
      <div style={{ color, marginBottom:10 }}>{icon}</div>
      <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:4 }}>{label}</div>
      <div style={{ fontFamily:'var(--font-display)', fontSize:42, lineHeight:1, color:'var(--text-primary)' }}>
        {loading ? '—' : value}
      </div>
      <div style={{ position:'absolute', right:16, bottom:16, color:'var(--border-light)' }}><ArrowRight size={14}/></div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">ADMIN DASHBOARD</div>
          <div className="page-subtitle">Full system overview</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={refresh}>
          <RefreshCw size={14}/> Refresh
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <StatCard label="Total Vehicles"   value={vehicleCount} icon={<Car size={20}/>}     color="var(--accent)"  path="/admin/vehicles"/>
        <StatCard label="Total Users"      value={userCount}    icon={<Users size={20}/>}   color="var(--info)"    path="/admin/users"/>
        <StatCard label="Total Orders"     value={orderCount}   icon={<Package size={20}/>} color="var(--success)" path="/admin/orders"/>
        <StatCard label="Service Requests" value={srCount}      icon={<Wrench size={20}/>}  color="var(--purple)"  path="/admin/service-requests"/>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
        {/* Order breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">ORDER BREAKDOWN</span>
            <TrendingUp size={15} style={{ color:'var(--accent)' }}/>
          </div>
          <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {[
              ['Pending',   orderStats?.pendingOrders,   'warning'],
              ['Confirmed', orderStats?.confirmedOrders, 'info'],
              ['Processing',orderStats?.processingOrders,'info'],
              ['Delivered', orderStats?.deliveredOrders, 'success'],
              ['Cancelled', orderStats?.cancelledOrders, 'danger'],
            ].map(([label, val, cls]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:13.5, color:'var(--text-secondary)' }}>{label}</span>
                <span className={`badge badge-${cls}`}>{val ?? 0}</span>
              </div>
            ))}
            <div className="divider"/>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:13, color:'var(--text-muted)', fontWeight:600 }}>Total Revenue</span>
              <span style={{ fontFamily:'var(--font-display)', fontSize:22, color:'var(--accent)' }}>
                {formatPrice(orderStats?.totalRevenue)}
              </span>
            </div>
          </div>
        </div>

        {/* SR breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">SERVICE REQUEST BREAKDOWN</span>
            <Wrench size={15} style={{ color:'var(--purple)' }}/>
          </div>
          <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {[
              ['Submitted',   srStats?.submittedRequests,  'warning'],
              
              ['In Progress', srStats?.inProgressRequests, 'info'],
              ['Completed',   srStats?.completedRequests,  'success'],
              ['Unassigned',  srStats?.unassignedRequests, 'danger'],
            ].map(([label, val, cls]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:13.5, color:'var(--text-secondary)' }}>{label}</span>
                <span className={`badge badge-${cls}`}>{val ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">RECENT ORDERS</span>
          <button className="btn btn-sm btn-ghost" onClick={() => navigate('/admin/orders')}>View All</button>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Order #</th><th>Customer</th><th>Vehicle</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {recentOrders.length === 0
                ? <tr><td colSpan={6} style={{ textAlign:'center', padding:36, color:'var(--text-muted)' }}>No orders yet</td></tr>
                : recentOrders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>{o.orderNumber}</td>
                    <td style={{ fontWeight:500 }}>{o.customerName}</td>
                    <td>{o.vehicleYear} {o.vehicleMake} {o.vehicleModel}</td>
                    <td style={{ fontWeight:700 }}>{formatPrice(o.orderAmount)}</td>
                    <td><Badge status={o.status}/></td>
                    <td className="td-muted">{formatDate(o.createdAt)}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}