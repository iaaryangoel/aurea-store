const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    stockBeforeOut: {
      type: Number,
      required: true,
    },

    stockOutDate: {
      type: Date,
      required: true,
    },

    predictedDays: {
      type: Number,
      default: null,
    },

    sellerFinalDays: {
      type: Number,
      default: null,
    },

    predictionStatus: {
      type: String,
      enum: ["Pending", "Approved", "Edited"],
      default: "Pending",
    },

    actualRestockDate: {
      type: Date,
      default: null,
    },

    actualRestockDays: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("RestockHistory", schema);
