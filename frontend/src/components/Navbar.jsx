import { Link, useNavigate } from "react-router-dom";
import {
  FiShoppingCart,
  FiHeart,
  FiUser,
  FiSearch,
  FiLogOut,
  FiPackage,
  FiShield,
  FiGrid,
  FiMessageCircle,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const search = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/search?q=${encodeURIComponent(q)}`);
  };

  const isSeller = user?.role === "seller";
  const isAdmin = user?.role === "admin";
  const canShop = !user || user.role === "customer";

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center">
        <Link to="/" className="font-display text-2xl font-bold">
          Aurea
        </Link>
        <form onSubmit={search} className="flex-1 max-w-xl mx-8 relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            className="w-full pl-10 pr-4 py-2 rounded-full border border-neutral-200 bg-neutral-50 focus:outline-none focus:border-brand-accent"
          />
        </form>
        <nav className="ml-auto flex items-center gap-4">
          {canShop && (
            <>
              <Link to="/wishlist" className="p-2">
                <FiHeart size={20} />
              </Link>
              <Link to="/cart" className="p-2 relative">
                <FiShoppingCart size={20} />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {count}
                  </span>
                )}
              </Link>
            </>
          )}
          {isSeller && (
            <Link
              to="/seller"
              className="text-sm px-3 py-2 rounded-full bg-neutral-900 text-white flex items-center gap-2"
            >
              <FiGrid /> Seller
            </Link>
          )}
          {user ? (
            <div className="relative group">
              <button className="p-2 flex items-center gap-2">
                <FiUser size={20} />
                <span className="hidden sm:inline text-sm">
                  {user.name?.split(" ")[0]}
                </span>
              </button>
              <div
                className="absolute mt-1 right-0 top-full w-52 bg-white border rounded-lg shadow-lg
                opacity-0 invisible
                group-hover:opacity-100 group-hover:visible
                transition-all duration-200"
              >
                <div className="px-4 py-2 text-xs uppercase text-neutral-400 border-b">
                  {user.role} account
                </div>
                <Link
                  to="/profile"
                  className="block px-4 py-2 hover:bg-neutral-50"
                >
                  Profile
                </Link>
                {canShop && (
                  <Link
                    to="/orders"
                    className="block px-4 py-2 hover:bg-neutral-50"
                  >
                    <FiPackage className="inline mr-2" />
                    My Orders
                  </Link>
                )}
                {canShop && (
                  <Link
                    to="/chats"
                    className="block px-4 py-2 hover:bg-neutral-50"
                  >
                    <FiMessageCircle className="inline mr-2" />
                    My Personalization Chats
                  </Link>
                )}
                {isSeller && (
                  <Link
                    to="/seller"
                    className="block px-4 py-2 hover:bg-neutral-50"
                  >
                    <FiGrid className="inline mr-2" />
                    Seller Dashboard
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="block px-4 py-2 hover:bg-neutral-50"
                  >
                    <FiShield className="inline mr-2" />
                    Admin
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 hover:bg-neutral-50 text-red-600"
                >
                  <FiLogOut className="inline mr-2" />
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="text-sm px-4 py-2 bg-brand text-white rounded-full"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
