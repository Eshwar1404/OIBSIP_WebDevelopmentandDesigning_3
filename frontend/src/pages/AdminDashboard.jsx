import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api/client';

const socket = io(import.meta.env.VITE_API_URL.replace('/api', ''), { autoConnect: false });

const AdminDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: '', category: 'base', stock: 0, threshold: 20 });

  const fetchAll = async () => {
    const [inv, ord] = await Promise.all([api.get('/admin/inventory'), api.get('/admin/orders')]);
    setInventory(inv.data);
    setOrders(ord.data);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    socket.connect();
    socket.emit('join_admin_room');
    socket.on('admin_order_updated', (updated) => {
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? { ...o, ...updated } : o)));
    });

    return () => {
      socket.off('admin_order_updated');
      socket.disconnect();
    };
  }, []);

  const saveInventory = async (e) => {
    e.preventDefault();
    await api.post('/admin/inventory', {
      ...form,
      stock: Number(form.stock),
      threshold: Number(form.threshold)
    });
    setForm({ name: '', category: 'base', stock: 0, threshold: 20 });
    fetchAll();
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/orders/${id}/status`, { status });
    fetchAll();
  };

  return (
    <main className="container">
      <h3>Admin Dashboard</h3>

      <section className="card">
        <h4>Mini Inventory Management</h4>
        <form className="form-grid" onSubmit={saveInventory}>
          <input
            placeholder="Item name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="base">Base</option>
            <option value="sauce">Sauce</option>
            <option value="cheese">Cheese</option>
            <option value="veggie">Veggie</option>
            <option value="meat">Meat</option>
          </select>
          <input
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Threshold"
            value={form.threshold}
            onChange={(e) => setForm({ ...form, threshold: e.target.value })}
            required
          />
          <button type="submit">Save Inventory Item</button>
        </form>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Threshold</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((row) => (
              <tr key={row._id}>
                <td>{row.name}</td>
                <td>{row.category}</td>
                <td>{row.stock}</td>
                <td>{row.threshold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h4>Incoming Orders and Status Management</h4>
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Pizza</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{o.userId?.name || 'N/A'}</td>
                <td>{o.customPizza?.base + ' / ' + o.customPizza?.sauce}</td>
                <td>Rs. {o.amount}</td>
                <td>{o.status}</td>
                <td>
                  <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)}>
                    <option value="order_received">Order Received</option>
                    <option value="in_kitchen">In The Kitchen</option>
                    <option value="sent_to_delivery">Sent To Delivery</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminDashboard;
