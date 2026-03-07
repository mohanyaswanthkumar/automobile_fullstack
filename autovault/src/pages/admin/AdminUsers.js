import { useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/services';
import { PageLoader, Badge, Modal, errMsg, formatDate } from '../../components/common';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleF, setRoleF]   = useState('');
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ role:'', active: true });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    authAPI.getAllUsers().then(r => {
      setUsers(r.data); setFiltered(r.data);
    }).catch(() => toast.error('Failed to load users')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    let list = users;
    if (roleF)  list = list.filter(u => u.role === roleF);
    if (search) list = list.filter(u => `${u.firstName} ${u.lastName} ${u.email} ${u.username}`.toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [search, roleF, users]);

  const toggleActive = async (u) => {
    try {
      if (u.active) await authAPI.deactivateUser(u.id);
      else          await authAPI.activateUser(u.id);
      toast.success(`User ${u.active ? 'deactivated' : 'activated'}`);
      load();
    } catch(err) { toast.error(errMsg(err)); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try { await authAPI.deleteUser(id); toast.success('User deleted'); load(); }
    catch(err) { toast.error(errMsg(err)); }
  };

  const openEdit = (u) => { setEditUser(u); setEditForm({ role: u.role, active: u.active }); };

  const saveEdit = async () => {
    setSaving(true);
    try {
      await authAPI.adminUpdateUser(editUser.id, editForm);
      toast.success('User updated'); setEditUser(null); load();
    } catch(err) { toast.error(errMsg(err)); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">USERS</div>
          <div className="page-subtitle">{filtered.length} users</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-wrap" style={{ maxWidth:340 }}>
          <Search size={15} className="search-icon"/>
          <input className="form-input" placeholder="Search name, email, username…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width:160 }} value={roleF} onChange={e=>setRoleF(e.target.value)}>
          <option value="">All Roles</option>
          <option>ADMIN</option><option>CUSTOMER</option><option>SALES</option><option>TECHNICIAN</option>
        </select>
      </div>

      {loading ? <PageLoader /> : (
        <div className="table-container">
          <div className="table-scroll">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Username</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.length === 0 && <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>No users found</td></tr>}
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td className="td-muted">#{u.id}</td>
                    <td style={{ fontWeight:600 }}>{u.firstName} {u.lastName}</td>
                    <td className="td-muted">{u.email}</td>
                    <td className="td-muted">@{u.username}</td>
                    <td><Badge status={u.role}/></td>
                    <td><Badge status={u.active ? 'ACTIVE' : 'INACTIVE'}/></td>
                    <td className="td-muted">{formatDate(u.createdAt)}</td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(u)}><Edit size={14}/></button>
                        <button className="btn-icon" title={u.active ? 'Deactivate' : 'Activate'} style={{ color: u.active ? 'var(--danger)' : 'var(--success)' }} onClick={() => toggleActive(u)}>
                          {u.active ? <UserX size={14}/> : <UserCheck size={14}/>}
                        </button>
                        <button className="btn-icon" style={{ color:'var(--danger)' }} title="Delete" onClick={() => handleDelete(u.id)}><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit User"
        footer={<><button className="btn btn-ghost" onClick={() => setEditUser(null)}>Cancel</button><button className="btn btn-primary" onClick={saveEdit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button></>}>
        {editUser && (
          <>
            <div style={{ fontWeight:700, marginBottom:4 }}>{editUser.firstName} {editUser.lastName}</div>
            <div style={{ color:'var(--text-muted)', fontSize:13, marginBottom:16 }}>{editUser.email}</div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={editForm.role} onChange={e=>setEditForm({...editForm, role:e.target.value})}>
                <option>ADMIN</option><option>CUSTOMER</option><option>SALES</option><option>TECHNICIAN</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Account Status</label>
              <select className="form-select" value={editForm.active} onChange={e=>setEditForm({...editForm, active: e.target.value==='true'})}>
                <option value="true">Active</option><option value="false">Inactive</option>
              </select>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
