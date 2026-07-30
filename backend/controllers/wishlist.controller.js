const asyncHandler = require('express-async-handler');
const Wishlist = require('../models/Wishlist');

exports.get = asyncHandler(async (req, res) => {
  const w = await Wishlist.findOne({ user: req.user._id }).populate('products');
  res.json(w || { products: [] });
});
exports.toggle = asyncHandler(async (req, res) => {
  let w = await Wishlist.findOne({ user: req.user._id });
  if (!w) w = await Wishlist.create({ user: req.user._id, products: [] });
  const id = req.params.productId;
  const idx = w.products.findIndex((p) => p.toString() === id);
  if (idx >= 0) w.products.splice(idx, 1); else w.products.push(id);
  await w.save();
  res.json(await w.populate('products'));
});
