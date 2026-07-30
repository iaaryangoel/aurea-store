import { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";
import socket from "../socket/socket";
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [newChatCount, setNewChatCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    client
      .get("/auth/me")
      .then((r) => {
        setUser(r.data);

        socket.connect();
        socket.emit("join", r.data._id);
        socket.on("newChat", () => {
          setNewChatCount((c) => c + 1);
        });
      })
      .catch(() => {
        localStorage.removeItem("token");
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await client.post("/auth/login", {
      email,
      password,
    });

    localStorage.setItem("token", data.token);

    setUser(data);

    socket.connect();
    socket.emit("join", data._id);
    socket.on("newChat", () => {
      setNewChatCount((c) => c + 1);
    });
    return data;
  };
  // payload: { name, email, password, role, sellerProfile? }
  const register = async (payload) => {
    const { data } = await client.post("/auth/register", payload);

    localStorage.setItem("token", data.token);

    setUser(data);

    socket.connect();
    socket.emit("join", data._id);

    return data;
  };
  const logout = () => {
    socket.disconnect();

    localStorage.removeItem("token");

    setUser(null);
  };
  const updateProfile = async (patch) => {
    const { data } = await client.put("/users/profile", patch);
    setUser((u) => ({ ...u, ...data }));
    return data;
  };
  const updateSellerProfile = (sellerProfile) => {
    setUser((prev) => ({
      ...prev,
      sellerProfile,
    }));
  };
  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        updateSellerProfile,
        newChatCount,
        setNewChatCount,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
