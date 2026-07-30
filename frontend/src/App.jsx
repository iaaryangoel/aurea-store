import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import ProductPage from "./pages/ProductPage";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Search from "./pages/Search";
import Admin from "./pages/Admin";
import Seller from "./pages/Seller";
import { useAuth } from "./context/AuthContext";
import Chat from "./pages/Chat";
import CustomerChats from "./pages/CustomerChats";
import CustomerChatRoom from "./pages/CustomerChatRoom";

const Private = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10">Loading…</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/search" element={<Search />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer-only shopping surfaces */}
          <Route
            path="/cart"
            element={
              <Private roles={["customer"]}>
                <Cart />
              </Private>
            }
          />
          <Route
            path="/wishlist"
            element={
              <Private roles={["customer"]}>
                <Wishlist />
              </Private>
            }
          />
          <Route
            path="/checkout"
            element={
              <Private roles={["customer"]}>
                <Checkout />
              </Private>
            }
          />
          <Route
            path="/chat/:id"
            element={
              <Private roles={["customer"]}>
                <Chat />
              </Private>
            }
          />
          <Route
            path="/chats"
            element={
              <Private roles={["customer"]}>
                <CustomerChats />
              </Private>
            }
          />
          <Route
            path="/chats/:id"
            element={
              <Private roles={["customer"]}>
                <CustomerChatRoom />
              </Private>
            }
          />
          <Route
            path="/orders"
            element={
              <Private roles={["customer"]}>
                <Orders />
              </Private>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <Private roles={["customer"]}>
                <OrderDetail />
              </Private>
            }
          />

          <Route
            path="/profile"
            element={
              <Private>
                <Profile />
              </Private>
            }
          />
          <Route
            path="/seller/*"
            element={
              <Private roles={["seller"]}>
                <Seller />
              </Private>
            }
          />
          <Route
            path="/admin/*"
            element={
              <Private roles={["admin"]}>
                <Admin />
              </Private>
            }
          />
          <Route
            path="*"
            element={
              <div className="p-20 text-center">
                <h1 className="font-display text-6xl">404</h1>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
