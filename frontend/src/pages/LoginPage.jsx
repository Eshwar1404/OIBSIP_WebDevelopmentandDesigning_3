import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '', role: 'user' });
  const [message, setMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <main className="container card">
      <h3>Login</h3>
      <form onSubmit={submit} className="form-grid">
        <input placeholder="Email" type="email" required onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Password" type="password" required onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="user">User Login</option>
          <option value="admin">Admin Login</option>
        </select>
        <button type="submit">Login</button>
      </form>
      <p>{message}</p>
      <Link to="/forgot-password">Forgot Password?</Link>
    </main>
  );
};

export default LoginPage;
