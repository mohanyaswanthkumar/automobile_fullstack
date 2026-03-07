import { useState, useEffect } from 'react';
import { User, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { Spinner, Badge, errMsg } from '../../components/common';

export default function ProfilePage() {
  const { user: authUser, login, token } = useAuth();
  const [tab, setTab]   = useState('profile');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({ firstName:'', lastName:'', phone:'', address:'' });
  const [pwForm, setPwForm]   = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });

  useEffect(() => {
    authAPI.getProfile().then(r => {
      const u = r.data;
      setProfile({ firstName: u.firstName||'', lastName: u.lastName||'', phone: u.phone||'', address: u.address||'' });
    }).catch(()=>{});
  }, []);

  const saveProfile = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.updateProfile(profile);
      login(token, { ...authUser, firstName: data.firstName, lastName: data.lastName });
      toast.success('Profile updated!');
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  const savePassword = async e => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.updateProfile({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password updated!');
      setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' });
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">PROFILE</div>
          <div className="page-subtitle">Manage your account settings</div>
        </div>
      </div>

      <div style={{ display:'flex', gap:20, alignItems:'flex-start', flexWrap:'wrap' }}>
        {/* Left panel */}
        <div className="card" style={{ width:240, padding:24, textAlign:'center', flexShrink:0 }}>
          <div style={{ width:68, height:68, borderRadius:'50%', background:'var(--accent-dim)', border:'2px solid var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', fontSize:24, fontWeight:800, color:'var(--accent)' }}>
            {authUser?.firstName?.[0]}{authUser?.lastName?.[0]}
          </div>
          <div style={{ fontWeight:700, fontSize:16 }}>{authUser?.firstName} {authUser?.lastName}</div>
          <div style={{ color:'var(--text-muted)', fontSize:13, margin:'4px 0 10px' }}>@{authUser?.username}</div>
          <Badge status={authUser?.role} />
          <div style={{ marginTop:12, fontSize:12, color:'var(--text-muted)' }}>{authUser?.email}</div>
        </div>

        {/* Right panel */}
        <div className="card" style={{ flex:1, minWidth:280 }}>
          <div style={{ display:'flex', borderBottom:'1px solid var(--border)' }}>
            {[['profile','Profile',User],['password','Password',Lock]].map(([id,label,Icon]) => (
              <button key={id} onClick={() => setTab(id)} style={{ flex:1, padding:'13px 0', background:'none', color: tab===id ? 'var(--accent)' : 'var(--text-secondary)', fontWeight:600, fontSize:13.5, borderBottom: tab===id ? '2px solid var(--accent)' : '2px solid transparent', display:'flex', alignItems:'center', justifyContent:'center', gap:7, transition:'all 0.15s', cursor:'pointer' }}>
                <Icon size={14}/> {label}
              </button>
            ))}
          </div>
          <div style={{ padding:24 }}>
            {tab === 'profile' ? (
              <form onSubmit={saveProfile} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input className="form-input" value={profile.firstName} onChange={e=>setProfile({...profile,firstName:e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input className="form-input" value={profile.lastName} onChange={e=>setProfile({...profile,lastName:e.target.value})} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea className="form-textarea" value={profile.address} onChange={e=>setProfile({...profile,address:e.target.value})} rows={3} />
                </div>
                <button className="btn btn-primary" disabled={loading} style={{ alignSelf:'flex-start' }}>
                  {loading ? <Spinner/> : <><Save size={14}/>Save Changes</>}
                </button>
              </form>
            ) : (
              <form onSubmit={savePassword} style={{ display:'flex', flexDirection:'column', gap:14, maxWidth:360 }}>
                {[['currentPassword','Current Password'],['newPassword','New Password'],['confirmPassword','Confirm New Password']].map(([key,label]) => (
                  <div key={key} className="form-group">
                    <label className="form-label">{label}</label>
                    <input className="form-input" type="password" value={pwForm[key]} onChange={e=>setPwForm({...pwForm,[key]:e.target.value})} required />
                  </div>
                ))}
                <button className="btn btn-primary" disabled={loading} style={{ alignSelf:'flex-start' }}>
                  {loading ? <Spinner/> : <><Lock size={14}/>Update Password</>}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
