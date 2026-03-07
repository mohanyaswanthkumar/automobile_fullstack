import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Car, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { Spinner, errMsg } from '../../components/common';

const ROLE_REDIRECT = { ADMIN:'/admin', CUSTOMER:'/customer', SALES:'/sales', TECHNICIAN:'/technician' };

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm]   = useState({ usernameOrEmail: '', password: '' });
  const [show, setShow]   = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      login(data.token, {
        id: data.userId, username: data.username, email: data.email,
        firstName: data.firstName, lastName: data.lastName, role: data.role,
      });
      toast.success(`Welcome back, ${data.firstName}!`);
      navigate(ROLE_REDIRECT[data.role] || '/');
    } catch(err) {
      toast.error(errMsg(err));
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo"><Car size={36} style={{marginRight:8,verticalAlign:'middle'}}/>AUTOVAULT</div>
        <div className="auth-logo-sub">Automobile Management System</div>

        <div className="auth-heading">Sign In</div>
        <div className="auth-subheading">Enter your credentials to continue</div>

        <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div className="form-group">
            <label className="form-label">Username or Email</label>
            <input
              className="form-input"
              placeholder="admin / ravi@example.com"
              value={form.usernameOrEmail}
              onChange={e => setForm({...form, usernameOrEmail: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrap">
              <input
                className="form-input"
                type={show ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required
              />
              <button type="button" className="eye-btn" onClick={() => setShow(!show)}>
                {show ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
          </div>

          <div style={{ textAlign:"right", marginTop:4, marginBottom:8 }}>
            <Link to="/forgot-password" style={{ fontSize:13, color:"var(--accent)" }}>Forgot password?</Link>
          </div>

          <button className="btn btn-primary btn-lg btn-block" disabled={loading} style={{ marginTop:6 }}>
            {loading ? <Spinner /> : <><LogIn size={16}/>Sign In</>}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}