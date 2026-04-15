import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';

const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const token = params.get('token');
      const { data } = await api.post('/auth/reset-password', { token, newPassword: password });
      setMessage(data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <main className="container card">
      <h3>Reset Password</h3>
      <form onSubmit={submit} className="form-grid">
        <input type="password" placeholder="New password" required onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Reset Password</button>
      </form>
      <p>{message}</p>
    </main>
  );
};

export default ResetPasswordPage;
