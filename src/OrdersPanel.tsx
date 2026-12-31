import React, { useEffect, useState } from 'react';
import { api, formatPrice } from './catalog';

const statuses = ['Working', 'Delivered', 'Canceled', 'Returned'] as const;
type Status = typeof statuses[number];
type Order = {
  id: string; createdAt: string; status: Status; total: number;
  customer: { name: string; phone: string; location: string; details: string };
  items: { name: string; variant: string; quantity: number; price: number }[];
};

export default function OrdersPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { setOrders((await api<{ orders: Order[] }>('/api/admin/orders')).orders); }
    catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function update(id: string, status: Status) {
    setSaving(id); setError('');
    try {
      const result = await api<{ orders: Order[] }>('/api/admin/orders', 'PUT', { id, status });
      setOrders(result.orders);
    } catch (err: any) { setError(err.message); }
    finally { setSaving(''); }
  }
  return <>
    <div className="admin-intro"><p className="admin-eyebrow">Crave management</p><h1>Orders</h1>
      <p>Review deliveries and update each order’s status.</p></div>
    <div className="admin-toolbar order-toolbar">
      <strong>{orders.length} orders</strong>
      <button className="admin-secondary" onClick={load} disabled={loading || Boolean(saving)}>Refresh orders</button>
    </div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    {loading ? <p>Loading orders…</p> : !orders.length ? <div className="admin-empty">No orders yet.</div> :
      <div className="admin-list">{orders.map(order => <article className="admin-order" key={order.id}>
        <div className="admin-order-head">
          <div><h2>{order.customer.name}</h2><p>{new Date(order.createdAt).toLocaleString()}</p>
            <small>Order {order.id}</small></div>
          <label className="admin-field"><span>Status</span>
            <select value={order.status} disabled={Boolean(saving)} onChange={e => void update(order.id, e.target.value as Status)}>
              {statuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </label>
        </div>
        <p>{order.customer.phone} · {order.customer.location}</p>
        {order.customer.details && <p>Notes · {order.customer.details}</p>}
        <ul>{order.items.map((item, i) => <li key={i}>{item.quantity} × {item.name} · {item.variant} <span>{formatPrice(item.price * item.quantity)}</span></li>)}</ul>
        <strong>Total · {formatPrice(order.total)}</strong>
      </article>)}</div>}
  </>;
}
