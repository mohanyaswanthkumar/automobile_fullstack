import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wrench, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { serviceAPI } from '../../api/services';
import { PageLoader, formatDate, Badge } from '../../components/common';

export default function TechnicianDashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [assigned, setAssigned] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([serviceAPI.getSummary(), serviceAPI.getAssigned(0, 5)])
      .then(([s, a]) => { setSummary(s.data); setAssigned(a.data.content || []); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader/>;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">TECHNICIAN DASHBOARD</div>
          <div className="page-subtitle">Your service request overview</div>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label:'Assigned To Me',  value: assigned.length,                      icon:<Wrench size={20} style={{color:'var(--accent)'}}/>,   cls:'accent' },
          { label:'In Progress',     value: summary?.inProgressRequests||0,        icon:<Clock size={20} style={{color:'var(--warning)'}}/>,   cls:'warning' },
          { label:'Completed',       value: summary?.completedRequests||0,         icon:<CheckCircle size={20} style={{color:'var(--success)'}}/>,cls:'success' },
          { label:'Unassigned',      value: summary?.unassignedRequests||0,        icon:<AlertTriangle size={20} style={{color:'var(--danger)'}}/>,cls:'danger' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.cls}`} style={{ cursor:'pointer' }} onClick={() => navigate('/technician/requests')}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">MY ASSIGNED REQUESTS</span>
          <button className="btn btn-sm btn-ghost" onClick={() => navigate('/technician/requests')}>View All</button>
        </div>
        <div style={{ padding:0 }}>
          {assigned.length === 0 ? (
            <div style={{ padding:32, textAlign:'center', color:'var(--text-muted)' }}>No assigned requests. Check unassigned queue.</div>
          ) : assigned.map(sr => (
            <div key={sr.id} style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
                  <span style={{ fontWeight:800, fontSize:12, color:'var(--accent)' }}>{sr.requestNumber}</span>
                  <Badge status={sr.status}/>
                  <Badge status={sr.priority}/>
                </div>
                <div style={{ fontWeight:700 }}>{sr.title}</div>
                <div className="td-muted">{sr.vehicleMake} {sr.vehicleModel} {sr.vehicleYear}</div>
                <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2 }}>{sr.customerName} · {formatDate(sr.createdAt)}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                {sr.estimatedCost && <div style={{ color:'var(--accent)', fontWeight:700, marginBottom:6 }}>Est. ₹{Number(sr.estimatedCost).toLocaleString('en-IN')}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
