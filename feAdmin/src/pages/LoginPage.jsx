import { useState } from 'react';

export default function LoginPage({ onLogin }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) { setError('Vui lòng nhập đầy đủ thông tin'); return; }
    setLoading(true); setError('');
    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">🧸</div>
        <div className="login-title">ToyWorld Admin</div>
        <div className="login-sub">Quản trị hệ thống thương mại điện tử</div>

        {error && (
          <div style={{ background:'#fee2e2', color:'#991b1b', padding:'10px 14px', borderRadius:6, fontSize:13, marginBottom:16 }}>
            ❌ {error}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="admin@toyworld.vn"
            value={email} onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>
        <div className="form-group">
          <label className="form-label">Mật khẩu</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>
        <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'10px' }}
          onClick={handleSubmit} disabled={loading}>
          {loading ? '⏳ Đang đăng nhập...' : '🔑 Đăng nhập'}
        </button>
        <div style={{ marginTop:16, fontSize:12, color:'#9ca3af', textAlign:'center' }}>
          Demo: admin@toyworld.vn / admin123
        </div>
      </div>
    </div>
  );
}
