const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/error");
const { init } = require("./socket");
require("./scheduler/retrainScheduler");

connectDB();

const app = express();
const server = http.createServer(app);

// ====================
// Socket.IO
// ====================

const io = init(
  new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  }),
);

const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("Socket Connected:", socket.id);

  socket.on("join", (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;

    socket.join(userId.toString());

    console.log(`User ${userId} connected`);
  });

  socket.on("joinChat", (chatId) => {
    socket.join(chatId);
    console.log(`Joined chat ${chatId}`);
  });

  socket.on("leaveChat", (chatId) => {
    socket.leave(chatId);
    console.log(`Left chat ${chatId}`);
  });

  socket.on("disconnect", () => {
    console.log("Socket Disconnected:", socket.id);

    if (socket.userId) {
      onlineUsers.delete(socket.userId);
    }
  });
});

// ====================
// Middlewares
// ====================

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (_, res) => res.json({ ok: true }));

// ====================
// Routes
// ====================

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/wishlist", require("./routes/wishlist.routes"));
app.use("/api/orders", require("./routes/order.routes"));
app.use("/api/chats", require("./routes/chat.routes"));
app.use("/api/offers", require("./routes/offer.routes"));
app.use("/api/reviews", require("./routes/review.routes"));
app.use("/api/coupons", require("./routes/coupon.routes"));
app.use("/api/upload", require("./routes/upload.routes"));

// ====================
// Error Handling
// ====================

app.use(notFound);
app.use(errorHandler);

// ====================
// Start Server
// ====================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
