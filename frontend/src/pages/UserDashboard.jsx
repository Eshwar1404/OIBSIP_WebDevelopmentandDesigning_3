import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const socket = io(import.meta.env.VITE_API_URL.replace('/api', ''), { autoConnect: false });

const UserDashboard = () => {
  const { user } = useAuth();
  const [varieties, setVarieties] = useState([]);
  const [options, setOptions] = useState({ base: [], sauce: [], cheese: [], veggie: [], meat: [] });
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  const [builder, setBuilder] = useState({
    base: '',
    sauce: '',
    cheese: '',
    veggies: [],
    meat: []
  });

  const amount = useMemo(() => {
    let total = 299;
    total += builder.veggies.length * 20;
    total += builder.meat.length * 40;
    return total;
  }, [builder]);

  useEffect(() => {
    const init = async () => {
      const [v, o, myOrders] = await Promise.all([
        api.get('/pizza/varieties'),
        api.get('/pizza/customization-options'),
        api.get('/orders/my')
      ]);

      setVarieties(v.data);
      setOptions(o.data);
      setOrders(myOrders.data);
      setBuilder((prev) => ({
        ...prev,
        base: o.data.base[0]?.name || '',
        sauce: o.data.sauce[0]?.name || '',
        cheese: o.data.cheese[0]?.name || ''
      }));
    };

    init();
  }, []);

  useEffect(() => {
    socket.connect();
    socket.emit('join_user_room', user.id || user._id);
    socket.on('order_status_updated', (updated) => {
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
    });

    return () => {
      socket.off('order_status_updated');
      socket.disconnect();
    };
  }, [user]);

  const toggleArraySelection = (field, value) => {
    setBuilder((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((x) => x !== value)
        : [...prev[field], value]
    }));
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleCheckout = async () => {
    setMessage('');

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setMessage('Failed to load Razorpay SDK');
      return;
    }

    const { data: orderData } = await api.post('/orders/payment/create-order', { amount });

    const optionsConfig = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Pizza App',
      description: 'Custom Pizza Order',
      order_id: orderData.id,
      handler: async (response) => {
        try {
          const { data } = await api.post('/orders/place', {
            customPizza: builder,
            amount,
            payment: response
          });
          setOrders((prev) => [data, ...prev]);
          setMessage('Payment success and order confirmed.');
        } catch (error) {
          setMessage(error.response?.data?.message || 'Order creation failed');
        }
      },
      prefill: {
        name: user.name,
        email: user.email
      },
      theme: { color: '#f97316' }
    };

    const rzp = new window.Razorpay(optionsConfig);
    rzp.open();
  };

  return (
    <main className="container">
      <h3>User Dashboard</h3>
      <section className="card">
        <h4>Available Pizza Varieties</h4>
        <ul>
          {varieties.map((v) => (
            <li key={v._id}>{v.name} - Rs. {v.price}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h4>Build Custom Pizza</h4>

        <label>Choose Base (5 options)</label>
        <select value={builder.base} onChange={(e) => setBuilder({ ...builder, base: e.target.value })}>
          {options.base.map((x) => (
            <option key={x._id} value={x.name}>
              {x.name}
            </option>
          ))}
        </select>

        <label>Choose Sauce (5 options)</label>
        <select value={builder.sauce} onChange={(e) => setBuilder({ ...builder, sauce: e.target.value })}>
          {options.sauce.map((x) => (
            <option key={x._id} value={x.name}>
              {x.name}
            </option>
          ))}
        </select>

        <label>Select Cheese Type</label>
        <select value={builder.cheese} onChange={(e) => setBuilder({ ...builder, cheese: e.target.value })}>
          {options.cheese.map((x) => (
            <option key={x._id} value={x.name}>
              {x.name}
            </option>
          ))}
        </select>

        <label>Veggies</label>
        <div className="chips">
          {options.veggie.map((x) => (
            <button
              key={x._id}
              className={builder.veggies.includes(x.name) ? 'chip active' : 'chip'}
              onClick={() => toggleArraySelection('veggies', x.name)}
              type="button"
            >
              {x.name}
            </button>
          ))}
        </div>

        <label>Meat (optional)</label>
        <div className="chips">
          {options.meat.map((x) => (
            <button
              key={x._id}
              className={builder.meat.includes(x.name) ? 'chip active' : 'chip'}
              onClick={() => toggleArraySelection('meat', x.name)}
              type="button"
            >
              {x.name}
            </button>
          ))}
        </div>

        <p>Total: Rs. {amount}</p>
        <button onClick={handleCheckout}>Pay with Razorpay (Test Mode)</button>
        <p>{message}</p>
      </section>

      <section className="card">
        <h4>My Orders</h4>
        <ul>
          {orders.map((o) => (
            <li key={o._id}>
              {o.customPizza.base} / {o.customPizza.sauce} / {o.customPizza.cheese} - Rs. {o.amount} - Status:{' '}
              <b>{o.status}</b>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};

export default UserDashboard;
