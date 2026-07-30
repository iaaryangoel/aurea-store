import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import client from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [products, setProducts] = useState([]);
  useEffect(() => { client.get(`/products?q=${encodeURIComponent(q)}`).then((r) => setProducts(r.data.items)); }, [q]);
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-6">Search: "{q}"</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      {products.length === 0 && <p className="text-neutral-500">No results.</p>}
    </div>
  );
}
