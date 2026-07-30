const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

exports.validate = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const c = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!c) { res.status(404); throw new Error('Invalid code'); }
  if (c.expiresAt && c.expiresAt < new Date()) { res.status(400); throw new Error('Expired'); }
  if (subtotal < c.minPurchase) { res.status(400); throw new Error(`Min purchase ${c.minPurchase}`); }
  const discount = c.type === 'percent' ? Math.min(c.maxDiscount || Infinity, subtotal * c.value / 100) : c.value;
  res.json({ code: c.code, discount });
});
exports.list = asyncHandler(async (_req, res) => res.json(await Coupon.find().sort('-createdAt')));
exports.create = asyncHandler(async (req, res) => res.status(201).json(await Coupon.create(req.body)));
exports.update = asyncHandler(async (req, res) => res.json(await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true })));
exports.remove = asyncHandler(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); res.json({ ok: true }); });
