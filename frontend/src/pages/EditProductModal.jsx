import { useEffect, useState } from "react";
import client from "../api/client";
import toast from "react-hot-toast";

export default function EditProductModal({
  open,
  onClose,
  product,
  categories,
  onUpdated,
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
    comparePrice: "",
    stock: "",
    thumbnail: "",
  });

  useEffect(() => {
    if (product) {
      setForm({
        title: product.title || "",
        description: product.description || "",
        category: product.category?._id || product.category || "",
        price: product.price || "",
        comparePrice: product.comparePrice || "",
        stock: product.stock || "",
        thumbnail: product.thumbnail || "",
      });
    }
  }, [product]);

  if (!open || !product) return null;

  const save = async () => {
    try {
      await client.put(`/products/${product._id}`, {
        ...form,
        price: Number(form.price),
        comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
        stock: Number(form.stock),
        images: form.thumbnail ? [form.thumbnail] : [],
      });

      toast.success("Product updated");

      onUpdated();

      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-[550px] max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-semibold mb-5">Edit Product</h2>

        <div className="space-y-3">
          <input
            className="border rounded w-full p-2"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Title"
          />

          <textarea
            className="border rounded w-full p-2"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
          />

          <select
            className="border rounded w-full p-2"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            className="border rounded w-full p-2"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="Price"
          />

          <input
            type="number"
            className="border rounded w-full p-2"
            value={form.comparePrice}
            onChange={(e) => setForm({ ...form, comparePrice: e.target.value })}
            placeholder="Compare Price"
          />

          <input
            type="number"
            className="border rounded w-full p-2"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            placeholder="Stock"
          />

          <input
            className="border rounded w-full p-2"
            value={form.thumbnail}
            onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
            placeholder="Image URL"
          />
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="border rounded px-4 py-2">
            Cancel
          </button>

          <button
            onClick={save}
            className="bg-brand text-white rounded px-4 py-2"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
