import { useEffect, useState } from 'react';
import { Package, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, formatDate, formatDateTime, errMsg } from '../../components/common';

export default function CustomerOrders() {
  const [data, setData]   = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail]   = useState(null);

  const load = async (p=0) => {
    setLoading(true);
    try { const r = await orderAPI.getMyOrders(p); setData(r.data); }
    catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  const cancel = async id => {
    if (!window.confirm('Cancel this order?')) return;
    try { await orderAPI.cancelMyOrder(id); toast.success('Order cancelled'); load(page); setDetail(null); }
    catch(err) { toast.error(errMsg(err)); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">MY ORDERS</div>
          <div className="page-subtitle">{data.totalElements} total orders</div>
        </div>
      </div>

      {loading ? <PageLoader/> : data.content?.length === 0 ? (
        <div className="card" style={{ padding:60, textAlign:'center' }}>
          <Package size={48} style={{ color:'var(--border-light)', margin:'0 auto 16px' }}/>
          <div style={{ fontWeight:700, fontSize:18, color:'var(--text-secondary)', marginBottom:8 }}>No orders yet</div>
          <div style={{ color:'var(--text-muted)' }}>Browse vehicles and place your first order</div>
        </div>
      ) : (
        <>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {data.content.map(o => (
              <div key={o.id} className="card" style={{ padding:0, overflow:'hidden' }}>
                <div style={{ display:'flex', gap:16, padding:16, alignItems:'center' }}>
                  {o.vehicleImageUrl
                    ? <img src={o.vehicleImageUrl} alt={o.vehicleModel} style={{ width:110, height:72, objectFit:'cover', borderRadius:8, flexShrink:0 }}/>
                    : <div style={{ width:110, height:72, background:'var(--bg-elevated)', borderRadius:8, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)' }}><Package size={22}/></div>
                  }
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                      <span style={{ fontWeight:800, fontSize:12, color:'var(--accent)' }}>{o.orderNumber}</span>
                      <Badge status={o.status}/>
                    </div>
                    <div style={{ fontWeight:700, fontSize:15 }}>{o.vehicleYear} {o.vehicleMake} {o.vehicleModel}</div>
                    <div style={{ color:'var(--text-muted)', fontSize:12 }}>{o.paymentMethod} · {formatDate(o.createdAt)}</div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:22, color:'var(--accent)', marginBottom:8 }}>{formatPrice(o.orderAmount)}</div>
                    <div style={{ display:'flex', gap:8 }}>
                      <button className="btn btn-sm btn-ghost" onClick={() => setDetail(o)}>Details</button>
                      {o.status === 'PENDING' && <button className="btn btn-sm btn-danger" onClick={() => cancel(o.id)}><X size={12}/> Cancel</button>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage}/>
        </>
      )}

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title="Order Details" size="lg"
        footer={
          <div style={{ display:'flex', gap:10 }}>
            {detail?.status === 'PENDING' && <button className="btn btn-danger" onClick={() => cancel(detail.id)}><X size={14}/> Cancel Order</button>}
            <button className="btn btn-ghost" onClick={() => setDetail(null)}>Close</button>
          </div>
        }>
        {detail && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
              <span style={{ fontWeight:800, color:'var(--accent)', fontSize:13 }}>{detail.orderNumber}</span>
              <Badge status={detail.status}/>
              <Badge status={detail.paymentMethod}/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div><div className="form-label">Vehicle</div><div style={{ fontWeight:600 }}>{detail.vehicleYear} {detail.vehicleMake} {detail.vehicleModel}</div></div>
              <div><div className="form-label">VIN</div><div className="td-muted">{detail.vehicleVin}</div></div>
              <div><div className="form-label">Color</div><div>{detail.vehicleColor || '—'}</div></div>
              <div><div className="form-label">Order Amount</div><div style={{ fontFamily:'var(--font-display)', fontSize:20, color:'var(--accent)' }}>{formatPrice(detail.orderAmount)}</div></div>
              <div style={{ gridColumn:'1/-1' }}><div className="form-label">Shipping Address</div><div>{detail.shippingAddress || '—'}</div></div>
              {detail.notes && <div style={{ gridColumn:'1/-1' }}><div className="form-label">Notes</div><div className="td-muted">{detail.notes}</div></div>}
              <div><div className="form-label">Placed On</div><div className="td-muted">{formatDateTime(detail.createdAt)}</div></div>
              <div><div className="form-label">Last Updated</div><div className="td-muted">{formatDateTime(detail.statusUpdatedAt)}</div></div>
              {detail.statusUpdatedBy && <div><div className="form-label">Updated By</div><div className="td-muted">{detail.statusUpdatedBy}</div></div>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
