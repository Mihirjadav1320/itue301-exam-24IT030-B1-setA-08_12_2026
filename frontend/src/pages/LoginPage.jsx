import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

const EMAIL_KEY = 'swiftparcel_saved_email';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const savedEmail = localStorage.getItem(EMAIL_KEY) || '';
  const [form, setForm] = useState({ name: '', email: savedEmail, password: '', phone: '' });
  const [remember, setRemember] = useState(Boolean(savedEmail));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await apiFetch('/auth/register', { method: 'POST', body: form });
      }
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email: form.email, password: form.password },
      });

      if (remember) localStorage.setItem(EMAIL_KEY, form.email);
      else localStorage.removeItem(EMAIL_KEY);

      login(data.customer, data.token);
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.errors ? err.errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page narrow">
      <h2>{mode === 'login' ? 'Login' : 'Create account'}</h2>
      <form onSubmit={handleSubmit} className="form" autoComplete="on">
        {mode === 'register' && (
          <>
            <input name="name" placeholder="Name" autoComplete="name" value={form.name} onChange={onChange} required />
            <input name="phone" placeholder="Phone" autoComplete="tel" value={form.phone} onChange={onChange} />
          </>
        )}
        <input
          id="email"
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="username"
          value={form.email}
          onChange={onChange}
          required
        />
        <input
          id="password"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={form.password}
          onChange={onChange}
          required
        />
        <label className="remember">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember my email
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register & Login'}
        </button>
      </form>
      <p className="muted">
        {mode === 'login' ? 'New customer?' : 'Already registered?'}{' '}
        <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === 'login' ? 'register' : 'login'); }}>
          {mode === 'login' ? 'Register' : 'Login'}
        </a>
      </p>
    </div>
  );
}