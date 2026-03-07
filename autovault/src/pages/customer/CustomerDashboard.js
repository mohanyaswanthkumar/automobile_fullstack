import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Package, Wrench, RefreshCw, ArrowRight } from 'lucide-react';
import { cartAPI, orderAPI, serviceAPI } from '../../api/services';
import { formatPrice, formatDate, Badge } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cartCount,    setCartCount]    = useState(0);
  const [wishCount,    setWishCount]    = useState(0);
  const [cartTotal,    setCartTotal]    = useState(0);
  const [orderCount,   setOrderCount]   = useState(0);
  const [srCount,      setSrCount]      = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentSR,     setRecentSR]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshKey,   setRefreshKey]   = useState(0);

  useEffect(() => {
    setLoading(true);

    // Call each API independently so one failure doesn't block others
    cartAPI.getSummary()
      .then(r => {
        const d = r.data;
        setCartCount(d.cartCount ?? 0);
        setWishCount(d.wishlistCount ?? 0);
        setCartTotal(d.cartTotal ?? 0);
      })
      .catch(() => {});

    orderAPI.getMyOrders(0, 5)
      .then(r => {
        setOrderCount(r.data.totalElements ?? 0);
        setRecentOrders(r.data.content ?? []);
      })
      .catch(() => {});

    serviceAPI.getMyRequests(0, 5)
      .then(r => {
        setSrCount(r.data.totalElements ?? 0);
        setRecentSR(r.data.content ?? []);
      })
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
      <div style={{ position:'absolute', right:16, bottom:16, color:'var(--border-light)' }}>
        <ArrowRight size={14}/>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">DASHBOARD</div>
          <div className="page-subtitle">Welcome back, <strong>{user?.firstName}</strong>!</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={refresh}>
          <RefreshCw size={14}/> Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <StatCard label="Cart Items"       value={cartCount}  icon={<ShoppingCart size={20}/>} color="var(--accent)"  path="/customer/cart"/>
        <StatCard label="Wishlist"         value={wishCount}  icon={<Heart size={20}/>}        color="var(--danger)"  path="/customer/wishlist"/>
        <StatCard label="My Orders"        value={orderCount} icon={<Package size={20}/>}      color="var(--success)" path="/customer/orders"/>
        <StatCard label="Service Requests" value={srCount}    icon={<Wrench size={20}/>}       color="var(--info)"    path="/customer/service-requests"/>
      </div>

      {/* Cart total banner */}
      {cartTotal > 0 && (
        <div style={{ background:'var(--accent-dim)', border:'1px solid var(--accent)', borderRadius:'var(--radius-lg)', padding:'14px 20px', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontWeight:700, color:'var(--accent)' }}>You have {cartCount} vehicle(s) in your cart</div>
            <div style={{ fontSize:13, color:'var(--text-secondary)', marginTop:2 }}>Ready to purchase?</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <div style={{ fontFamily:'var(--font-display)', fontSize:26, color:'var(--accent)' }}>{formatPrice(cartTotal)}</div>
            <button className="btn btn-primary" onClick={() => navigate('/customer/cart')}>View Cart</button>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* Recent Orders */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">RECENT ORDERS</span>
            <button className="btn btn-sm btn-ghost" onClick={() => navigate('/customer/orders')}>View All</button>
          </div>
          <div>
            {recentOrders.length === 0
              ? <div style={{ padding:'32px 20px', textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>
                  No orders yet. <span style={{ color:'var(--accent)', cursor:'pointer' }} onClick={() => navigate('/customer/vehicles')}>Browse vehicles →</span>
                </div>
              : recentOrders.map(o => (
                <div key={o.id} style={{ padding:'11px 20px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:11.5, color:'var(--accent)', marginBottom:2 }}>{o.orderNumber}</div>
                    <div style={{ fontWeight:600, fontSize:14 }}>{o.vehicleMake} {o.vehicleModel}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>{formatDate(o.createdAt)}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:5 }}>{formatPrice(o.orderAmount)}</div>
                    <Badge status={o.status}/>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Recent Service Requests */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">SERVICE REQUESTS</span>
            <button className="btn btn-sm btn-ghost" onClick={() => navigate('/customer/service-requests')}>View All</button>
          </div>
          <div>
            {recentSR.length === 0
              ? <div style={{ padding:'32px 20px', textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>
                  No requests yet.
                </div>
              : recentSR.map(sr => (
                <div key={sr.id} style={{ padding:'11px 20px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:11.5, color:'var(--accent)', marginBottom:2 }}>{sr.requestNumber}</div>
                    <div style={{ fontWeight:600, fontSize:14, maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{sr.title}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>{formatDate(sr.createdAt)}</div>
                  </div>
                  <div style={{ textAlign:'right', display:'flex', flexDirection:'column', gap:5, alignItems:'flex-end' }}>
                    <Badge status={sr.priority}/>
                    <Badge status={sr.status}/>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}