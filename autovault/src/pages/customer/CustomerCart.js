import { useEffect, useState } from 'react';
import { ShoppingCart, Trash2, CreditCard, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { cartAPI, orderAPI } from '../../api/services';
import { PageLoader, Modal, Badge, formatPrice, errMsg } from '../../components/common';

const PAYMENT_METHODS = ['CASH','BANK_TRANSFER','CREDIT_CARD','DEBIT_CARD','EMI','LOAN'];

export default function CustomerCart() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderModal, setOrderModal] = useState(null);
  const [orderForm, setOrderForm]   = useState({ paymentMethod:'CASH', shippingAddress:'', notes:'' });
  const [placing, setPlacing] = useState(false);

  const load = () => {
    setLoading(true);
    cartAPI.getCart().then(r => setItems(r.data)).catch(() => toast.error('Failed to load cart')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const remove = async vehicleId => {
    try { await cartAPI.removeFromCart(vehicleId); toast.success('Removed from cart'); load(); }
    catch(err) { toast.error(errMsg(err)); }
  };

  const clearCart = async () => {
    if (!window.confirm('Clear entire cart?')) return;
    try { await cartAPI.clearCart(); toast.success('Cart cleared'); load(); }
    catch(err) { toast.error(errMsg(err)); }
  };

  const openOrder = item => {
    setOrderModal(item);
    setOrderForm({ paymentMethod:'CASH', shippingAddress:'', notes:'' });
  };

  const placeOrder = async () => {
    if (!orderForm.shippingAddress.trim()) { toast.error('Shipping address is required'); return; }
    setPlacing(true);
    try {
      await orderAPI.place({ vehicleId: orderModal.vehicleId, paymentMethod: orderForm.paymentMethod, shippingAddress: orderForm.shippingAddress, notes: orderForm.notes });
      toast.success('Order placed successfully!');
      setOrderModal(null);
      load();
    } catch(err) { toast.error(errMsg(err)); }
    finally { setPlacing(false); }
  };

  const total = items.reduce((sum, i) => sum + Number(i.vehiclePrice || 0), 0);

  if (loading) return <PageLoader/>;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">MY CART</div>
          <div className="page-subtitle">{items.length} vehicle(s) in cart</div>
        </div>
        {items.length > 0 && <button className="btn btn-danger btn-sm" onClick={clearCart}><Trash2 size={13}/> Clear Cart</button>}
      </div>

      {items.length === 0 ? (
        <div className="card" style={{ padding:60, textAlign:'center' }}>
          <ShoppingCart size={48} style={{ color:'var(--border-light)', margin:'0 auto 16px' }}/>
          <div style={{ fontWeight:700, fontSize:18, color:'var(--text-secondary)', marginBottom:8 }}>Your cart is empty</div>
          <div style={{ color:'var(--text-muted)' }}>Browse vehicles and add them to your cart</div>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {items.map(item => (
            <div key={item.id} className="card" style={{ display:'flex', gap:16, padding:16, alignItems:'center' }}>
              {item.vehicleImageUrl
                ? <img src={item.vehicleImageUrl} alt={item.vehicleModel} style={{ width:120, height:80, objectFit:'cover', borderRadius:8, flexShrink:0 }}/>
                : <div style={{ width:120, height:80, background:'var(--bg-elevated)', borderRadius:8, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)' }}><ShoppingCart size={24}/></div>
              }
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:16 }}>{item.vehicleMake} {item.vehicleModel}</div>
                <div style={{ color:'var(--text-secondary)', fontSize:13 }}>{item.vehicleYear} · {item.vehicleColor || 'N/A'}</div>
                <div style={{ marginTop:4 }}><Badge status={item.vehicleStatus}/></div>
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <div style={{ fontFamily:'var(--font-display)', fontSize:24, color:'var(--accent)', marginBottom:10 }}>{formatPrice(item.vehiclePrice)}</div>
                <div style={{ display:'flex', gap:8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => openOrder(item)}>
                    <CreditCard size={13}/> Buy Now
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(item.vehicleId)}>
                    <Trash2 size={13}/>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Summary */}
          <div className="card" style={{ padding:20, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ color:'var(--text-muted)', fontSize:13 }}>Total ({items.length} vehicles)</div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:32, color:'var(--accent)' }}>{formatPrice(total)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Order Modal */}
      <Modal open={!!orderModal} onClose={() => setOrderModal(null)} title="Place Order"
        footer={
          <><button className="btn btn-ghost" onClick={() => setOrderModal(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={placeOrder} disabled={placing}>
            {placing ? 'Placing…' : <><CreditCard size={14}/> Confirm Order</>}
          </button></>
        }>
        {orderModal && (
          <>
            <div style={{ background:'var(--bg-elevated)', borderRadius:8, padding:12, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ fontWeight:700 }}>{orderModal.vehicleMake} {orderModal.vehicleModel}</div>
                <div style={{ color:'var(--text-muted)', fontSize:13 }}>{orderModal.vehicleYear}</div>
              </div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:22, color:'var(--accent)' }}>{formatPrice(orderModal.vehiclePrice)}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method *</label>
              <select className="form-select" value={orderForm.paymentMethod} onChange={e=>setOrderForm({...orderForm,paymentMethod:e.target.value})}>
                {PAYMENT_METHODS.map(m=><option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Shipping Address *</label>
              <textarea className="form-textarea" rows={3} placeholder="Enter delivery address…" value={orderForm.shippingAddress} onChange={e=>setOrderForm({...orderForm,shippingAddress:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <input className="form-input" placeholder="Any special instructions…" value={orderForm.notes} onChange={e=>setOrderForm({...orderForm,notes:e.target.value})} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
