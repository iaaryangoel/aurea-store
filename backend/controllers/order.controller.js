const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const Coupon = require("../models/Coupon");
const RestockHistory = require("../models/RestockHistory");
const { runPrediction } = require("../services/prediction.service");
const { getIO } = require("../socket");

exports.create = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, deliveryMethod, couponCode } =
    req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
  );
  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error("Cart is empty");
  }
  for (const item of cart.items) {
    if (item.quantity > item.product.stock) {
      res.status(400);

      throw new Error(
        `Only ${item.product.stock} item(s) of "${item.product.title}" are available.`,
      );
    }
  }
  const items = cart.items.map((i) => {
    const extra = i.customization?.extraPrice || 0;

    return {
      product: i.product._id,

      seller: i.product.seller,

      title: i.product.title,

      thumbnail: i.product.thumbnail,

      price: i.product.price,

      quantity: i.quantity,

      offer: i.offer || null,

      customization: i.customization,

      subtotal: (i.product.price + extra) * i.quantity,
    };
  });
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
  const tax = +(subtotal * 0.08).toFixed(2);
  const shipping = deliveryMethod === "express" ? 15 : subtotal > 75 ? 0 : 8;
  let discount = 0;
  if (couponCode) {
    const c = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      isActive: true,
    });
    if (
      c &&
      (!c.expiresAt || c.expiresAt > new Date()) &&
      subtotal >= c.minPurchase
    ) {
      discount =
        c.type === "percent"
          ? Math.min(c.maxDiscount || Infinity, (subtotal * c.value) / 100)
          : c.value;
    }
  }
  const total = Math.max(0, subtotal + tax + shipping - discount);

  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod,
    deliveryMethod,
    couponCode,
    subtotal,
    tax,
    shipping,
    discount,
    total,
  });
  for (const i of items) {
    const updatedProduct = await Product.findByIdAndUpdate(
      i.product,
      {
        $inc: { stock: -i.quantity },
      },
      {
        new: true,
      },
    );

    // Product just became out of stock
    if (updatedProduct.stock === 0) {
      await RestockHistory.create({
        product: updatedProduct._id,
        seller: updatedProduct.seller,
        category: updatedProduct.category,
        stockBeforeOut: updatedProduct.stock + i.quantity,
        stockOutDate: new Date(),
      });

      try {
        await runPrediction();
        console.log("Restock prediction generated.");
      } catch (err) {
        console.error("Prediction Error:", err);
      }
    }
  }
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  const io = getIO();

  const sellerIds = [...new Set(items.map((i) => String(i.seller)))];

  sellerIds.forEach((sellerId) => {
    io.to(sellerId).emit("newOrder");
  });
  res.status(201).json(order);
});

exports.myOrders = asyncHandler(async (req, res) =>
  res.json(await Order.find({ user: req.user._id }).sort("-createdAt")),
);

exports.get = asyncHandler(async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) {
    res.status(404);
    throw new Error("Not found");
  }
  const isOwner = o.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";
  const isSellerInOrder =
    req.user.role === "seller" &&
    o.items.some((i) => String(i.seller) === String(req.user._id));
  if (!isOwner && !isAdmin && !isSellerInOrder) {
    res.status(403);
    throw new Error("Forbidden");
  }
  res.json(o);
});

exports.cancel = asyncHandler(async (req, res) => {
  const o = await Order.findById(req.params.id);

  if (!o) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (o.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden");
  }

  if (!["pending", "confirmed"].includes(o.status)) {
    res.status(400);
    throw new Error("Cannot cancel");
  }

  const hasPersonalizedItem = o.items.some(
    (item) => item.offer || item.customization?.summary,
  );

  if (hasPersonalizedItem) {
    res.status(400);
    throw new Error("Personalized orders cannot be cancelled.");
  }

  // Restore stock
  for (const item of o.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }

  o.status = "cancelled";

  await o.save();

  res.json(o);
});

exports.listAll = asyncHandler(async (_req, res) =>
  res.json(
    await Order.find().populate("user", "name email").sort("-createdAt"),
  ),
);

exports.setStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // Customer already cancelled
  if (order.status === "cancelled") {
    res.status(400);
    throw new Error("Cancelled orders cannot be updated.");
  }

  order.status = req.body.status;

  await order.save();

  res.json(order);
});

// Seller: orders that include at least one of the seller's products; scoped to their items only
exports.sellerOrders = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;
  const orders = await Order.find({ "items.seller": sellerId })
    .populate("user", "name email")
    .sort("-createdAt")
    .lean();

  const scoped = orders.map((o) => {
    const myItems = o.items.filter(
      (i) => String(i.seller) === String(sellerId),
    );

    const mySubtotal = myItems.reduce(
      (sum, item) => sum + (item.subtotal || 0),
      0,
    );

    // Seller bears coupon discount proportionally
    const sellerDiscount =
      o.subtotal > 0 ? (mySubtotal / o.subtotal) * (o.discount || 0) : 0;

    const myRevenue =
      o.status === "cancelled" ? 0 : mySubtotal - sellerDiscount;

    return {
      ...o,
      items: myItems,
      myRevenue,
    };
  });

  const activeOrders = scoped.filter((o) => o.status !== "cancelled");

  const revenue = activeOrders.reduce((s, o) => s + o.myRevenue, 0);

  const unitsSold = activeOrders.reduce(
    (s, o) => s + o.items.reduce((a, i) => a + i.quantity, 0),
    0,
  );
  res.json({
    orders: scoped,
    revenue,
    unitsSold,
    orderCount: activeOrders.length,
  });
});

// =====================================
// Seller - View Pending Predictions
// =====================================

exports.getRestockPredictions = asyncHandler(async (req, res) => {
  const predictions = await RestockHistory.find({
    seller: req.user._id,
    actualRestockDate: null,
  })
    .populate("product", "title thumbnail slug stock")
    .populate("category", "name")
    .sort("-createdAt");

  res.json({
    total: predictions.length,
    predictions,
  });
});

// =====================================
// Seller - Approve ML Prediction
// =====================================

exports.approvePrediction = asyncHandler(async (req, res) => {
  const history = await RestockHistory.findById(req.params.id);

  if (!history) {
    res.status(404);
    throw new Error("Prediction not found");
  }

  if (String(history.seller) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not authorized");
  }

  history.sellerFinalDays = history.predictedDays;
  history.predictionStatus = "Approved";

  await history.save();

  res.json(history);
});

// =====================================
// Seller - Edit Prediction
// =====================================

exports.editPrediction = asyncHandler(async (req, res) => {
  const { days } = req.body;

  if (!days || Number(days) < 1) {
    res.status(400);
    throw new Error("Invalid days");
  }

  const history = await RestockHistory.findById(req.params.id);

  if (!history) {
    res.status(404);
    throw new Error("Prediction not found");
  }

  if (String(history.seller) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not authorized");
  }

  history.sellerFinalDays = Number(days);
  history.predictionStatus = "Edited";

  await history.save();

  res.json(history);
});

// =====================================
// Seller - Delete Prediction
// =====================================

exports.deletePrediction = asyncHandler(async (req, res) => {
  const history = await RestockHistory.findById(req.params.id);

  if (!history) {
    res.status(404);
    throw new Error("Prediction not found");
  }

  if (String(history.seller) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not authorized");
  }

  await history.deleteOne();

  res.json({
    message: "Prediction deleted successfully",
  });
});
