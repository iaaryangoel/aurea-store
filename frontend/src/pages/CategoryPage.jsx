import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';
import ProductCard from '../components/ProductCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState('-createdAt');
  const [max, setMax] = useState('');
  const [minRating, setMinRating] = useState('');

  useEffect(() => {
    const params = new URLSearchParams({ category: slug, sort });
    if (max) params.set('max', max);
    if (minRating) params.set('minRating', minRating);
    client.get(`/products?${params}`).then((r) => setProducts(r.data.items));
  }, [slug, sort, max, minRating]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl capitalize mb-6">{slug}</h1>
      <div className="flex gap-4 mb-6 flex-wrap">
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="border rounded px-3 py-2">
          <option value="-createdAt">Newest</option>
          <option value="price">Price ↑</option>
          <option value="-price">Price ↓</option>
          <option value="-rating">Top rated</option>
        </select>
        <input type="number" placeholder="Max price" value={max} onChange={(e) => setMax(e.target.value)} className="border rounded px-3 py-2 w-32" />
        <select value={minRating} onChange={(e) => setMinRating(e.target.value)} className="border rounded px-3 py-2">
          <option value="">All ratings</option>
          <option value="4">4★ & up</option>
          <option value="3">3★ & up</option>
        </select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      {products.length === 0 && <p className="text-neutral-500 mt-10">No products found.</p>}
    </div>
  );
}
