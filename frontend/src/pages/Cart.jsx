import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function Cart() {
  const { items, update, remove, subtotal } = useCart();

  const hasPersonalizedItem = items.some(
    (item) => item.offer || item.customization?.summary,
  );

  if (items.length === 0)
    return (
      <div className="p-20 text-center">
        <h1 className="font-display text-3xl">Cart is empty</h1>

        <Link to="/" className="text-brand-accent underline mt-4 inline-block">
          Continue shopping
        </Link>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-[1fr_320px] gap-8">
      {/* Cart Items */}

      <div className="space-y-4">
        {items.map((i) => {
          const extra = i.customization?.extraPrice || 0;

          const finalPrice = i.product.price + extra;

          return (
            <div
              key={i.product._id}
              className="flex gap-4 p-4 bg-white rounded-xl border"
            >
              <img
                src={i.product.thumbnail}
                alt=""
                className="w-24 h-24 object-cover rounded"
              />

              <div className="flex-1">
                <p className="font-medium">{i.product.title}</p>

                <p className="text-sm text-neutral-500">
                  Base Price : ₹{i.product.price}
                </p>

                {/* Customization */}

                {i.offer && (
                  <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="font-medium text-green-700">
                      Personalisation Request
                    </p>

                    <p className="text-sm mt-1">{i.customization.summary}</p>

                    <p className="text-sm mt-1">Extra Cost : ₹{extra}</p>
                  </div>
                )}

                <div className="flex gap-2 mt-3 items-center">
                  <input
                    type="number"
                    min="1"
                    max={i.product.stock}
                    value={i.quantity}
                    onChange={(e) => {
                      const qty = Number(e.target.value);

                      if (qty > i.product.stock) {
                        toast.error(
                          `Maximum allowed quantity is ${i.product.stock}`,
                        );
                        return;
                      }

                      update(i.product._id, qty);
                    }}
                    className="w-16 border rounded px-2 py-1"
                  />

                  <button
                    onClick={() => remove(i.product._id)}
                    className="text-red-500 text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="font-display text-lg">
                  ₹{(finalPrice * i.quantity).toFixed(2)}
                </p>

                {extra > 0 && (
                  <p className="text-xs text-green-600">
                    Includes ₹{extra} customization
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}

      <aside className="p-6 bg-white rounded-xl border h-fit">
        <h2 className="font-display text-xl mb-4">Summary</h2>

        <div className="flex justify-between mb-2">
          <span>Subtotal</span>

          <span>₹{subtotal.toFixed(2)}</span>
        </div>

        <p className="text-xs text-neutral-500 mb-4">
          Tax and shipping calculated at checkout.
        </p>

        {hasPersonalizedItem && (
          <div className="mb-4 rounded-lg border border-yellow-300 bg-yellow-50 p-3">
            <p className="font-medium text-yellow-800">⚠ Personalized Item</p>

            <p className="text-sm text-yellow-700 mt-1">
              This cart contains personalized product(s). Once the order is
              placed, personalized items cannot be cancelled.
            </p>
          </div>
        )}

        <Link
          to="/checkout"
          className="block text-center bg-brand text-white py-3 rounded-full"
        >
          Checkout
        </Link>
      </aside>
    </div>
  );
}
