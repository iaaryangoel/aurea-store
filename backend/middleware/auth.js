const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith("Bearer "))
    token = req.headers.authorization.split(" ")[1];
  if (!token) {
    res.status(401);
    throw new Error("Please login first");
  }
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id).select("-password");
  if (!req.user) {
    res.status(401);
    throw new Error("User not found");
  }
  next();
});

const admin = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  res.status(403);
  throw new Error("Admin only");
};

const sellerOrAdmin = (req, res, next) => {
  if (req.user?.role === "seller" || req.user?.role === "admin") return next();
  res.status(403);
  throw new Error("Seller access required");
};

// Buying actions are for customer accounts only (sellers must use a separate customer account)
const customerOnly = (req, res, next) => {
  if (req.user?.role === "customer") return next();
  res.status(403);
  throw new Error(
    "Only customer accounts can perform this action. Please use a customer account to shop.",
  );
};

module.exports = { protect, admin, sellerOrAdmin, customerOnly };
