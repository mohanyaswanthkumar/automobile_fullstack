import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound, Lock, Eye, EyeOff, CheckCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { forgotPasswordAPI } from '../../api/services';
import { Spinner, errMsg } from '../../components/common';

// Steps: 1 = enter email, 2 = enter OTP, 3 = new password, 4 = success
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step,     setStep]     = useState(1);
  const [email,    setEmail]    = useState('');
  const [otp,      setOtp]      = useState(['','','','']);
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [resending,setResending]= useState(false);

  /* ─── Step 1: send OTP ─── */
  const handleSendOtp = async e => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await forgotPasswordAPI.sendOtp(email.trim());
      toast.success('OTP sent! Check your email.');
      setStep(2);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  /* ─── Step 2: verify OTP ─── */
  const handleVerifyOtp = async e => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 4) { toast.error('Enter the 4-digit OTP'); return; }
    setLoading(true);
    try {
      await forgotPasswordAPI.verifyOtp(email.trim(), code);
      toast.success('OTP verified!');
      setStep(3);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  /* ─── Resend OTP ─── */
  const handleResend = async () => {
    setResending(true);
    try {
      await forgotPasswordAPI.sendOtp(email.trim());
      setOtp(['','','','']);
      toast.success('New OTP sent!');
    } catch(err) { toast.error(errMsg(err)); }
    finally { setResending(false); }
  };

  /* ─── Step 3: reset password ─── */
  const handleReset = async e => {
    e.preventDefault();
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await forgotPasswordAPI.resetPassword(email.trim(), otp.join(''), password);
      setStep(4);
    } catch(err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  };

  /* ─── OTP input box handler ─── */
  const handleOtpChange = (idx, val) => {
    if (!/^\d*$/.test(val)) return; // digits only
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    // Auto-focus next box
    if (val && idx < 3) {
      document.getElementById(`otp-${idx+1}`)?.focus();
    }
  };
  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx-1}`)?.focus();
    }
  };
  const handleOtpPaste = e => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,4);
    if (pasted.length === 4) {
      setOtp(pasted.split(''));
      document.getElementById('otp-3')?.focus();
    }
    e.preventDefault();
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 420 }}>

        {/* Logo */}
        <div className="auth-logo">
          <span style={{ fontFamily:'var(--font-display)', fontSize:28, letterSpacing:2, color:'var(--accent)' }}>AUTO</span>
          <span style={{ fontFamily:'var(--font-display)', fontSize:28, letterSpacing:2 }}>VAULT</span>
        </div>

        {/* Step progress */}
        {step < 4 && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:0, marginBottom:28 }}>
            {[1,2,3].map((s,i) => (
              <div key={s} style={{ display:'flex', alignItems:'center' }}>
                <div style={{
                  width:28, height:28, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:12, fontWeight:700,
                  background: step >= s ? 'var(--accent)' : 'var(--bg-elevated)',
                  color:      step >= s ? '#000' : 'var(--text-muted)',
                  border:     step === s ? '2px solid var(--accent)' : '2px solid var(--border)',
                  transition: 'all 0.3s',
                }}>{s}</div>
                {i < 2 && <div style={{ width:40, height:2, background: step > s ? 'var(--accent)' : 'var(--border)', transition:'all 0.3s' }}/>}
              </div>
            ))}
          </div>
        )}

        {/* ── STEP 1: Email ── */}
        {step === 1 && (
          <>
            <div className="auth-title">Forgot Password</div>
            <div className="auth-subtitle">Enter your registered email to receive an OTP</div>
            <form onSubmit={handleSendOtp}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-wrap">
                  <input className="form-input" type="email" placeholder="you@example.com"
                    value={email} onChange={e => setEmail(e.target.value)} required autoFocus/>
                  <Mail size={15} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)', pointerEvents:'none' }}/>
                </div>
              </div>
              <button className="btn btn-primary btn-lg btn-block" disabled={loading} style={{ marginTop:8 }}>
                {loading ? <Spinner/> : <><Mail size={15}/> Send OTP</>}
              </button>
            </form>
            <div className="auth-footer">
              <Link to="/login"><ArrowLeft size={13} style={{ marginRight:4 }}/>Back to Login</Link>
            </div>
          </>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 2 && (
          <>
            <div className="auth-title">Enter OTP</div>
            <div className="auth-subtitle">
              We sent a 4-digit OTP to<br/>
              <strong style={{ color:'var(--accent)' }}>{email}</strong>
            </div>
            <form onSubmit={handleVerifyOtp}>
              {/* OTP boxes */}
              <div style={{ display:'flex', gap:12, justifyContent:'center', margin:'24px 0' }} onPaste={handleOtpPaste}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(idx, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(idx, e)}
                    style={{
                      width:56, height:64, textAlign:'center',
                      fontSize:28, fontWeight:700, fontFamily:'var(--font-display)',
                      background:'var(--bg-elevated)', border:`2px solid ${digit ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius:10, color:'var(--text-primary)', outline:'none',
                      transition:'all 0.2s', caretColor:'var(--accent)',
                    }}
                  />
                ))}
              </div>
              <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
                {loading ? <Spinner/> : <><KeyRound size={15}/> Verify OTP</>}
              </button>
            </form>
            <div style={{ textAlign:'center', marginTop:16, fontSize:13, color:'var(--text-muted)' }}>
              Didn't receive it?{' '}
              <button onClick={handleResend} disabled={resending}
                style={{ background:'none', color:'var(--accent)', fontWeight:600, cursor:'pointer', fontSize:13 }}>
                {resending ? <><RefreshCw size={12}/> Sending…</> : 'Resend OTP'}
              </button>
            </div>
            <div className="auth-footer">
              <span onClick={() => setStep(1)} style={{ cursor:'pointer', color:'var(--accent)' }}>
                <ArrowLeft size={13} style={{ marginRight:4 }}/>Change Email
              </span>
            </div>
          </>
        )}

        {/* ── STEP 3: New Password ── */}
        {step === 3 && (
          <>
            <div className="auth-title">New Password</div>
            <div className="auth-subtitle">Choose a strong password for your account</div>
            <form onSubmit={handleReset}>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div className="input-wrap">
                  <input className="form-input" type={showPw ? 'text' : 'password'}
                    placeholder="Min 6 characters" value={password}
                    onChange={e => setPassword(e.target.value)} required autoFocus/>
                  <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}>
                    {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                  </button>
                </div>
                {/* strength bar */}
                {password.length > 0 && (
                  <div style={{ marginTop:6 }}>
                    <div style={{ height:4, borderRadius:2, background:'var(--border)', overflow:'hidden' }}>
                      <div style={{
                        height:'100%', borderRadius:2, transition:'all 0.3s',
                        width: password.length < 6 ? '25%' : password.length < 8 ? '50%' : password.length < 10 ? '75%' : '100%',
                        background: password.length < 6 ? 'var(--danger)' : password.length < 8 ? 'var(--warning)' : password.length < 10 ? 'var(--info)' : 'var(--success)',
                      }}/>
                    </div>
                    <span style={{ fontSize:11, color:'var(--text-muted)', marginTop:3, display:'block' }}>
                      {password.length < 6 ? 'Too short' : password.length < 8 ? 'Weak' : password.length < 10 ? 'Good' : 'Strong'}
                    </span>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <div className="input-wrap">
                  <input className="form-input" type={showPw ? 'text' : 'password'}
                    placeholder="Repeat password" value={confirm}
                    onChange={e => setConfirm(e.target.value)} required/>
                  <Lock size={15} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color: confirm && confirm===password ? 'var(--success)' : 'var(--text-muted)', pointerEvents:'none' }}/>
                </div>
                {confirm && confirm !== password && (
                  <span style={{ fontSize:12, color:'var(--danger)', marginTop:3, display:'block' }}>Passwords do not match</span>
                )}
              </div>
              <button className="btn btn-primary btn-lg btn-block"
                disabled={loading || password !== confirm || password.length < 6} style={{ marginTop:8 }}>
                {loading ? <Spinner/> : <><Lock size={15}/> Reset Password</>}
              </button>
            </form>
          </>
        )}

        {/* ── STEP 4: Success ── */}
        {step === 4 && (
          <div style={{ textAlign:'center', padding:'20px 0' }}>
            <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(34,197,94,0.15)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
              <CheckCircle size={40} style={{ color:'var(--success)' }}/>
            </div>
            <div className="auth-title">Password Reset!</div>
            <div className="auth-subtitle" style={{ marginBottom:28 }}>
              Your password has been reset successfully.<br/>You can now log in with your new password.
            </div>
            <button className="btn btn-primary btn-lg btn-block" onClick={() => navigate('/login')}>
              Go to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}