import { useEffect, useState } from "react";
import socket from "../socket/socket";
import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import SellerChats from "./SellerChats";
import SellerChatRoom from "./SellerChatRoom";
import { FiEdit3 } from "react-icons/fi";
import EditCompanyModal from "./EditCompanyModal";
import EditProductModal from "./EditProductModal";
import SellerRestockPredictions from "./SellerRestockPredictions";

function Stat({ label, value }) {
  return (
    <div className="p-6 bg-white rounded-xl border">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="font-display text-3xl mt-2">{value}</p>
    </div>
  );
}

function Dashboard() {
  const [data, setData] = useState({
    orders: [],
    revenue: 0,
    unitsSold: 0,
    orderCount: 0,
  });
  const [products, setProducts] = useState({ items: [], total: 0 });
  const load = () => {
    client.get("/orders/seller").then((r) => setData(r.data));
    client.get("/products/mine/list").then((r) => setProducts(r.data));
  };

  useEffect(() => {
    load();

    socket.on("newOrder", load);

    return () => {
      socket.off("newOrder", load);
    };
  }, []);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="My products" value={products.total} />
        <Stat label="Orders with my items" value={data.orderCount} />
        {/* <Stat label="Units sold" value={data.unitsSold} /> */}
        <Stat label="Revenue" value={`₹${data.revenue.toFixed(2)}`} />
      </div>
      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b font-medium">Recent orders</div>
        <table className="w-full text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="p-2 text-left">Order</th>
              <th className="p-2 text-left">Customer</th>
              <th className="p-2 text-left">Items</th>
              <th className="p-2 text-left">Revenue</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {data.orders.slice(0, 15).map((o) => (
              <tr key={o._id} className="border-t">
                <td className="p-2">#{String(o._id).slice(-8)}</td>
                <td>{o.user?.email}</td>
                <td>
                  {o.items.map((i) => `${i.title} ×${i.quantity}`).join(", ")}
                </td>
                <td>₹{o.myRevenue.toFixed(2)}</td>
                <td>{o.status}</td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {data.orders.length === 0 && (
              <tr>
                <td colSpan="6" className="p-4 text-center text-neutral-400">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Products() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  const empty = {
    title: "",
    description: "",
    category: "",
    price: "",
    comparePrice: "",
    stock: "",
    thumbnail: "",
  };
  const [form, setForm] = useState(empty);

  const load = () =>
    client.get("/products/mine/list").then((r) => setItems(r.data.items));
  useEffect(() => {
    load();
    client.get("/categories").then((r) => setCats(r.data));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: +form.price,
        stock: +form.stock,
        images: form.thumbnail ? [form.thumbnail] : [],
      };
      if (form.comparePrice) payload.comparePrice = +form.comparePrice;
      else delete payload.comparePrice;
      await client.post("/products", payload);
      toast.success("Product listed");
      setForm(empty);
      load();
    } catch (er) {
      toast.error(er.response?.data?.message || "Failed");
    }
  };
  const del = async (id) => {
    if (!confirm("Delete product?")) return;
    await client.delete(`/products/${id}`);
    load();
  };

  return (
    <>
      <div className="grid md:grid-cols-2 gap-6">
        <form
          onSubmit={create}
          className="p-5 bg-white border rounded-xl space-y-3 h-fit"
        >
          <h3 className="font-medium">List a new product</h3>
          <p className="text-xs text-neutral-500">
            Your company name is used automatically as the brand — you don't
            need to enter it here.
          </p>
          <input
            required
            placeholder="Product title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border rounded px-3 py-2"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border rounded px-3 py-2"
          />
          <select
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Choose a category…</option>
            {cats.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="border rounded px-3 py-2"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Compare-at price (optional)"
              value={form.comparePrice}
              onChange={(e) =>
                setForm({ ...form, comparePrice: e.target.value })
              }
              className="border rounded px-3 py-2"
            />
            <input
              required
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="border rounded px-3 py-2"
            />
            <input
              placeholder="Image URL"
              value={form.thumbnail}
              onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
              className="border rounded px-3 py-2"
            />
          </div>
          <button className="w-full bg-brand text-white py-2 rounded-full">
            Publish product
          </button>
        </form>

        <div className="bg-white border rounded-xl overflow-hidden h-fit">
          <div className="px-4 py-3 border-b font-medium">
            My listings ({items.length})
          </div>
          <table className="w-full text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="p-2 text-left">Title</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id} className="border-t">
                  <td className="p-2">{p.title}</td>
                  <td>₹{p.price}</td>
                  <td>{p.stock}</td>
                  <td className="space-x-2">
                    <button
                      onClick={() => {
                        setEditing(p);
                        setEditOpen(true);
                      }}
                      className="text-blue-600 px-2"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => del(p._id)}
                      className="text-red-500 px-2"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-neutral-400">
                    Nothing listed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <EditProductModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        product={editing}
        categories={cats}
        onUpdated={load}
      />
    </>
  );
}

function Orders() {
  const [data, setData] = useState({ orders: [] });
  const load = () => client.get("/orders/seller").then((r) => setData(r.data));
  useEffect(() => {
    load();

    socket.on("newOrder", load);

    return () => {
      socket.off("newOrder", load);
    };
  }, []);
  const setStatus = async (id, status) => {
    try {
      await client.put(`/orders/${id}/status`, { status });
      load();
    } catch (e) {
      toast.error(e.response?.data?.message);
    }
  };
  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-neutral-50">
          <tr>
            <th className="p-3 text-left">Order</th>
            <th className="p-3 text-left">Customer</th>
            <th className="p-3 text-left">Items</th>
            <th className="p-3 text-left">Revenue</th>
            <th className="p-3 text-left">Order Status</th>
          </tr>
        </thead>
        <tbody>
          {data.orders.map((o) => (
            <tr key={o._id} className="border-t">
              <td className="p-2">#{String(o._id).slice(-8)}</td>
              <td>{o.user?.email}</td>
              <td className="p-2">
                {o.items.map((i) => (
                  <div key={i.product} className="mb-3">
                    <div className="font-medium">
                      {i.title} × {i.quantity}
                    </div>

                    <p className="text-sm text-neutral-500">
                      Base Price : ₹{i.price}
                    </p>
                    {i.customization?.summary && (
                      <div className="mt-1 ml-2 text-xs bg-green-50 border border-green-200 rounded p-2">
                        <div className="font-medium text-green-700">
                          Personalization
                        </div>

                        <div>{i.customization.summary}</div>

                        <div>Extra Cost : ₹{i.customization.extraPrice}</div>
                      </div>
                    )}
                  </div>
                ))}
              </td>
              <td>₹{o.myRevenue.toFixed(2)}</td>
              <td>
                <select
                  value={o.status}
                  disabled={o.status === "cancelled"}
                  onChange={(e) => setStatus(o._id, e.target.value)}
                  className={`border rounded px-2 py-1 ${
                    o.status === "cancelled"
                      ? "bg-red-50 text-red-600 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {[
                    "pending",
                    "confirmed",
                    "shipped",
                    "delivered",
                    "cancelled",
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                {o.status === "cancelled" && (
                  <p className="text-xs text-red-600 mt-2 font-medium">
                    Cancelled by customer
                  </p>
                )}
              </td>
            </tr>
          ))}
          {data.orders.length === 0 && (
            <tr>
              <td colSpan="5" className="p-4 text-center text-neutral-400">
                No orders for your listings yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Company() {
  const { user } = useAuth();
  const p = user?.sellerProfile || {};
  const [editing, setEditing] = useState(false);
  return (
    <div className="max-w-2xl w-full">
      <div className="flex justify-end mb-0.5" onClick={() => setEditing(true)}>
        <div className="flex gap-1 border text-sm rounded-xl max-w-2xl p-2 w-fit bg-black text-white items-center mb-3">
          <FiEdit3></FiEdit3>
          <button>Edit</button>
        </div>
      </div>
      <div className="bg-white border rounded-xl p-6 max-w-2xl">
        <h2 className="font-display text-2xl">{p.companyName}</h2>
        <p className="text-neutral-500">{p.companyCategory}</p>
        {p.companyDescription && <p className="mt-3">{p.companyDescription}</p>}
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-neutral-500">Phone</dt>
            <dd>{p.companyPhone || "—"}</dd>
          </div>
          <div>
            <dt className="text-neutral-500">Email</dt>
            <dd>{p.companyEmail || "—"}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-neutral-500">Website</dt>
            <dd>{p.companyWebsite || "—"}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-neutral-500">Address</dt>
            <dd>
              {[
                p.address?.line1,
                p.address?.line2,
                p.address?.city,
                p.address?.state,
                p.address?.postalCode,
                p.address?.country,
              ]
                .filter(Boolean)
                .join(", ")}
            </dd>
          </div>
        </dl>
      </div>
      <EditCompanyModal
        open={editing}
        onClose={() => setEditing(false)}
        sellerProfile={p}
      />
    </div>
  );
}

export default function Seller() {
  const { user } = useAuth();

  const [chatNotificationCount, setChatNotificationCount] = useState(0);

  const loadUnreadCount = async () => {
    try {
      const { data } = await client.get("/chats/seller/unread-count");
      setChatNotificationCount(data.count);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    socket.connect();

    const handleConnect = () => {
      if (user?._id) {
        socket.emit("join", user._id);
        loadUnreadCount();
      }
    };

    const handleNewChat = () => {
      setChatNotificationCount((prev) => prev + 1);

      toast.success("New personalization request received!");
    };

    const handleUnreadCount = (count) => {
      setChatNotificationCount(count);
    };

    const handleNewOrder = () => {
      toast.success("New order received!");
    };

    socket.on("connect", handleConnect);
    socket.on("newChatNotification", handleNewChat);
    socket.on("newOrder", handleNewOrder);
    socket.on("unreadChatCountUpdated", handleUnreadCount);

    // If already connected (page refresh / reconnect case)
    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("newChatNotification", handleNewChat);
      socket.off("newOrder", handleNewOrder);
      socket.off("unreadChatCountUpdated", handleUnreadCount);
    };
  }, [user]);

  const link = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm ${isActive ? "bg-neutral-900 text-white" : "hover:bg-neutral-100"}`;
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl mb-4">Seller Dashboard</h1>
      <div className="flex gap-2 mb-6 border-b pb-3">
        <NavLink end to="/seller" className={link}>
          Overview
        </NavLink>
        <NavLink to="/seller/products" className={link}>
          Products
        </NavLink>
        <NavLink to="/seller/orders" className={link}>
          Orders
        </NavLink>
        <NavLink to="/seller/chats" className={link}>
          <div className="flex items-center gap-2">
            Personalization Chats
            {chatNotificationCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {chatNotificationCount}
              </span>
            )}
          </div>
        </NavLink>
        <NavLink to="/seller/company" className={link}>
          Company
        </NavLink>
        <NavLink to="/seller/restock-predictions" className={link}>
          Restock Predictions
        </NavLink>
      </div>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="chats" element={<SellerChats />} />
        <Route path="chat/:id" element={<SellerChatRoom />} />
        <Route path="company" element={<Company />} />
        <Route
          path="restock-predictions"
          element={<SellerRestockPredictions />}
        />
        <Route path="*" element={<Navigate to="/seller" replace />} />
      </Routes>
    </div>
  );
}
