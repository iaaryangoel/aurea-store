import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { client.get('/orders/mine').then((r) => setOrders(r.data)); }, []);
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl mb-6">My orders</h1>
      {orders.map((o) => (
        <Link key={o._id} to={`/orders/${o._id}`} className="block p-4 bg-white border rounded-xl mb-3">
          <div className="flex justify-between">
            <div>
              <p className="font-medium">Order #{o._id.slice(-8)}</p>
              <p className="text-sm text-neutral-500">{new Date(o.createdAt).toLocaleDateString()} — {o.items.length} items</p>
            </div>
            <div className="text-right">
              <p className="font-display text-lg">${o.total.toFixed(2)}</p>
              <span className="text-xs px-2 py-1 rounded bg-neutral-100 capitalize">{o.status}</span>
            </div>
          </div>
        </Link>
      ))}
      {orders.length === 0 && <p className="text-neutral-500">No orders yet.</p>}
    </div>
  );
}
