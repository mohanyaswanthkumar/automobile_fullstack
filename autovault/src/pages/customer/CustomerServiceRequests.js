import { useEffect, useState } from 'react';
import { Wrench, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { serviceAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, formatDate, formatDateTime, errMsg } from '../../components/common';

const blank = { title:'', description:'', vehicleMake:'', vehicleModel:'', vehicleYear:'', vehicleVin:'', vehicleRegistrationNumber:'', partsRequired:'', priority:'MEDIUM' };

export default function CustomerServiceRequests() {
  const [data, setData]     = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(blank);
  const [submitting, setSubmitting] = useState(false);
  const [detail, setDetail] = useState(null);

  const load = async (p=0) => {
    setLoading(true);
    try { const r = await serviceAPI.getMyRequests(p); setData(r.data); }
    catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form, vehicleYear: form.vehicleYear ? Number(form.vehicleYear) : undefined };
      await serviceAPI.submit(payload);
      toast.success('Service request submitted!');
      setShowForm(false); setForm(blank); load(0); setPage(0);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setSubmitting(false); }
  };

  const cancel = async id => {
    if (!window.confirm('Cancel this service request?')) return;
    try { await serviceAPI.cancelMyRequest(id); toast.success('Request cancelled'); load(page); setDetail(null); }
    catch(err) { toast.error(errMsg(err)); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">SERVICE REQUESTS</div>
          <div className="page-subtitle">{data.totalElements} total requests</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15}/> New Request</button>
      </div>

      {loading ? <PageLoader/> : data.content?.length === 0 ? (
        <div className="card" style={{ padding:60, textAlign:'center' }}>
          <Wrench size={48} style={{ color:'var(--border-light)', margin:'0 auto 16px' }}/>
          <div style={{ fontWeight:700, fontSize:18, color:'var(--text-secondary)', marginBottom:8 }}>No service requests</div>
          <div style={{ color:'var(--text-muted)', marginBottom:20 }}>Submit a request for vehicle maintenance or repair</div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15}/> Submit Request</button>
        </div>
      ) : (
        <>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {data.content.map(sr => (
              <div key={sr.id} className="card" style={{ padding:16 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12 }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:6, flexWrap:'wrap' }}>
                      <span style={{ fontWeight:800, fontSize:12, color:'var(--accent)' }}>{sr.requestNumber}</span>
                      <Badge status={sr.status}/>
                      <Badge status={sr.priority}/>
                    </div>
                    <div style={{ fontWeight:700, fontSize:15 }}>{sr.title}</div>
                    <div style={{ color:'var(--text-secondary)', fontSize:13, marginTop:3 }}>{sr.vehicleMake} {sr.vehicleModel} {sr.vehicleYear}</div>
                    {sr.assignedTechnicianName && (
                      <div style={{ fontSize:12.5, color:'var(--info)', marginTop:4 }}>
                        Technician: {sr.assignedTechnicianName}
                      </div>
                    )}
                    <div style={{ color:'var(--text-muted)', fontSize:12, marginTop:4 }}>{formatDate(sr.createdAt)}</div>
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:8, flexShrink:0 }}>
                    {sr.estimatedCost && <div style={{ color:'var(--accent)', fontWeight:700 }}>Est. {formatPrice(sr.estimatedCost)}</div>}
                    <div style={{ display:'flex', gap:8 }}>
                      <button className="btn btn-sm btn-ghost" onClick={() => setDetail(sr)}>Details</button>
                      {['SUBMITTED','ACKNOWLEDGED'].includes(sr.status) && (
                        <button className="btn btn-sm btn-danger" onClick={() => cancel(sr.id)}><X size={12}/> Cancel</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage}/>
        </>
      )}

      {/* New Request Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="New Service Request" size="lg"
        footer={<><button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button><button className="btn btn-primary" form="sr-form" type="submit" disabled={submitting}>{submitting?'Submitting…':'Submit Request'}</button></>}>
        <form id="sr-form" onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="e.g. Engine oil change" value={form.title} onChange={e=>set('title',e.target.value)} required maxLength={200} />
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-textarea" rows={4} placeholder="Describe the issue in detail…" value={form.description} onChange={e=>set('description',e.target.value)} required maxLength={2000} />
          </div>
          <div className="form-label" style={{ marginBottom:-8 }}>Vehicle Details</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
            <div className="form-group">
              <label className="form-label">Make</label>
              <input className="form-input" placeholder="Toyota" value={form.vehicleMake} onChange={e=>set('vehicleMake',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Model</label>
              <input className="form-input" placeholder="Camry" value={form.vehicleModel} onChange={e=>set('vehicleModel',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Year</label>
              <input className="form-input" type="number" placeholder="2024" value={form.vehicleYear} onChange={e=>set('vehicleYear',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">VIN</label>
              <input className="form-input" placeholder="VIN number" value={form.vehicleVin} onChange={e=>set('vehicleVin',e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn:'span 2' }}>
              <label className="form-label">Registration Number</label>
              <input className="form-input" placeholder="KA01AB1234" value={form.vehicleRegistrationNumber} onChange={e=>set('vehicleRegistrationNumber',e.target.value)} />
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div className="form-group">
              <label className="form-label">Parts Required</label>
              <input className="form-input" placeholder="Oil filter, brake pads…" value={form.partsRequired} onChange={e=>set('partsRequired',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e=>set('priority',e.target.value)}>
                <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>URGENT</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title="Service Request Details" size="lg"
        footer={
          <div style={{ display:'flex', gap:10 }}>
            {detail && ['SUBMITTED','ACKNOWLEDGED'].includes(detail.status) && (
              <button className="btn btn-danger" onClick={() => cancel(detail.id)}><X size={14}/> Cancel Request</button>
            )}
            <button className="btn btn-ghost" onClick={() => setDetail(null)}>Close</button>
          </div>
        }>
        {detail && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
              <span style={{ fontWeight:800, color:'var(--accent)', fontSize:13 }}>{detail.requestNumber}</span>
              <Badge status={detail.status}/><Badge status={detail.priority}/>
            </div>
            <div><div className="form-label">Title</div><div style={{ fontWeight:600 }}>{detail.title}</div></div>
            <div><div className="form-label">Description</div><div style={{ color:'var(--text-secondary)' }}>{detail.description}</div></div>
            <div className="divider"/>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div><div className="form-label">Vehicle</div><div>{detail.vehicleMake} {detail.vehicleModel} {detail.vehicleYear}</div></div>
              <div><div className="form-label">Registration</div><div className="td-muted">{detail.vehicleRegistrationNumber || '—'}</div></div>
              <div><div className="form-label">Assigned Technician</div><div>{detail.assignedTechnicianName || 'Not yet assigned'}</div></div>
              <div><div className="form-label">Parts Required</div><div className="td-muted">{detail.partsRequired || '—'}</div></div>
              <div><div className="form-label">Estimated Cost</div><div style={{ color:'var(--accent)', fontWeight:700 }}>{formatPrice(detail.estimatedCost)}</div></div>
              <div><div className="form-label">Actual Cost</div><div style={{ color:'var(--success)', fontWeight:700 }}>{formatPrice(detail.actualCost)}</div></div>
              <div><div className="form-label">Submitted</div><div className="td-muted">{formatDateTime(detail.createdAt)}</div></div>
              {detail.completedAt && <div><div className="form-label">Completed</div><div className="td-muted">{formatDateTime(detail.completedAt)}</div></div>}
            </div>
            {detail.technicianNotes && (
              <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:12 }}>
                <div className="form-label" style={{ marginBottom:4 }}>Technician Notes</div>
                <div style={{ color:'var(--text-secondary)' }}>{detail.technicianNotes}</div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
