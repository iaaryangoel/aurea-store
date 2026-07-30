import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Books', 'Grocery', 'Toys', 'Automotive', 'Other'];

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [role, setRole] = useState('customer');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [s, setS] = useState({
    companyName: '', companyCategory: 'Electronics', companyDescription: '',
    companyPhone: '', companyEmail: '', companyWebsite: '',
    address: { line1: '', line2: '', city: '', state: '', postalCode: '', country: '' },
  });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...f, role };
      if (role === 'seller') payload.sellerProfile = s;
      const data = await register(payload);
      toast.success('Account created');
      nav(data.role === 'seller' ? '/seller' : '/');
    } catch (er) { toast.error(er.response?.data?.message || 'Failed'); }
  };

  const input = (v, on, ph, extra = {}) => (
    <input required value={v} onChange={(e) => on(e.target.value)} placeholder={ph} className="w-full border rounded px-3 py-2" {...extra} />
  );

  return (
    <form onSubmit={submit} className="max-w-lg mx-auto px-4 py-12 space-y-4">
      <h1 className="font-display text-3xl">Create account</h1>

      <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 rounded-full">
        {[['customer', 'Register as Customer'], ['seller', 'Register as Seller']].map(([v, label]) => (
          <button type="button" key={v} onClick={() => setRole(v)}
            className={`py-2 rounded-full text-sm font-medium transition ${role === v ? 'bg-white shadow' : 'text-neutral-600'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-medium text-neutral-700">Account details</h2>
        {input(f.name, (v) => setF({ ...f, name: v }), 'Full name')}
        {input(f.email, (v) => setF({ ...f, email: v }), 'Email', { type: 'email' })}
        {input(f.password, (v) => setF({ ...f, password: v }), 'Password (min 6)', { type: 'password', minLength: 6 })}
      </div>

      {role === 'seller' && (
        <div className="space-y-3 pt-3 border-t">
          <h2 className="font-medium text-neutral-700">Company details</h2>
          {input(s.companyName, (v) => setS({ ...s, companyName: v }), 'Company name')}
          <select required value={s.companyCategory} onChange={(e) => setS({ ...s, companyCategory: e.target.value })}
            className="w-full border rounded px-3 py-2">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <textarea value={s.companyDescription} onChange={(e) => setS({ ...s, companyDescription: e.target.value })}
            placeholder="Short company description" className="w-full border rounded px-3 py-2" />
          <div className="grid grid-cols-2 gap-2">
            <input value={s.companyPhone} onChange={(e) => setS({ ...s, companyPhone: e.target.value })} placeholder="Company phone" className="border rounded px-3 py-2" />
            <input value={s.companyEmail} onChange={(e) => setS({ ...s, companyEmail: e.target.value })} placeholder="Company email" type="email" className="border rounded px-3 py-2" />
          </div>
          <input value={s.companyWebsite} onChange={(e) => setS({ ...s, companyWebsite: e.target.value })} placeholder="Website (optional)" className="w-full border rounded px-3 py-2" />

          <h2 className="font-medium text-neutral-700 pt-2">Company address</h2>
          {input(s.address.line1, (v) => setS({ ...s, address: { ...s.address, line1: v } }), 'Address line 1')}
          <input value={s.address.line2} onChange={(e) => setS({ ...s, address: { ...s.address, line2: e.target.value } })} placeholder="Address line 2 (optional)" className="w-full border rounded px-3 py-2" />
          <div className="grid grid-cols-2 gap-2">
            {input(s.address.city, (v) => setS({ ...s, address: { ...s.address, city: v } }), 'City')}
            <input value={s.address.state} onChange={(e) => setS({ ...s, address: { ...s.address, state: e.target.value } })} placeholder="State / Region" className="border rounded px-3 py-2" />
            <input value={s.address.postalCode} onChange={(e) => setS({ ...s, address: { ...s.address, postalCode: e.target.value } })} placeholder="Postal code" className="border rounded px-3 py-2" />
            {input(s.address.country, (v) => setS({ ...s, address: { ...s.address, country: v } }), 'Country')}
          </div>
        </div>
      )}

      <button className="w-full bg-brand text-white py-3 rounded-full">
        {role === 'seller' ? 'Create seller account' : 'Create customer account'}
      </button>
      <p className="text-sm text-center">Have an account? <Link to="/login" className="text-brand-accent underline">Sign in</Link></p>
    </form>
  );
}
