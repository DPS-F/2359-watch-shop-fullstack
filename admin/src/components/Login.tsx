import { useState, type FormEvent } from 'react';
import { api, errorText } from '../api';

export default function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/editor', { token: token.trim() });
      onLogin(token.trim());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <div className="login-card">
        <div className="logo">
          23<span>:</span>59
        </div>
        <span className="eyebrow">WATCH STUDIO / BACK OFFICE</span>
        <h1>Вход редактора</h1>
        <p>Введите ключ доступа, настроенный на сервере.</p>
        <form onSubmit={submit}>
          <label>
            Ключ редактора
            <input
              autoFocus
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </label>
          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          <button disabled={busy} className="primary">
            {busy ? 'Проверяем…' : 'Войти →'}
          </button>
        </form>
      </div>
    </main>
  );
}
