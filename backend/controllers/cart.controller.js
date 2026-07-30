const asyncHandler = require("express-async-handler");
const Cart = require("../models/Cart");
const Offer = require("../models/Offer");

const getOrCreate = async (userId) =>
  (await Cart.findOne({ user: userId })) ||
  Cart.create({ user: userId, items: [] });

exports.get = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
  );
  res.json(cart || { items: [] });
});

exports.add = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const cart = await getOrCreate(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === productId);
  if (existing) existing.quantity += quantity;
  else cart.items.push({ product: productId, quantity });
  await cart.save();
  res.json(await cart.populate("items.product"));
});

exports.update = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  const it = cart.items.find((i) => i.product.toString() === productId);
  if (it) it.quantity = quantity;
  await cart.save();
  res.json(await cart.populate("items.product"));
});

exports.remove = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  cart.items = cart.items.filter(
    (i) => i.product.toString() !== req.params.productId,
  );
  await cart.save();
  res.json(await cart.populate("items.product"));
});

exports.clear = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ items: [] });
});

exports.addCustomized = asyncHandler(async (req, res) => {
  const { offerId, quantity = 1 } = req.body;

  const offer = await Offer.findById(offerId);

  if (!offer)
    return res.status(404).json({
      message: "Offer not found",
    });

  if (!offer.accepted)
    return res.status(400).json({
      message: "Offer has not been accepted.",
    });

  const cart = await getOrCreate(req.user._id);

  cart.items.push({
    product: offer.product,
    quantity,

    offer: offer._id,

    customization: {
      summary: offer.summary,
      extraPrice: offer.extraPrice,
    },
  });

  await cart.save();

  res.json(await cart.populate("items.product"));
});
