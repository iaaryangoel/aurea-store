const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    summary: {
      type: String,
      required: true,
    },

    extraPrice: {
      type: Number,
      default: 0,
    },

    estimatedDelivery: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected", "Completed"],
      default: "Pending",
    },

    // Seller sends Finish / Continue decision

    sellerDecision: {
      type: String,
      enum: ["None", "Finish", "Continue"],
      default: "None",
    },

    // Customer replies to seller decision

    customerDecision: {
      type: String,
      enum: ["None", "Finish", "Continue"],
      default: "None",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Offer", offerSchema);
