import { useEffect, useState } from "react";
import client from "../api/client";
import toast from "react-hot-toast";

export default function SellerRestockPredictions() {
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [filter, setFilter] = useState("All");

  const load = async () => {
    try {
      const { data } = await client.get("/orders/seller/restock-predictions");
      setPredictions(data.predictions);
    } catch (err) {
      toast.error("Failed to load predictions");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id) => {
    try {
      await client.put(`/orders/seller/restock-predictions/${id}/approve`);
      toast.success("Prediction approved");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  const edit = async (id) => {
    const value = prompt("Enter new restock days");

    if (!value) return;

    try {
      await client.put(`/orders/seller/restock-predictions/${id}/edit`, {
        days: Number(value),
      });

      toast.success("Prediction updated");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  const removePrediction = async (id) => {
    if (!window.confirm("Delete this prediction?")) return;

    try {
      await client.delete(`/orders/seller/restock-predictions/${id}`);

      toast.success("Prediction deleted");

      load();
    } catch {
      toast.error("Failed");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-semibold">Restock Predictions</h2>

      <div className="flex gap-3 mb-5">
        {["All", "Pending", "Approved", "Edited"].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 py-2 rounded-lg border ${
              filter === item
                ? "bg-black text-white"
                : "bg-white hover:bg-neutral-100"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {predictions.length === 0 && (
        <div className="bg-white border rounded-xl p-8 text-center text-neutral-500">
          No pending predictions.
        </div>
      )}
      {predictions
        .filter((p) =>
          filter === "All" ? true : p.predictionStatus === filter,
        )
        .map((p) => (
          <div key={p._id} className="bg-white border rounded-xl p-5">
            <div className="flex gap-5">
              <img
                src={p.product.thumbnail}
                className="w-24 h-24 rounded object-cover border"
              />

              <div className="flex-1">
                <h3 className="font-semibold text-lg">{p.product.title}</h3>

                <p className="text-sm text-neutral-500">
                  Category : {p.category.name}
                </p>

                <p className="mt-2">
                  Stock finished on :{" "}
                  {new Date(p.stockOutDate).toLocaleDateString()}
                </p>

                <p>Stock before out : {p.stockBeforeOut}</p>

                <p
                  className={`font-medium ${
                    p.product.stock === 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  Current Stock : {p.product.stock}
                </p>

                {p.product.stock > 0 && (
                  <p className="mt-2 text-sm text-orange-600 font-medium">
                    Product is back in stock. This prediction is no longer
                    valid. Delete it.
                  </p>
                )}

                <p className="mt-3 text-lg font-semibold text-blue-600">
                  Prediction : {p.sellerFinalDays ?? p.predictedDays} days
                </p>

                <p className="text-sm text-neutral-500">
                  Status : {p.predictionStatus}
                </p>

                {p.predictionStatus === "Pending" && (
                  <div className="mt-5 flex gap-3 flex-wrap">
                    <button
                      disabled={p.product.stock > 0}
                      onClick={() => approve(p._id)}
                      className={`px-4 py-2 rounded-lg text-white ${
                        p.product.stock > 0
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-green-600"
                      }`}
                    >
                      Approve
                    </button>

                    <button
                      disabled={p.product.stock > 0}
                      onClick={() => edit(p._id)}
                      className={`px-4 py-2 rounded-lg text-white ${
                        p.product.stock > 0
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-yellow-500"
                      }`}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => removePrediction(p._id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}
