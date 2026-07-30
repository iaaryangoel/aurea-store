import { createContext, useContext, useEffect, useState } from 'react';
import client from '../api/client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const Ctx = createContext(null);
export const useWishlist = () => useContext(Ctx);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'customer') { setProducts([]); return; }
    client.get('/wishlist').then((r) => setProducts(r.data.products || []));
  }, [user]);

  const toggle = async (id) => {
    if (!user) return toast.error('Please sign in');
    if (user.role !== 'customer') return toast.error('Seller accounts can\'t save wishlist items — use a customer account.');
    const { data } = await client.post(`/wishlist/${id}`);
    setProducts(data.products);
  };
  const has = (id) => products.some((p) => p._id === id);
  return <Ctx.Provider value={{ products, toggle, has }}>{children}</Ctx.Provider>;
}
