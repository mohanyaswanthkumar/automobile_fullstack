import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, formatDate, formatDateTime, errMsg } from '../../components/common';

const STATUSES = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED'];
const FINAL_STATUSES = ['DELIVERED','CANCELLED','REFUNDED'];

export default function AdminOrders() {
  const [data, setData]     = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status:'', notes:'' });
  const [updating, setUpdating] = useState(false);

  const load = async (p=0) => {
    setLoading(true);
    try {
      let res;
      if (search.trim()) res = await orderAPI.search(search.trim(), p);
      else if (statusF)  res = await orderAPI.getByStatus(statusF, p);
      else               res = await orderAPI.getAll(p);
      setData(res.data);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { setPage(0); load(0); }, [search, statusF]);
  useEffect(() => { load(page); }, [page]);

  const openUpdate = o => { setSelected(o); setUpdateForm({ status: o.status, notes:'' }); };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await orderAPI.updateStatus(selected.id, updateForm);
      toast.success('Order status updated'); setSelected(null); load(page);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setUpdating(false); }
  };

  const isFinal = status => FINAL_STATUSES.includes(status);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">ORDERS</div>
          <div className="page-subtitle">{data.totalElements} orders</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-wrap" style={{ maxWidth:340 }}>
          <Search size={15} className="search-icon"/>
          <input className="form-input" placeholder="Search order #, customer, vehicle…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width:180 }} value={statusF} onChange={e=>setStatusF(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s=><option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <PageLoader/> : (
        <>
          <div className="table-container">
            <div className="table-scroll">
              <table>
                <thead><tr><th>Order #</th><th>Customer</th><th>Vehicle</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.content?.length===0 && <tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>No orders found</td></tr>}
                  {data.content?.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>{o.orderNumber}</td>
                      <td><div style={{ fontWeight:600 }}>{o.customerName}</div><div className="td-muted">{o.customerEmail}</div></td>
                      <td>{o.vehicleYear} {o.vehicleMake} {o.vehicleModel}</td>
                      <td style={{ fontWeight:700 }}>{formatPrice(o.orderAmount)}</td>
                      <td className="td-muted">{o.paymentMethod}</td>
                      <td><Badge status={o.status}/></td>
                      <td className="td-muted">{formatDate(o.createdAt)}</td>
                      <td>
                        {isFinal(o.status)
                          ? <span style={{ fontSize:11, color:'var(--text-muted)', fontStyle:'italic' }}>Completed</span>
                          : <button className="btn btn-sm btn-secondary" onClick={() => openUpdate(o)}>Update</button>
                        }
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

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Update Order Status"
        footer={<><button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button><button className="btn btn-primary" onClick={handleUpdate} disabled={updating}>{updating?'Updating…':'Update'}</button></>}>
        {selected && (
          <>
            <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:12, marginBottom:4 }}>
              <div style={{ fontWeight:700 }}>{selected.orderNumber}</div>
              <div className="td-muted">{selected.vehicleYear} {selected.vehicleMake} {selected.vehicleModel}</div>
              <div className="td-muted">{selected.customerName}</div>
            </div>
            <div className="form-group">
              <label className="form-label">New Status</label>
              <select className="form-select" value={updateForm.status} onChange={e=>setUpdateForm({...updateForm, status:e.target.value})}>
                {STATUSES.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-textarea" rows={3} value={updateForm.notes} onChange={e=>setUpdateForm({...updateForm, notes:e.target.value})} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}