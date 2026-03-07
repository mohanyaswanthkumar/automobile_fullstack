import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Car, UserPlus, Shield, User, TrendingUp, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { Spinner, errMsg } from '../../components/common';

const ROLES = [
  { value:'CUSTOMER',   label:'Customer',   icon: User,       desc:'Browse & buy vehicles' },
  { value:'ADMIN',      label:'Admin',       icon: Shield,     desc:'Full system access' },
  { value:'SALES',      label:'Sales',       icon: TrendingUp, desc:'Manage orders' },
  { value:'TECHNICIAN', label:'Technician',  icon: Wrench,     desc:'Handle service requests' },
];
const REDIRECT = { ADMIN:'/admin', CUSTOMER:'/customer', SALES:'/sales', TECHNICIAN:'/technician' };

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username:'', email:'', password:'', firstName:'', lastName:'', phone:'', address:'', role:'CUSTOMER' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k,v) => setForm(f => ({...f, [k]:v}));

  const handle = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      login(data.token, { id:data.userId, username:data.username, email:data.email, firstName:data.firstName, lastName:data.lastName, role:data.role });
      toast.success('Account created! Welcome to AutoVault.');
      navigate(REDIRECT[data.role] || '/');
    } catch(err) {
      toast.error(errMsg(err));
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo" style={{ fontSize:36 }}><Car size={28} style={{marginRight:6,verticalAlign:'middle'}}/>AUTOVAULT</div>
        <div className="auth-logo-sub">Create Your Account</div>

        <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:13 }}>
          {/* Role selector */}
          <div className="form-group">
            <label className="form-label">Account Type</label>
            <div className="role-grid">
              {ROLES.map(r => {
                const Icon = r.icon;
                return (
                  <div key={r.value} className={`role-option${form.role===r.value?' selected':''}`} onClick={() => set('role', r.value)}>
                    <Icon size={15}/> {r.label}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" placeholder="Ravi" value={form.firstName} onChange={e=>set('firstName',e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" placeholder="Kumar" value={form.lastName} onChange={e=>set('lastName',e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" placeholder="ravi_kumar" value={form.username} onChange={e=>set('username',e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="ravi@example.com" value={form.email} onChange={e=>set('email',e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrap">
              <input className="form-input" type={show?'text':'password'} placeholder="Min 6 characters" value={form.password} onChange={e=>set('password',e.target.value)} required minLength={6} />
              <button type="button" className="eye-btn" onClick={() => setShow(!show)}>
                {show ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Phone <span style={{color:'var(--text-muted)',fontWeight:400}}>(optional)</span></label>
            <input className="form-input" placeholder="9876543210" value={form.phone} onChange={e=>set('phone',e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Address <span style={{color:'var(--text-muted)',fontWeight:400}}>(optional)</span></label>
            <input className="form-input" placeholder="123 MG Road, Bengaluru" value={form.address} onChange={e=>set('address',e.target.value)} />
          </div>

          <button className="btn btn-primary btn-lg btn-block" disabled={loading} style={{ marginTop:4 }}>
            {loading ? <Spinner /> : <><UserPlus size={16}/> Create Account</>}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
