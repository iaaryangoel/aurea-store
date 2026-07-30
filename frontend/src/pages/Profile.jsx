import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [password, setPassword] = useState('');

  const save = async (e) => {
    e.preventDefault();
    await updateProfile({ name, phone, ...(password && { password }) });
    setPassword(''); toast.success('Profile updated');
  };
  return (
    <form onSubmit={save} className="max-w-lg mx-auto px-4 py-10 space-y-4">
      <h1 className="font-display text-3xl mb-4">Profile</h1>
      <input value={user?.email} disabled className="w-full border rounded px-3 py-2 bg-neutral-100" />
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full border rounded px-3 py-2" />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="w-full border rounded px-3 py-2" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (optional)" className="w-full border rounded px-3 py-2" />
      <button className="bg-brand text-white px-6 py-2 rounded-full">Save</button>
    </form>
  );
}
