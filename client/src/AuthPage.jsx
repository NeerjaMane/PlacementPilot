import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './app/AuthContext.jsx';

function getErrorMessage(error) {
  return error.response?.data?.message || 'We could not complete that request. Please try again.';
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">PlacementPilot</p>
        <h1 id="auth-title">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="intro">{isRegister ? 'Start organizing your placement journey.' : 'Sign in to continue your placement journey.'}</p>
        <form onSubmit={submit}>
          {isRegister && <label className="field"><span>Full name</span><input name="name" value={form.name} onChange={updateField} autoComplete="name" minLength="2" maxLength="80" required /></label>}
          <label className="field"><span>Email</span><input name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength="254" required /></label>
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" value={form.password} onChange={updateField} autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? '8' : undefined} maxLength="72" required />
            {isRegister && <small>Use at least 8 characters.</small>}
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to PlacementPilot?'}{' '}<Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      </section>
    </main>
  );
}
