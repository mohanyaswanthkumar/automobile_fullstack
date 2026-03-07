import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Car, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { vehicleAPI } from '../../api/services';
import { PageLoader, Badge, Pagination, formatPrice, formatDate, errMsg } from '../../components/common';

export default function AdminVehicles() {
  const navigate = useNavigate();
  const [data, setData]     = useState({ content:[], totalPages:0, totalElements:0 });
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const load = async (p = page) => {
    setLoading(true);
    try {
      let res;
      if (search.trim()) {
        res = await vehicleAPI.search(search.trim(), p);
      } else if (statusF) {
        const r = await vehicleAPI.getByStatus(statusF);
        setData({ content: r.data, totalPages:1, totalElements: r.data.length });
        setLoading(false); return;
      } else {
        res = await vehicleAPI.getAll(p);
      }
      setData(res.data);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(0); setPage(0); }, [search, statusF]);
  useEffect(() => { load(page); }, [page]);

  const handleDelete = async id => {
    if (!window.confirm('Delete this vehicle permanently?')) return;
    setDeleting(id);
    try {
      await vehicleAPI.delete(id);
      toast.success('Vehicle deleted');
      load(page);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setDeleting(null); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">VEHICLES</div>
          <div className="page-subtitle">{data.totalElements} total vehicles</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/vehicles/add')}>
          <Plus size={15}/> Add Vehicle
        </button>
      </div>

      <div className="filter-bar">
        <div className="search-wrap" style={{ maxWidth:340 }}>
          <Search size={15} className="search-icon"/>
          <input className="form-input" placeholder="Search make, model, color…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width:160 }} value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Status</option>
          <option>AVAILABLE</option><option>SOLD</option><option>RESERVED</option><option>UNDER_MAINTENANCE</option>
        </select>
      </div>

      {loading ? <PageLoader /> : (
        <>
          <div className="table-container">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>ID</th><th>Vehicle</th><th>VIN</th><th>Price</th><th>Fuel</th><th>Trans.</th><th>Status</th><th>Added</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {data.content?.length === 0 && (
                    <tr><td colSpan={9} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>No vehicles found</td></tr>
                  )}
                  {data.content?.map(v => (
                    <tr key={v.id}>
                      <td className="td-muted">#{v.id}</td>
                      <td>
                        <div style={{ fontWeight:700 }}>{v.make} {v.model}</div>
                        <div className="td-muted">{v.year} · {v.color || '—'}</div>
                      </td>
                      <td className="td-muted" style={{ fontSize:12 }}>{v.vin}</td>
                      <td style={{ fontWeight:700, color:'var(--accent)' }}>{formatPrice(v.price)}</td>
                      <td><Badge status={v.fuelType}/></td>
                      <td className="td-muted">{v.transmission}</td>
                      <td><Badge status={v.status}/></td>
                      <td className="td-muted">{formatDate(v.createdAt)}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn-icon" title="Edit" onClick={() => navigate(`/admin/vehicles/edit/${v.id}`)}>
                            <Edit size={14}/>
                          </button>
                          <button className="btn-icon" title="Delete" style={{ color:'var(--danger)' }} onClick={() => handleDelete(v.id)} disabled={deleting===v.id}>
                            <Trash2 size={14}/>
                          </button>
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
    </div>
  );
}
