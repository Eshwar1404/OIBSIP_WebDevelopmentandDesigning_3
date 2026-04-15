import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';

const VerifyEmailPage = () => {
  const [params] = useSearchParams();
  const [message, setMessage] = useState('Verifying...');

  useEffect(() => {
    const token = params.get('token');
    if (!token) {
      setMessage('Missing token');
      return;
    }

    api
      .get(`/auth/verify-email?token=${token}`)
      .then((res) => setMessage(res.data.message))
      .catch((e) => setMessage(e.response?.data?.message || 'Verification failed'));
  }, [params]);

  return (
    <main className="container card">
      <h3>Email Verification</h3>
      <p>{message}</p>
    </main>
  );
};

export default VerifyEmailPage;
