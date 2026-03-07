import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Heart, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { vehicleAPI, cartAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, Modal, formatPrice, errMsg } from '../../components/common';

function VehicleDetailModal({ vehicle, onClose, onAddCart, onAddWishlist }) {
  if (!vehicle) return null;
  return (
    <Modal open={true} onClose={onClose} title={`${vehicle.year} ${vehicle.make} ${vehicle.model}`} size="lg"
      footer={
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
          <button className="btn btn-secondary" onClick={() => { onAddWishlist(vehicle.id); onClose(); }}>
            <Heart size={14}/> Wishlist
          </button>
          <button className="btn btn-primary" onClick={() => { onAddCart(vehicle.id); onClose(); }}>
            <ShoppingCart size={14}/> Add to Cart
          </button>
        </div>
      }>
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {vehicle.imageUrl ? (
          <img src={vehicle.imageUrl} alt={vehicle.model} style={{ width:'100%', height:220, objectFit:'cover', borderRadius:10 }} />
        ) : (
          <div style={{ width:'100%', height:220, background:'var(--bg-elevated)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)' }}>No Image</div>
        )}
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <Badge status={vehicle.status}/><Badge status={vehicle.fuelType}/><Badge status={vehicle.transmission}/>
        </div>
        <div style={{ fontFamily:'var(--font-display)', fontSize:32, color:'var(--accent)' }}>{formatPrice(vehicle.price)}</div>
        {vehicle.description && <p style={{ color:'var(--text-secondary)', fontSize:14 }}>{vehicle.description}</p>}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {[
            ['Color', vehicle.color], ['Mileage', vehicle.mileage!=null ? `${vehicle.mileage} km` : null],
            ['Engine', vehicle.engineCapacity], ['Seats', vehicle.seatingCapacity],
            ['Body', vehicle.bodyType], ['VIN', vehicle.vin],
          ].filter(([,v])=>v).map(([label,val]) => (
            <div key={label}>
              <div className="form-label">{label}</div>
              <div style={{ fontWeight:500 }}>{val}</div>
            </div>
          ))}
        </div>
        {vehicle.features && <div><div className="form-label">Features</div><div style={{ color:'var(--text-secondary)' }}>{vehicle.features}</div></div>}
      </div>
    </Modal>
  );
}

export default function CustomerVehicles() {
  const [data, setData]     = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [fuelF, setFuelF]   = useState('');
  const [transF, setTransF] = useState('');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async (p=0) => {
    setLoading(true);
    try {
      let res;
      if (search.trim()) {
        res = await vehicleAPI.search(search.trim(), p);
      } else if (fuelF || transF) {
        res = await vehicleAPI.filter({ fuelType: fuelF||undefined, transmission: transF||undefined, status:'AVAILABLE', page:p, size:12 });
      } else {
        res = await vehicleAPI.getAvailable(p);
      }
      setData(res.data);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { setPage(0); load(0); }, [search, fuelF, transF]);
  useEffect(() => { load(page); }, [page]);

  const addToCart = async id => {
    try { await cartAPI.addToCart(id); toast.success('Added to cart!'); }
    catch(err) { toast.error(errMsg(err)); }
  };

  const addToWishlist = async id => {
    try { await cartAPI.addToWishlist(id); toast.success('Added to wishlist!'); }
    catch(err) { toast.error(errMsg(err)); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">BROWSE VEHICLES</div>
          <div className="page-subtitle">{data.totalElements} available vehicles</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-wrap" style={{ maxWidth:340 }}>
          <Search size={15} className="search-icon"/>
          <input className="form-input" placeholder="Search make, model, color…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <select className="form-select" style={{ width:150 }} value={fuelF} onChange={e=>setFuelF(e.target.value)}>
          <option value="">All Fuel Types</option>
          <option>PETROL</option><option>DIESEL</option><option>ELECTRIC</option><option>HYBRID</option><option>CNG</option>
        </select>
        <select className="form-select" style={{ width:160 }} value={transF} onChange={e=>setTransF(e.target.value)}>
          <option value="">All Transmissions</option>
          <option>AUTOMATIC</option><option>MANUAL</option><option>CVT</option><option>SEMI_AUTOMATIC</option>
        </select>
      </div>

      {loading ? <PageLoader/> : (
        <>
          {data.content?.length === 0 ? (
            <div style={{ textAlign:'center', padding:60, color:'var(--text-muted)' }}>No vehicles found matching your filters.</div>
          ) : (
            <div className="vehicle-grid">
              {data.content.map(v => (
                <div key={v.id} className="vehicle-card">
                  {v.imageUrl
                    ? <img className="vehicle-card-img" src={v.imageUrl} alt={v.model} />
                    : <div className="vehicle-card-img-placeholder"><ShoppingCart size={32}/></div>
                  }
                  <div className="vehicle-card-body">
                    <div className="vehicle-card-header">
                      <div>
                        <div className="vehicle-name">{v.make} {v.model}</div>
                        <div className="vehicle-year">{v.year} · {v.color || 'N/A'}</div>
                      </div>
                      <Badge status={v.status}/>
                    </div>
                    <div className="vehicle-specs">
                      <span className="vehicle-spec-tag">{v.fuelType}</span>
                      <span className="vehicle-spec-tag">{v.transmission}</span>
                      {v.seatingCapacity && <span className="vehicle-spec-tag">{v.seatingCapacity} seats</span>}
                    </div>
                    <div className="vehicle-price">{formatPrice(v.price)}</div>
                  </div>
                  <div className="vehicle-card-actions">
                    <button className="btn btn-ghost btn-sm" style={{ flex:1 }} onClick={() => setDetail(v)}>
                      <Info size={13}/> Details
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => addToWishlist(v.id)}>
                      <Heart size={13}/>
                    </button>
                    <button className="btn btn-primary btn-sm" style={{ flex:1 }} onClick={() => addToCart(v.id)}>
                      <ShoppingCart size={13}/> Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage}/>
        </>
      )}

      <VehicleDetailModal vehicle={detail} onClose={() => setDetail(null)} onAddCart={addToCart} onAddWishlist={addToWishlist}/>
    </div>
  );
}
