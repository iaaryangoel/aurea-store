import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await login(email, password);
      nav(u.role === 'seller' ? '/seller' : u.role === 'admin' ? '/admin' : '/');
    } catch (er) { toast.error(er.response?.data?.message || 'Failed'); }
  };
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto px-4 py-16 space-y-4">
      <h1 className="font-display text-3xl">Sign in</h1>
      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full border rounded px-3 py-2" />
      <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full border rounded px-3 py-2" />
      <button className="w-full bg-brand text-white py-3 rounded-full">Sign in</button>
      <p className="text-sm text-center">No account? <Link to="/register" className="text-brand-accent underline">Register</Link></p>
    </form>
  );
}
