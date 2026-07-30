const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: String,
    brand: String,
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    tags: [String],
    price: { type: Number, required: true },
    comparePrice: Number,
    stock: { type: Number, default: 0 },
    predictedRestockDays: {
      type: Number,
      default: null,
    },
    approvedRestockDays: {
      type: Number,
      default: null,
    },
    restockPredictionStatus: {
      type: String,
      enum: ["Pending", "Approved", "Edited"],
      default: null,
    },
    predictionGeneratedAt: {
      type: Date,
      default: null,
    },
    images: [String],
    thumbnail: String,
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
schema.index({
  title: "text",
  description: "text",
  brand: "text",
  tags: "text",
});
module.exports = mongoose.model("Product", schema);
