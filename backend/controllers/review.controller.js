const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');

const recompute = async (productId) => {
  const rs = await Review.find({ product: productId });
  const avg = rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0;
  await Product.findByIdAndUpdate(productId, { rating: +avg.toFixed(2), reviewCount: rs.length });
};

exports.forProduct = asyncHandler(async (req, res) => {
  res.json(await Review.find({ product: req.params.productId }).populate('user', 'name avatar').sort('-createdAt'));
});
exports.create = asyncHandler(async (req, res) => {
  const { productId, rating, title, body } = req.body;
  const purchased = await Order.exists({ user: req.user._id, 'items.product': productId, status: { $in: ['delivered', 'shipped', 'confirmed'] } });
  if (!purchased) { res.status(403); throw new Error('Only verified purchasers can review'); }
  const r = await Review.findOneAndUpdate(
    { user: req.user._id, product: productId },
    { rating, title, body },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await recompute(productId);
  res.status(201).json(r);
});
exports.remove = asyncHandler(async (req, res) => {
  const r = await Review.findById(req.params.id);
  if (!r) { res.status(404); throw new Error('Not found'); }
  if (r.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') { res.status(403); throw new Error('Forbidden'); }
  const pid = r.product;
  await r.deleteOne();
  await recompute(pid);
  res.json({ ok: true });
});
