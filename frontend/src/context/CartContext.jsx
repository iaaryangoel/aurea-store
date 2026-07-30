import { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const Ctx = createContext(null);

export const useCart = () => useContext(Ctx);

export function CartProvider({ children }) {
  const { user } = useAuth();

  const [items, setItems] = useState([]);

  const canShop = !user || user.role === "customer";

  const refresh = async () => {
    if (!user || user.role !== "customer") {
      setItems([]);
      return;
    }

    const { data } = await client.get("/cart");

    setItems(data.items || []);
  };

  useEffect(() => {
    refresh();
  }, [user]);

  const add = async (productId, quantity = 1) => {
    if (!user) return toast.error("Please sign in");

    if (!canShop)
      return toast.error(
        "Seller accounts can't buy — use a customer account to shop.",
      );

    const { data } = await client.post("/cart", {
      productId,
      quantity,
    });

    setItems(data.items);

    toast.success("Added to cart");
  };

  const update = async (productId, quantity) => {
    const { data } = await client.put("/cart", {
      productId,
      quantity,
    });

    setItems(data.items);
  };

  const remove = async (productId) => {
    const { data } = await client.delete(`/cart/${productId}`);

    setItems(data.items);
  };

  const clear = async () => {
    await client.delete("/cart/clear");

    setItems([]);
  };

  // -----------------------------
  // Updated subtotal
  // -----------------------------

  const subtotal = items.reduce((sum, item) => {
    const base = item.product?.price || 0;

    const extra = item.customization?.extraPrice || 0;

    return sum + (base + extra) * item.quantity;
  }, 0);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Ctx.Provider
      value={{
        items,
        add,
        update,
        remove,
        clear,
        refresh,
        subtotal,
        count,
        canShop,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
