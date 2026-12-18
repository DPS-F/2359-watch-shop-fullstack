import { useState } from 'react';
import Dashboard from './components/Dashboard';
import Login from './components/Login';

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('editor-token') || '');
  return token ? (
    <Dashboard
      token={token}
      onLogout={() => {
        sessionStorage.removeItem('editor-token');
        setToken('');
      }}
    />
  ) : (
    <Login
      onLogin={(value) => {
        sessionStorage.setItem('editor-token', value);
        setToken(value);
      }}
    />
  );
}
