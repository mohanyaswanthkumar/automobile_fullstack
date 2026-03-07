import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Car } from 'lucide-react';
import toast from 'react-hot-toast';
import { vehicleAPI } from '../../api/services';
import { Spinner, PageLoader, errMsg } from '../../components/common';

const blank = { make:'', model:'', year:'', vin:'', price:'', description:'', color:'', mileage:'', fuelType:'PETROL', transmission:'AUTOMATIC', engineCapacity:'', seatingCapacity:'', bodyType:'', features:'', imageUrl:'', additionalImages:'', status:'AVAILABLE' };

export default function AdminVehicleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm]     = useState(blank);
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    vehicleAPI.getById(id).then(r => {
      const v = r.data;
      setForm({ ...blank, ...v, year: v.year||'', price: v.price||'', mileage: v.mileage||'', seatingCapacity: v.seatingCapacity||'' });
    }).catch(() => toast.error('Failed to load vehicle')).finally(() => setFetching(false));
  }, [id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, year: Number(form.year), price: Number(form.price), mileage: Number(form.mileage)||0, seatingCapacity: Number(form.seatingCapacity)||0 };
    try {
      if (isEdit) { await vehicleAPI.update(id, payload); toast.success('Vehicle updated!'); }
      else        { await vehicleAPI.add(payload);         toast.success('Vehicle added!'); }
      navigate('/admin/vehicles');
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  if (fetching) return <PageLoader />;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">{isEdit ? 'EDIT VEHICLE' : 'ADD VEHICLE'}</div>
          <div className="page-subtitle">{isEdit ? 'Update vehicle details' : 'Add a new vehicle to inventory'}</div>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate('/admin/vehicles')}>
          <ArrowLeft size={15}/> Back
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
          {/* Basic Info */}
          <div className="card">
            <div className="card-header"><span className="card-title">BASIC INFO</span><Car size={16}/></div>
            <div className="card-body">
              <div className="form-grid form-grid-3" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
                <div className="form-group">
                  <label className="form-label">Make *</label>
                  <input className="form-input" placeholder="Toyota" value={form.make} onChange={e=>set('make',e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Model *</label>
                  <input className="form-input" placeholder="Camry" value={form.model} onChange={e=>set('model',e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Year *</label>
                  <input className="form-input" type="number" placeholder="2024" min="1900" max="2100" value={form.year} onChange={e=>set('year',e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">VIN *</label>
                  <input className="form-input" placeholder="1HGCM82633A004352" value={form.vin} onChange={e=>set('vin',e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input className="form-input" type="number" placeholder="2800000" min="0" value={form.price} onChange={e=>set('price',e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <input className="form-input" placeholder="Pearl White" value={form.color} onChange={e=>set('color',e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Mileage (km)</label>
                  <input className="form-input" type="number" placeholder="0" min="0" value={form.mileage} onChange={e=>set('mileage',e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status} onChange={e=>set('status',e.target.value)}>
                    <option>AVAILABLE</option><option>RESERVED</option><option>SOLD</option><option>UNDER_MAINTENANCE</option>
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn:'1/-1' }}>
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" placeholder="Vehicle description…" value={form.description} onChange={e=>set('description',e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* Specs */}
          <div className="card">
            <div className="card-header"><span className="card-title">SPECIFICATIONS</span></div>
            <div className="card-body">
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
                <div className="form-group">
                  <label className="form-label">Fuel Type *</label>
                  <select className="form-select" value={form.fuelType} onChange={e=>set('fuelType',e.target.value)} required>
                    <option>PETROL</option><option>DIESEL</option><option>ELECTRIC</option><option>HYBRID</option><option>CNG</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Transmission *</label>
                  <select className="form-select" value={form.transmission} onChange={e=>set('transmission',e.target.value)} required>
                    <option>AUTOMATIC</option><option>MANUAL</option><option>SEMI_AUTOMATIC</option><option>CVT</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Engine Capacity</label>
                  <input className="form-input" placeholder="2.5L / 40.5 kWh" value={form.engineCapacity} onChange={e=>set('engineCapacity',e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Seating Capacity</label>
                  <input className="form-input" type="number" placeholder="5" min="1" max="20" value={form.seatingCapacity} onChange={e=>set('seatingCapacity',e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Body Type</label>
                  <input className="form-input" placeholder="Sedan / SUV / Hatchback" value={form.bodyType} onChange={e=>set('bodyType',e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Features</label>
                  <input className="form-input" placeholder="Sunroof, ABS, Airbags…" value={form.features} onChange={e=>set('features',e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="card">
            <div className="card-header"><span className="card-title">IMAGES</span></div>
            <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div className="form-group">
                <label className="form-label">Primary Image URL</label>
                <input className="form-input" placeholder="https://…" value={form.imageUrl} onChange={e=>set('imageUrl',e.target.value)} />
              </div>
              {form.imageUrl && <img src={form.imageUrl} alt="preview" style={{ width:220, height:130, objectFit:'cover', borderRadius:8, border:'1px solid var(--border)' }} onError={e=>e.target.style.display='none'} />}
              <div className="form-group">
                <label className="form-label">Additional Images (comma-separated URLs)</label>
                <textarea className="form-textarea" rows={2} placeholder="https://…, https://…" value={form.additionalImages} onChange={e=>set('additionalImages',e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/vehicles')}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? <Spinner/> : <><Save size={15}/>{isEdit ? 'Update Vehicle' : 'Add Vehicle'}</>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
