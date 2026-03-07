import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { serviceAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, formatDate, errMsg } from '../../components/common';

const STATUSES = ['SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','PARTS_ORDERED','COMPLETED','CANCELLED'];
const FINAL_STATUSES = ['COMPLETED','CANCELLED'];

export default function AdminServiceRequests() {
  const [data, setData]     = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalType, setModalType] = useState('');
  const [assignId, setAssignId]   = useState('');
  const [updateForm, setUpdateForm] = useState({ status:'', technicianNotes:'', estimatedCost:'', actualCost:'' });
  const [saving, setSaving] = useState(false);

  const load = async (p=0) => {
    setLoading(true);
    try {
      let res;
      if (search.trim()) res = await serviceAPI.search(search.trim(), p);
      else if (statusF)  res = await serviceAPI.getByStatus(statusF, p);
      else               res = await serviceAPI.getAll(p);
      setData(res.data);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { setPage(0); load(0); }, [search, statusF]);
  useEffect(() => { load(page); }, [page]);

  const isFinal = status => FINAL_STATUSES.includes(status);
  const openView   = sr => { setSelected(sr); setModalType('view'); };
  const openAssign = sr => { setSelected(sr); setAssignId(''); setModalType('assign'); };
  const openUpdate = sr => { setSelected(sr); setUpdateForm({ status:sr.status, technicianNotes:sr.technicianNotes||'', estimatedCost:sr.estimatedCost||'', actualCost:sr.actualCost||'' }); setModalType('update'); };

  const handleAssign = async () => {
    if (!assignId) { toast.error('Enter technician ID'); return; }
    setSaving(true);
    try {
      await serviceAPI.assign(selected.id, { technicianId: Number(assignId) });
      toast.success('Technician assigned'); setSelected(null); load(page);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const payload = { ...updateForm, estimatedCost: updateForm.estimatedCost?Number(updateForm.estimatedCost):null, actualCost: updateForm.actualCost?Number(updateForm.actualCost):null };
      await serviceAPI.updateStatus(selected.id, payload);
      toast.success('Status updated'); setSelected(null); load(page);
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

      <div className="filter-bar">
        <div className="search-wrap" style={{ maxWidth:340 }}>
          <Search size={15} className="search-icon"/>
          <input className="form-input" placeholder="Search title, customer…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <select className="form-select" style={{ width:200 }} value={statusF} onChange={e=>setStatusF(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s=><option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <PageLoader/> : (
        <>
          <div className="table-container">
            <div className="table-scroll">
              <table>
                <thead><tr><th>Req #</th><th>Title</th><th>Customer</th><th>Priority</th><th>Status</th><th>Technician</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.content?.length===0 && <tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>No requests found</td></tr>}
                  {data.content?.map(sr => (
                    <tr key={sr.id} style={{ opacity: isFinal(sr.status) ? 0.75 : 1 }}>
                      <td style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>{sr.requestNumber}</td>
                      <td style={{ maxWidth:200 }}>
                        <div style={{ fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{sr.title}</div>
                        <div className="td-muted">{sr.vehicleMake} {sr.vehicleModel}</div>
                      </td>
                      <td><div style={{ fontWeight:500 }}>{sr.customerName}</div><div className="td-muted">{sr.customerEmail}</div></td>
                      <td><Badge status={sr.priority}/></td>
                      <td><Badge status={sr.status}/></td>
                      <td className="td-muted">{sr.assignedTechnicianName||'—'}</td>
                      <td className="td-muted">{formatDate(sr.createdAt)}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-sm btn-ghost" onClick={() => openView(sr)}>View</button>
                          {!isFinal(sr.status) && <>
                            <button className="btn btn-sm btn-secondary" onClick={() => openAssign(sr)}>Assign</button>
                            <button className="btn btn-sm btn-primary" onClick={() => openUpdate(sr)}>Update</button>
                          </>}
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
      <Modal open={modalType==='view'&&!!selected} onClose={() => setSelected(null)} title="Service Request Details" size="lg"
        footer={<button className="btn btn-ghost" onClick={() => setSelected(null)}>Close</button>}>
        {selected && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <Badge status={selected.status}/><Badge status={selected.priority}/>
              <span style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>{selected.requestNumber}</span>
            </div>
            <div><div className="form-label">Title</div><div style={{ fontWeight:600 }}>{selected.title}</div></div>
            <div><div className="form-label">Description</div><div style={{ color:'var(--text-secondary)' }}>{selected.description}</div></div>
            <div className="divider"/>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div><div className="form-label">Customer</div><div>{selected.customerName}</div></div>
              <div><div className="form-label">Vehicle</div><div>{selected.vehicleMake} {selected.vehicleModel} {selected.vehicleYear}</div></div>
              <div><div className="form-label">VIN</div><div className="td-muted">{selected.vehicleVin||'—'}</div></div>
              <div><div className="form-label">Technician</div><div>{selected.assignedTechnicianName||'Unassigned'}</div></div>
              <div><div className="form-label">Estimated Cost</div><div style={{ color:'var(--accent)' }}>{formatPrice(selected.estimatedCost)}</div></div>
              <div><div className="form-label">Actual Cost</div><div style={{ color:'var(--success)' }}>{formatPrice(selected.actualCost)}</div></div>
              <div><div className="form-label">Parts Required</div><div className="td-muted">{selected.partsRequired||'—'}</div></div>
            </div>
            {selected.technicianNotes && <div><div className="form-label">Technician Notes</div><div style={{ color:'var(--text-secondary)' }}>{selected.technicianNotes}</div></div>}
            {isFinal(selected.status) && (
              <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:10, textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>
                This request is {selected.status.toLowerCase()} and cannot be modified.
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Assign Modal */}
      <Modal open={modalType==='assign'&&!!selected} onClose={() => setSelected(null)} title="Assign Technician"
        footer={<><button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button><button className="btn btn-primary" onClick={handleAssign} disabled={saving}>{saving?'Assigning…':'Assign'}</button></>}>
        {selected && (
          <>
            <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:12, marginBottom:4 }}>
              <div style={{ fontWeight:700 }}>{selected.title}</div>
              <div className="td-muted">{selected.requestNumber}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Technician User ID</label>
              <input className="form-input" type="number" placeholder="Enter technician's user ID" value={assignId} onChange={e=>setAssignId(e.target.value)}/>
              <span className="form-hint">Find technician IDs in the Users page</span>
            </div>
          </>
        )}
      </Modal>

      {/* Update Modal */}
      <Modal open={modalType==='update'&&!!selected} onClose={() => setSelected(null)} title="Update Status"
        footer={<><button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button><button className="btn btn-primary" onClick={handleUpdate} disabled={saving}>{saving?'Updating…':'Update'}</button></>}>
        {selected && (
          <>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={updateForm.status} onChange={e=>setUpdateForm({...updateForm,status:e.target.value})}>
                {STATUSES.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Technician Notes</label>
              <textarea className="form-textarea" rows={3} value={updateForm.technicianNotes} onChange={e=>setUpdateForm({...updateForm,technicianNotes:e.target.value})}/>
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