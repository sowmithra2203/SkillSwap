import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  var emailState = useState('');
  var email = emailState[0];
  var setEmail = emailState[1];

  var passwordState = useState('');
  var password = passwordState[0];
  var setPassword = passwordState[1];

  var errorState = useState('');
  var error = errorState[0];
  var setError = errorState[1];

  var loadingState = useState(false);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var auth = useAuth();
  var navigate = useNavigate();

  function handleSubmit() {
    if (!email || !password) { setError('Please fill all fields'); return; }
    setLoading(true);
    setError('');
    auth.login(email, password)
      .then(function() { navigate('/dashboard'); })
      .catch(function(e) {
        setError(e.response && e.response.data ? e.response.data.msg : 'Login failed');
        setLoading(false);
      });
  }

  var inputStyle = {
    width: '100%', background: '#f8f9fc',
    border: '1px solid #e2e8f0', color: '#0f172a',
    borderRadius: '10px', padding: '0.85rem 1rem',
    fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'sans-serif',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '2.5rem', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
        <h1 style={{ color: '#0f172a', fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.25rem' }}>Welcome back</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '0 0 2rem' }}>Sign in to SkillSwap</p>

        {error ? <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '0.75rem', color: '#dc2626', fontSize: '0.85rem', marginBottom: '1.25rem' }}>{error}</div> : null}

        <label style={{ color: '#64748b', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
        <input style={inputStyle} type="email" value={email} onChange={function(e) { setEmail(e.target.value); }} placeholder="you@example.com" />

        <div style={{ marginTop: '1rem' }}>
          <label style={{ color: '#64748b', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
          <input style={inputStyle} type="password" value={password} onChange={function(e) { setPassword(e.target.value); }} placeholder="••••••••"
            onKeyDown={function(e) { if (e.key === 'Enter') handleSubmit(); }}
          />
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', background: '#0f172a', color: 'white', border: 'none', padding: '0.9rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', marginTop: '1.5rem', opacity: loading ? 0.7 : 1, fontFamily: 'sans-serif' }}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', marginTop: '1.5rem' }}>
          No account? <Link to="/register" style={{ color: '#0f172a', fontWeight: 700, textDecoration: 'none' }}>Register</Link>
        </p>
      </div>
    </div>
  );
}