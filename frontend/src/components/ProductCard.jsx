import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ p }) {
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  return (
    <div className="group bg-white rounded-2xl overflow-hidden border hover:shadow-lg transition">
      <Link to={`/product/${p.slug}`} className="block relative aspect-square overflow-hidden bg-neutral-100">
        <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
        <button onClick={(e) => { e.preventDefault(); toggle(p._id); }}
          className={`absolute top-3 right-3 p-2 rounded-full bg-white/90 ${has(p._id) ? 'text-red-500' : 'text-neutral-400'}`}>
          <FiHeart fill={has(p._id) ? 'currentColor' : 'none'} />
        </button>
      </Link>
      <div className="p-4">
        <p className="text-xs text-neutral-400 uppercase">{p.brand}</p>
        <Link to={`/product/${p.slug}`} className="font-medium line-clamp-1">{p.title}</Link>
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="font-display text-lg">₹{p.price}</span>
            {p.comparePrice && <span className="text-sm text-neutral-400 line-through ml-2">₹{p.comparePrice}</span>}
          </div>
          <button onClick={() => add(p._id)} className="p-2 rounded-full bg-brand text-white hover:bg-brand-accent transition"><FiShoppingCart size={16} /></button>
        </div>
      </div>
    </div>
  );
}
