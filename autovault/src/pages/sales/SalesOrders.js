import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, formatDate, formatDateTime, errMsg } from '../../components/common';

const STATUSES = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED'];
const FINAL_STATUSES = ['DELIVERED','CANCELLED','REFUNDED'];

export default function SalesOrders() {
  const [data, setData]     = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail]   = useState(null);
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

  const openDetail = o => { setDetail(o); setUpdateForm({ status: o.status, notes:'' }); };
  const isFinal = status => FINAL_STATUSES.includes(status);

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await orderAPI.updateStatus(detail.id, updateForm);
      toast.success('Status updated'); setDetail(null); load(page);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setUpdating(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">ORDERS</div>
          <div className="page-subtitle">{data.totalElements} total orders</div>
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
                      <td><div style={{ fontWeight:600 }}>{o.customerName}</div><div className="td-muted">{o.customerPhone}</div></td>
                      <td><div>{o.vehicleMake} {o.vehicleModel}</div><div className="td-muted">{o.vehicleYear}</div></td>
                      <td style={{ fontWeight:700 }}>{formatPrice(o.orderAmount)}</td>
                      <td className="td-muted">{o.paymentMethod}</td>
                      <td><Badge status={o.status}/></td>
                      <td className="td-muted">{formatDate(o.createdAt)}</td>
                      <td>
                        {isFinal(o.status)
                          ? <span style={{ fontSize:11, color:'var(--text-muted)', fontStyle:'italic' }}>Finalized</span>
                          : <button className="btn btn-sm btn-primary" onClick={() => openDetail(o)}>Manage</button>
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

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Manage Order" size="lg"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setDetail(null)}>Close</button>
            {detail && !isFinal(detail.status) && (
              <button className="btn btn-primary" onClick={handleUpdate} disabled={updating}>{updating?'Updating…':'Update Status'}</button>
            )}
          </>
        }>
        {detail && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ background:'var(--bg-elevated)', borderRadius:10, padding:14 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontWeight:800, color:'var(--accent)', fontSize:13 }}>{detail.orderNumber}</div>
                  <div style={{ fontWeight:700, fontSize:16, marginTop:4 }}>{detail.vehicleYear} {detail.vehicleMake} {detail.vehicleModel}</div>
                  <div className="td-muted">{detail.vehicleVin}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:24, color:'var(--accent)' }}>{formatPrice(detail.orderAmount)}</div>
                  <Badge status={detail.status}/>
                </div>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div><div className="form-label">Customer</div><div style={{ fontWeight:600 }}>{detail.customerName}</div><div className="td-muted">{detail.customerEmail}</div></div>
              <div><div className="form-label">Phone</div><div>{detail.customerPhone||'—'}</div></div>
              <div><div className="form-label">Payment</div><div>{detail.paymentMethod}</div></div>
              <div><div className="form-label">Order Date</div><div className="td-muted">{formatDateTime(detail.createdAt)}</div></div>
              <div style={{ gridColumn:'1/-1' }}><div className="form-label">Shipping Address</div><div>{detail.shippingAddress||'—'}</div></div>
            </div>
            {!isFinal(detail.status) && (
              <>
                <div className="divider"/>
                <div className="form-group">
                  <label className="form-label">Update Status</label>
                  <select className="form-select" value={updateForm.status} onChange={e=>setUpdateForm({...updateForm,status:e.target.value})}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-textarea" rows={3} value={updateForm.notes} onChange={e=>setUpdateForm({...updateForm,notes:e.target.value})} />
                </div>
              </>
            )}
            {isFinal(detail.status) && (
              <div style={{ background:'var(--success-dim)', border:'1px solid rgba(34,197,94,0.2)', borderRadius:8, padding:12, textAlign:'center', color:'var(--success)', fontWeight:600 }}>
                This order is finalized and cannot be modified.
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}