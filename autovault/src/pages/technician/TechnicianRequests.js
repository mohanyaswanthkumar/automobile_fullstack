import { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { serviceAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, formatDate, errMsg } from '../../components/common';

const STATUSES = ['SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','PARTS_ORDERED','COMPLETED','CANCELLED'];
const FINAL_STATUSES = ['COMPLETED','CANCELLED'];

export default function TechnicianRequests() {
  const [tab, setTab]   = useState('assigned');
  const [data, setData] = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected]   = useState(null);
  const [modalType, setModalType] = useState('');
  const [updateForm, setUpdateForm] = useState({ status:'', technicianNotes:'', estimatedCost:'', actualCost:'', partsRequired:'' });
  const [saving, setSaving] = useState(false);

  const load = async (p=0) => {
    setLoading(true);
    try {
      const res = tab==='assigned' ? await serviceAPI.getAssigned(p) : await serviceAPI.getUnassigned(p);
      setData(res.data);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { setPage(0); load(0); }, [tab]);
  useEffect(() => { load(page); }, [page]);

  const isFinal = status => FINAL_STATUSES.includes(status);
  const openView   = sr => { setSelected(sr); setModalType('view'); };
  const openUpdate = sr => { setSelected(sr); setUpdateForm({ status:sr.status, technicianNotes:sr.technicianNotes||'', estimatedCost:sr.estimatedCost||'', actualCost:sr.actualCost||'', partsRequired:sr.partsRequired||'' }); setModalType('update'); };

  const selfAssign = async id => {
    try { await serviceAPI.selfAssign(id); toast.success('Assigned to you!'); load(page); }
    catch(err) { toast.error(errMsg(err)); }
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const payload = { ...updateForm, estimatedCost: updateForm.estimatedCost?Number(updateForm.estimatedCost):null, actualCost: updateForm.actualCost?Number(updateForm.actualCost):null };
      await serviceAPI.updateStatus(selected.id, payload);
      toast.success('Updated!'); setSelected(null); load(page);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">SERVICE REQUESTS</div>
          <div className="page-subtitle">{data.totalElements} requests</div>
        </div>
      </div>

      <div style={{ display:'flex', borderBottom:'1px solid var(--border)', marginBottom:20 }}>
        {[['assigned','My Assigned'],['unassigned','Unassigned Queue']].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ padding:'10px 20px', background:'none', color:tab===id?'var(--accent)':'var(--text-secondary)', fontWeight:600, fontSize:14, borderBottom:tab===id?'2px solid var(--accent)':'2px solid transparent', cursor:'pointer', transition:'all 0.15s' }}>
            {label}
          </button>
        ))}
      </div>

      {loading ? <PageLoader/> : (
        <>
          <div className="table-container">
            <div className="table-scroll">
              <table>
                <thead><tr><th>Req #</th><th>Title</th><th>Vehicle</th><th>Customer</th><th>Priority</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.content?.length===0 && <tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>{tab==='assigned'?'No assigned requests':'No unassigned requests'}</td></tr>}
                  {data.content?.map(sr => (
                    <tr key={sr.id} style={{ opacity: isFinal(sr.status) ? 0.7 : 1 }}>
                      <td style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>{sr.requestNumber}</td>
                      <td style={{ maxWidth:180 }}><div style={{ fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{sr.title}</div></td>
                      <td className="td-muted">{sr.vehicleMake} {sr.vehicleModel}</td>
                      <td>{sr.customerName}</td>
                      <td><Badge status={sr.priority}/></td>
                      <td><Badge status={sr.status}/></td>
                      <td className="td-muted">{formatDate(sr.createdAt)}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-sm btn-ghost" onClick={() => openView(sr)}>View</button>
                          {tab==='unassigned' && !isFinal(sr.status) && (
                            <button className="btn btn-sm btn-primary" onClick={() => selfAssign(sr.id)}><UserCheck size={12}/> Take</button>
                          )}
                          {tab==='assigned' && !isFinal(sr.status) && (
                            <button className="btn btn-sm btn-secondary" onClick={() => openUpdate(sr)}>Update</button>
                          )}
                          {isFinal(sr.status) && <span style={{ fontSize:11, color:'var(--text-muted)', fontStyle:'italic' }}>Closed</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage}/>
        </>
      )}

      {/* View Modal */}
      <Modal open={modalType==='view'&&!!selected} onClose={() => setSelected(null)} title="Request Details" size="lg"
        footer={
          <div style={{ display:'flex', gap:10 }}>
            {tab==='unassigned' && !isFinal(selected?.status) && (
              <button className="btn btn-primary" onClick={() => { selfAssign(selected.id); setSelected(null); }}><UserCheck size={14}/> Take This Request</button>
            )}
            {tab==='assigned' && !isFinal(selected?.status) && (
              <button className="btn btn-secondary" onClick={() => openUpdate(selected)}>Update Status</button>
            )}
            <button className="btn btn-ghost" onClick={() => setSelected(null)}>Close</button>
          </div>
        }>
        {selected && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <span style={{ fontWeight:800, color:'var(--accent)', fontSize:13 }}>{selected.requestNumber}</span>
              <Badge status={selected.status}/><Badge status={selected.priority}/>
            </div>
            <div><div className="form-label">Title</div><div style={{ fontWeight:600 }}>{selected.title}</div></div>
            <div><div className="form-label">Description</div><div style={{ color:'var(--text-secondary)' }}>{selected.description}</div></div>
            <div className="divider"/>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div><div className="form-label">Customer</div><div>{selected.customerName}</div><div className="td-muted">{selected.customerPhone}</div></div>
              <div><div className="form-label">Vehicle</div><div>{selected.vehicleMake} {selected.vehicleModel} {selected.vehicleYear}</div></div>
              <div><div className="form-label">VIN</div><div className="td-muted">{selected.vehicleVin||'—'}</div></div>
              <div><div className="form-label">Parts Required</div><div className="td-muted">{selected.partsRequired||'—'}</div></div>
              <div><div className="form-label">Estimated Cost</div><div style={{ color:'var(--accent)' }}>{formatPrice(selected.estimatedCost)}</div></div>
              <div><div className="form-label">Actual Cost</div><div style={{ color:'var(--success)' }}>{formatPrice(selected.actualCost)}</div></div>
            </div>
            {selected.technicianNotes && <div><div className="form-label">My Notes</div><div style={{ color:'var(--text-secondary)' }}>{selected.technicianNotes}</div></div>}
            {isFinal(selected.status) && (
              <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:10, textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>
                This request is {selected.status.toLowerCase()}. No further updates allowed.
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Update Modal */}
      <Modal open={modalType==='update'&&!!selected} onClose={() => setSelected(null)} title="Update Request Status"
        footer={<><button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button><button className="btn btn-primary" onClick={handleUpdate} disabled={saving}>{saving?'Saving…':'Save'}</button></>}>
        {selected && (
          <>
            <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:12 }}>
              <div style={{ fontWeight:700 }}>{selected.title}</div>
              <div className="td-muted">{selected.requestNumber}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Status *</label>
              <select className="form-select" value={updateForm.status} onChange={e=>setUpdateForm({...updateForm,status:e.target.value})}>
                {STATUSES.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Technician Notes</label>
              <textarea className="form-textarea" rows={4} value={updateForm.technicianNotes} onChange={e=>setUpdateForm({...updateForm,technicianNotes:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Parts Required</label>
              <input className="form-input" value={updateForm.partsRequired} onChange={e=>setUpdateForm({...updateForm,partsRequired:e.target.value})}/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="form-group">
                <label className="form-label">Estimated Cost (₹)</label>
                <input className="form-input" type="number" value={updateForm.estimatedCost} onChange={e=>setUpdateForm({...updateForm,estimatedCost:e.target.value})}/>
              </div>
              <div className="form-group">
                <label className="form-label">Actual Cost (₹)</label>
                <input className="form-input" type="number" value={updateForm.actualCost} onChange={e=>setUpdateForm({...updateForm,actualCost:e.target.value})}/>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}