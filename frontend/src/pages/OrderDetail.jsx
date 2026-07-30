import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import client from "../api/client";
import toast from "react-hot-toast";

export default function OrderDetail() {
  const { id } = useParams();
  const [o, setO] = useState(null);
  useEffect(() => {
    client.get(`/orders/${id}`).then((r) => setO(r.data));
  }, [id]);
  const cancel = async () => {
    try {
      const { data } = await client.put(`/orders/${id}/cancel`);
      setO(data);
      toast.success("Cancelled");
    } catch (e) {
      toast.error(e.response?.data?.message);
    }
  };
  const hasPersonalizedItem = o?.items?.some(
    (item) => item.offer || item.customization?.summary,
  );
  if (!o) return <div className="p-10">Loading…</div>;
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-2">Order #{o._id.slice(-8)}</h1>
      <p className="text-neutral-500 mb-6">
        Status: <span className="capitalize font-medium">{o.status}</span>
      </p>
      <div className="bg-white border rounded-xl p-6 space-y-4">
        {o.items.map((i, k) => (
          <div
            key={k}
            className="flex gap-4 border-b pb-4 last:border-b-0 last:pb-0"
          >
            <img
              src={i.thumbnail}
              alt=""
              className="w-16 h-16 object-cover rounded"
            />

            <div className="flex-1">
              <p className="font-medium">{i.title}</p>

              <p className="text-sm text-neutral-500">Qty {i.quantity}</p>
              <p className="text-sm text-neutral-500">
                Base Price : ₹{i.price}
              </p>
              {i.customization?.summary && (
                <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="font-medium text-green-700">Personalization</p>

                  <p className="text-sm mt-1">{i.customization.summary}</p>

                  <p className="text-sm mt-2">
                    Extra Cost : ₹{i.customization.extraPrice}
                  </p>
                </div>
              )}
            </div>

            <div className="font-display">₹{i.subtotal.toFixed(2)}</div>
          </div>
        ))}
        <div className="border-t pt-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{o.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>₹{o.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>₹{o.shipping.toFixed(2)}</span>
          </div>
          {o.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-₹{o.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-display text-lg pt-2 border-t">
            <span>Total</span>
            <span>₹{o.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
      {hasPersonalizedItem ? (
        <div className="mt-6 rounded-lg border border-yellow-300 bg-yellow-50 p-4">
          <p className="font-medium text-yellow-800">⚠ Personalized Order</p>

          <p className="text-sm text-yellow-700 mt-1">
            This order contains personalized products and cannot be cancelled.
          </p>
        </div>
      ) : (
        ["pending", "confirmed"].includes(o.status) && (
          <button
            onClick={cancel}
            className="mt-6 text-red-500 border border-red-200 px-4 py-2 rounded"
          >
            Cancel order
          </button>
        )
      )}
    </div>
  );
}
