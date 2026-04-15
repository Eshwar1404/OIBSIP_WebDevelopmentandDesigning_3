import { useState } from 'react';
import api from '../api/client';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/auth/forgot-password', { email });
    setMessage(data.message);
  };

  return (
    <main className="container card">
      <h3>Forgot Password</h3>
      <form onSubmit={submit} className="form-grid">
        <input type="email" placeholder="Your registered email" required onChange={(e) => setEmail(e.target.value)} />
        <button type="submit">Send Reset Link</button>
      </form>
      <p>{message}</p>
    </main>
  );
};

export default ForgotPasswordPage;
