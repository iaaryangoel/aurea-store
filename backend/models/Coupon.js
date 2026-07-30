const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  type: { type: String, enum: ['percent', 'flat'], required: true },
  value: { type: Number, required: true },
  minPurchase: { type: Number, default: 0 },
  maxDiscount: Number,
  expiresAt: Date,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Coupon', schema);
