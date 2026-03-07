import { useEffect, useState } from 'react';
import { Package, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import { orderAPI } from '../../api/services';
import { PageLoader, formatPrice, formatDate, Badge } from '../../components/common';

export default function SalesDashboard() {
  const [summary, setSummary]   = useState(null);
  const [recent, setRecent]     = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([orderAPI.getSummary(), orderAPI.getAll(0, 8)])
      .then(([s, r]) => { setSummary(s.data); setRecent(r.data.content || []); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader/>;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">SALES DASHBOARD</div>
          <div className="page-subtitle">Order management overview</div>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label:'Total Orders',  value: summary?.totalOrders||0,    icon:<Package size={20} style={{color:'var(--accent)'}}/>,   cls:'accent' },
          { label:'Pending',       value: summary?.pendingOrders||0,  icon:<Clock size={20} style={{color:'var(--warning)'}}/>,    cls:'warning' },
          { label:'Delivered',     value: summary?.deliveredOrders||0,icon:<CheckCircle size={20} style={{color:'var(--success)'}}/>,cls:'success' },
          { label:'Cancelled',     value: summary?.cancelledOrders||0,icon:<XCircle size={20} style={{color:'var(--danger)'}}/>,   cls:'danger' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.cls}`}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">REVENUE SUMMARY</span>
          <TrendingUp size={16} style={{ color:'var(--accent)' }}/>
        </div>
        <div className="card-body" style={{ display:'flex', alignItems:'center', gap:32 }}>
          <div>
            <div className="stat-label">Total Revenue</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:40, color:'var(--accent)' }}>{formatPrice(summary?.totalRevenue)}</div>
          </div>
          <div style={{ flex:1 }}>
            {['pendingOrders','confirmedOrders','deliveredOrders','cancelledOrders'].map(key => {
              const label = key.replace('Orders','').replace(/([A-Z])/g,' $1').trim();
              const val = summary?.[key] || 0;
              const total = summary?.totalOrders || 1;
              const pct = Math.round((val/total)*100);
              return (
                <div key={key} style={{ marginBottom:10 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:3 }}>
                    <span style={{ textTransform:'capitalize', color:'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontWeight:700 }}>{val} ({pct}%)</span>
                  </div>
                  <div style={{ height:6, background:'var(--bg-elevated)', borderRadius:3, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${pct}%`, background:'var(--accent)', borderRadius:3, transition:'width 0.5s' }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop:16 }}>
        <div className="card-header"><span className="card-title">RECENT ORDERS</span></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Order #</th><th>Customer</th><th>Vehicle</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {recent.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>{o.orderNumber}</td>
                  <td>{o.customerName}</td>
                  <td>{o.vehicleYear} {o.vehicleMake} {o.vehicleModel}</td>
                  <td style={{ fontWeight:700 }}>{formatPrice(o.orderAmount)}</td>
                  <td><Badge status={o.status}/></td>
                  <td className="td-muted">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
