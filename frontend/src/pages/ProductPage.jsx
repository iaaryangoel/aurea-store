import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { FiHeart, FiStar } from "react-icons/fi";
import toast from "react-hot-toast";

export default function ProductPage() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    client.get(`/products/${slug}`).then((r) => {
      setP(r.data);
      client
        .get(`/reviews/product/${r.data._id}`)
        .then((rr) => setReviews(rr.data));
    });
  }, [slug]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await client.post("/reviews", { productId: p._id, rating, body });
      toast.success("Review posted");
      setBody("");
      const rr = await client.get(`/reviews/product/${p._id}`);
      setReviews(rr.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const startPersonalization = async () => {
    try {
      const { data } = await client.post("/chats/start", {
        productId: p._id,
      });

      navigate(`/chats/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to start chat");
    }
  };

  if (!p) return <div className="p-10">Loading…</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid md:grid-cols-2 gap-10">
        <div className="bg-neutral-100 rounded-2xl aspect-square overflow-hidden">
          <img
            src={p.thumbnail}
            alt={p.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="text-sm text-neutral-500 uppercase">{p.brand}</p>
          <h1 className="font-display text-4xl mt-2">{p.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <FiStar className="fill-yellow-400 text-yellow-400" />
            <span>
              {p.rating} ({p.reviewCount})
            </span>
          </div>
          <p className="text-3xl font-display mt-4">
            ₹{p.price}{" "}
            {p.comparePrice && (
              <span className="text-lg text-neutral-400 line-through ml-2">
                ₹{p.comparePrice}
              </span>
            )}
          </p>
          <p className="text-neutral-600 mt-4">{p.description}</p>
          <p
            className={`text-sm mt-2 ${
              p.stock > 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {p.stock > 0 ? `In stock` : "Out of stock"}
          </p>
          {p.stock === 0 && p.restockPrediction && (
            <div className="mt-3">
              <p className="text-sm text-neutral-600">
                <span className="font-medium">Expected Restock:</span>{" "}
                <span className="font-semibold">
                  {p.restockPrediction.sellerFinalDays ??
                    p.restockPrediction.predictedDays}{" "}
                  day
                  {(p.restockPrediction.sellerFinalDays ??
                    p.restockPrediction.predictedDays) > 1
                    ? "s"
                    : ""}
                </span>
                <span className="text-neutral-500"> (AI estimate)</span>
              </p>

              {(p.restockPrediction.predictionStatus === "Approved" ||
                p.restockPrediction.predictionStatus === "Edited") && (
                <p className="mt-1 text-sm text-green-600 font-medium">
                  ✓ Seller Approved
                </p>
              )}
            </div>
          )}
          <div className="flex gap-3 mt-6">
            <input
              type="number"
              min="1"
              max={p.stock}
              value={qty}
              disabled={p.stock === 0}
              onChange={(e) => {
                const value = Number(e.target.value);

                if (value > p.stock) {
                  toast.error(`Maximum allowed quantity is ${p.stock}`);
                  return;
                }

                if (value < 1) return;

                setQty(value);
              }}
              className="w-20 border rounded px-3 py-2 disabled:bg-neutral-100"
            />
            <button
              onClick={() => add(p._id, qty)}
              disabled={p.stock === 0}
              className="flex-1 bg-brand text-white py-3 rounded-full disabled:opacity-50"
            >
              Add to cart
            </button>
            <button
              onClick={() => toggle(p._id)}
              className={`p-3 border rounded-full ${has(p._id) ? "text-red-500" : ""}`}
            >
              <FiHeart fill={has(p._id) ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="mt-8 border rounded-xl p-5 bg-neutral-50">
            <h3 className="font-semibold text-lg">
              🎨 Need Product Customization?
            </h3>

            <p className="text-neutral-500 mt-2">
              Want engraving, color change, gift wrapping, logo printing or any
              other modification? Chat directly with the seller before placing
              your order.
            </p>

            <button
              onClick={startPersonalization}
              disabled={p.stock === 0}
              className="mt-4 bg-brand text-white px-6 py-3 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start Personalization Chat
            </button>
          </div>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-display text-2xl mb-4">
          Reviews ({reviews.length})
        </h2>
        {user && (
          <form
            onSubmit={submitReview}
            className="mb-6 p-4 border rounded-xl bg-white"
          >
            <div className="flex gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => setRating(n)}>
                  <FiStar
                    className={
                      n <= rating ? "fill-yellow-400 text-yellow-400" : ""
                    }
                  />
                </button>
              ))}
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              placeholder="Share your thoughts…"
              className="w-full border rounded px-3 py-2"
            />
            <button className="mt-2 px-4 py-2 bg-brand text-white rounded-full">
              Post review
            </button>
            <p className="text-xs text-neutral-400 mt-3">
              Only verified purchasers can review.
            </p>
          </form>
        )}
        {reviews.map((r) => (
          <div key={r._id} className="border-b py-4">
            <div className="flex justify-between">
              <strong>{r.user?.name}</strong>
              <span className="text-yellow-500">{"★".repeat(r.rating)}</span>
            </div>
            <p className="text-neutral-600 mt-1">{r.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
