import { useEffect, useState } from 'react';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { cartAPI } from '../../api/services';
import { PageLoader, Badge, formatPrice, errMsg } from '../../components/common';

export default function CustomerWishlist() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    cartAPI.getWishlist().then(r => setItems(r.data)).catch(() => toast.error('Failed to load wishlist')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const remove = async vehicleId => {
    try { await cartAPI.removeFromWishlist(vehicleId); toast.success('Removed from wishlist'); load(); }
    catch(err) { toast.error(errMsg(err)); }
  };

  const moveToCart = async vehicleId => {
    try { await cartAPI.moveToCart(vehicleId); toast.success('Moved to cart!'); load(); }
    catch(err) { toast.error(errMsg(err)); }
  };

  if (loading) return <PageLoader/>;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">WISHLIST</div>
          <div className="page-subtitle">{items.length} saved vehicle(s)</div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card" style={{ padding:60, textAlign:'center' }}>
          <Heart size={48} style={{ color:'var(--border-light)', margin:'0 auto 16px' }}/>
          <div style={{ fontWeight:700, fontSize:18, color:'var(--text-secondary)', marginBottom:8 }}>Wishlist is empty</div>
          <div style={{ color:'var(--text-muted)' }}>Save vehicles you're interested in</div>
        </div>
      ) : (
        <div className="vehicle-grid">
          {items.map(item => (
            <div key={item.id} className="vehicle-card">
              {item.vehicleImageUrl
                ? <img className="vehicle-card-img" src={item.vehicleImageUrl} alt={item.vehicleModel} />
                : <div className="vehicle-card-img-placeholder"><Heart size={32}/></div>
              }
              <div className="vehicle-card-body">
                <div className="vehicle-card-header">
                  <div>
                    <div className="vehicle-name">{item.vehicleMake} {item.vehicleModel}</div>
                    <div className="vehicle-year">{item.vehicleYear} · {item.vehicleColor || 'N/A'}</div>
                  </div>
                  <Badge status={item.vehicleStatus}/>
                </div>
                <div className="vehicle-price">{formatPrice(item.vehiclePrice)}</div>
              </div>
              <div className="vehicle-card-actions">
                <button className="btn btn-primary btn-sm" style={{ flex:1 }} onClick={() => moveToCart(item.vehicleId)}>
                  <ShoppingCart size={13}/> Move to Cart
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(item.vehicleId)}>
                  <Trash2 size={13}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
