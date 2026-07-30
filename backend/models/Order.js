const mongoose = require("mongoose");
const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    title: String,
    thumbnail: String,
    price: Number,
    quantity: Number,
    subtotal: Number,
    offer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      default: null,
    },
    customization: {
      summary: {
        type: String,
        default: "",
      },
      extraPrice: {
        type: Number,
        default: 0,
      },
    },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [itemSchema],
    shippingAddress: Object,
    paymentMethod: { type: String, enum: ["cod", "online"], default: "cod" },
    deliveryMethod: {
      type: String,
      enum: ["standard", "express"],
      default: "standard",
    },
    couponCode: String,
    subtotal: Number,
    tax: Number,
    shipping: Number,
    discount: Number,
    total: Number,
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
  },
  { timestamps: true },
);
module.exports = mongoose.model("Order", schema);
