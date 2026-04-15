import { useState } from 'react';
import api from '../api/client';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const { data } = await api.post('/auth/register', form);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <main className="container card">
      <h3>Register</h3>
      <form onSubmit={submit} className="form-grid">
        <input placeholder="Name" required onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Email" type="email" required onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Password" type="password" required onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="user">Register as User</option>
          <option value="admin">Register as Admin</option>
        </select>
        <button type="submit">Create Account</button>
      </form>
      <p>{message}</p>
    </main>
  );
};

export default RegisterPage;
