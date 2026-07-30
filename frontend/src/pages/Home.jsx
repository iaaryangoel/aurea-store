import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    client
      .get("/products?featured=1&limit=8")
      .then((r) => setFeatured(r.data.items));
    client
      .get("/products?limit=8&sort=-createdAt")
      .then((r) => setLatest(r.data.items));
    client.get("/categories").then((r) => setCategories(r.data));
  }, []);

  return (
    <div>
      <section
        className="relative bg-gradient-to-br from-neutral-100 to-neutral-200 py-24 px-6 text-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1740098159869-f40e9d8e2700?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        }}
      >
        <h1 className="font-display text-5xl md:text-7xl text-white">
          Modern goods, delivered.
        </h1>
        <p className="mt-4 text-neutral-600 max-w-xl mx-auto text-yellow-500">
          Curated products for a considered life. Free shipping over $75.
        </p>
        <Link
          to="/category/electronics"
          className="inline-block mt-8 px-8 py-3 bg-brand text-white rounded-full hover:bg-yellow-700"
        >
          Shop now
        </Link>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="font-display text-3xl mb-8">Shop by category</h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {categories.map((c) => (
            <Link
              key={c._id}
              to={`/category/${c.slug}`}
              className="p-6 bg-white rounded-2xl text-center border hover:border-brand-accent transition"
            >
              <p className="font-medium">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="font-display text-3xl mb-6">Featured</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map((p) => (
            <ProductCard key={p._id} p={p} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="font-display text-3xl mb-6">New arrivals</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {latest.map((p) => (
            <ProductCard key={p._id} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
