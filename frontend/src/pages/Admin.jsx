import { useEffect, useState } from 'react';
import { Routes, Route, Link, NavLink } from 'react-router-dom';
import client from '../api/client';
import toast from 'react-hot-toast';

function Dash() {
  const [stats, setStats] = useState({ orders: 0, users: 0, products: 0, revenue: 0 });
  useEffect(() => { (async () => {
    const [o, u, p] = await Promise.all([client.get('/orders/all'), client.get('/users'), client.get('/products?limit=1')]);
    setStats({ orders: o.data.length, users: u.data.length, products: p.data.total, revenue: o.data.reduce((s, x) => s + x.total, 0) });
  })(); }, []);
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[['Orders', stats.orders], ['Users', stats.users], ['Products', stats.products], ['Revenue', `$${stats.revenue.toFixed(2)}`]].map(([k, v]) => (
        <div key={k} className="p-6 bg-white rounded-xl border"><p className="text-sm text-neutral-500">{k}</p><p className="font-display text-3xl mt-2">{v}</p></div>
      ))}
    </div>
  );
}

function Products() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ title:'', slug:'', description:'', brand:'', category:'', price:0, stock:0, thumbnail:'' });
  const load = () => client.get('/products?limit=100').then((r) => setItems(r.data.items));
  useEffect(() => { load(); client.get('/categories').then((r) => setCats(r.data)); }, []);

  const create = async (e) => {
    e.preventDefault();
    try { await client.post('/products', { ...form, images: [form.thumbnail] }); toast.success('Created'); load();
      setForm({ title:'', slug:'', description:'', brand:'', category:'', price:0, stock:0, thumbnail:'' });
    } catch (er) { toast.error(er.response?.data?.message); }
  };
  const del = async (id) => { if (!confirm('Delete?')) return; await client.delete(`/products/${id}`); load(); };

  return (
    <div>
      <form onSubmit={create} className="p-4 bg-white border rounded-xl mb-6 grid grid-cols-2 gap-2">
        {['title','slug','brand','thumbnail'].map((k) => <input key={k} required placeholder={k} value={form[k]} onChange={(e) => setForm({...form, [k]:e.target.value})} className="border rounded px-2 py-1" />)}
        <input type="number" placeholder="price" value={form.price} onChange={(e) => setForm({...form, price:+e.target.value})} className="border rounded px-2 py-1" />
        <input type="number" placeholder="stock" value={form.stock} onChange={(e) => setForm({...form, stock:+e.target.value})} className="border rounded px-2 py-1" />
        <select required value={form.category} onChange={(e) => setForm({...form, category:e.target.value})} className="border rounded px-2 py-1 col-span-2">
          <option value="">Category…</option>
          {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <textarea placeholder="description" value={form.description} onChange={(e) => setForm({...form, description:e.target.value})} className="border rounded px-2 py-1 col-span-2" />
        <button className="col-span-2 bg-brand text-white py-2 rounded">Create product</button>
      </form>
      <table className="w-full text-sm bg-white border rounded-xl overflow-hidden">
        <thead className="bg-neutral-50"><tr><th className="text-left p-2">Title</th><th>Price</th><th>Stock</th><th></th></tr></thead>
        <tbody>{items.map((p) => (
          <tr key={p._id} className="border-t"><td className="p-2">{p.title}</td><td>${p.price}</td><td>{p.stock}</td>
            <td><button onClick={() => del(p._id)} className="text-red-500">Delete</button></td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const load = () => client.get('/orders/all').then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);
  const setStatus = async (id, status) => { await client.put(`/orders/${id}/status`, { status }); load(); };
  return (
    <table className="w-full text-sm bg-white border rounded-xl overflow-hidden">
      <thead className="bg-neutral-50"><tr><th className="p-2 text-left">Order</th><th>User</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>{orders.map((o) => (
        <tr key={o._id} className="border-t">
          <td className="p-2">#{o._id.slice(-8)}</td>
          <td>{o.user?.email}</td>
          <td>${o.total.toFixed(2)}</td>
          <td>
            <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)} className="border rounded px-2 py-1">
              {['pending','confirmed','shipped','delivered','cancelled'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function Users() {
  const [users, setUsers] = useState([]);
  const load = () => client.get('/users').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);
  return (
    <table className="w-full text-sm bg-white border rounded-xl overflow-hidden">
      <thead className="bg-neutral-50"><tr><th className="p-2 text-left">Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
      <tbody>{users.map((u) => (
        <tr key={u._id} className="border-t">
          <td className="p-2">{u.name}</td><td>{u.email}</td><td>{u.role}</td>
          <td><button onClick={async () => { await client.put(`/users/${u._id}/block`); load(); }} className="text-red-500">{u.blocked ? 'Unblock' : 'Block'}</button></td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function Coupons() {
  const [items, setItems] = useState([]);
  const [f, setF] = useState({ code:'', type:'percent', value:10, minPurchase:0 });
  const load = () => client.get('/coupons').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const create = async (e) => { e.preventDefault(); await client.post('/coupons', f); load(); };
  return (
    <div>
      <form onSubmit={create} className="p-4 bg-white border rounded-xl mb-4 grid grid-cols-4 gap-2">
        <input required placeholder="CODE" value={f.code} onChange={(e) => setF({...f, code:e.target.value})} className="border rounded px-2 py-1" />
        <select value={f.type} onChange={(e) => setF({...f, type:e.target.value})} className="border rounded px-2 py-1"><option value="percent">%</option><option value="flat">flat</option></select>
        <input type="number" value={f.value} onChange={(e) => setF({...f, value:+e.target.value})} className="border rounded px-2 py-1" />
        <button className="bg-brand text-white rounded">Create</button>
      </form>
      <ul className="bg-white border rounded-xl divide-y">{items.map((c) => <li key={c._id} className="p-3 flex justify-between"><span>{c.code} — {c.type} {c.value}</span></li>)}</ul>
    </div>
  );
}

export default function Admin() {
  const tabs = [['','Dashboard'],['products','Products'],['orders','Orders'],['users','Users'],['coupons','Coupons']];
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl mb-6">Admin</h1>
      <nav className="flex gap-2 mb-6 border-b">
        {tabs.map(([p, l]) => (
          <NavLink key={p} to={`/admin/${p}`} end className={({isActive}) => `px-4 py-2 ${isActive ? 'border-b-2 border-brand font-medium' : 'text-neutral-500'}`}>{l}</NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<Dash />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="users" element={<Users />} />
        <Route path="coupons" element={<Coupons />} />
      </Routes>
    </div>
  );
}
