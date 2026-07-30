const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const Category = require("../models/Category");
const RestockHistory = require("../models/RestockHistory");

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

exports.list = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    brand,
    min,
    max,
    minRating,
    sort = "-createdAt",
    page = 1,
    limit = 24,
    featured,
  } = req.query;
  const filter = { isActive: true };
  if (q) filter.$text = { $search: q };
  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) filter.category = cat._id;
  }
  if (brand) filter.brand = { $in: brand.split(",") };
  if (min || max)
    filter.price = { ...(min && { $gte: +min }), ...(max && { $lte: +max }) };
  if (minRating) filter.rating = { $gte: +minRating };
  if (featured) filter.isFeatured = true;
  const skip = (+page - 1) * +limit;
  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(+limit),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page: +page, pages: Math.ceil(total / +limit) });
});

exports.get = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate("category", "name slug")
    .populate("seller", "name sellerProfile.companyName");

  if (!product) {
    res.status(404);
    throw new Error("Not found");
  }

  let restockPrediction = null;

  if (product.stock === 0) {
    const history = await RestockHistory.findOne({
      product: product._id,
      actualRestockDate: null,
    }).sort({ createdAt: -1 });

    if (history) {
      restockPrediction = {
        predictedDays: history.predictedDays,
        sellerFinalDays: history.sellerFinalDays,
        predictionStatus: history.predictionStatus,
        stockOutDate: history.stockOutDate,
      };
    }
  }

  const response = product.toObject();

  response.restockPrediction = restockPrediction;

  res.json(response);
});

// Seller/Admin: list only what I own (admin sees all)
exports.mine = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { seller: req.user._id };
  const items = await Product.find(filter)
    .populate("category", "name slug")
    .sort("-createdAt");
  res.json({ items, total: items.length });
});

exports.create = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.slug && body.title)
    body.slug = slugify(body.title) + "-" + Date.now().toString(36);

  if (req.user.role === "seller") {
    body.seller = req.user._id;
    // Brand always comes from the seller's company profile — sellers don't retype it
    body.brand = req.user.sellerProfile?.companyName || body.brand;
  } else if (req.user.role === "admin") {
    body.seller = body.seller || req.user._id;
  }
  res.status(201).json(await Product.create(body));
});

const ensureOwner = async (id, user) => {
  const p = await Product.findById(id);
  if (!p) {
    const e = new Error("Not found");
    e.status = 404;
    throw e;
  }
  if (user.role !== "admin" && String(p.seller) !== String(user._id)) {
    const e = new Error("Not your product");
    e.status = 403;
    throw e;
  }
  return p;
};

exports.update = asyncHandler(async (req, res) => {
  const product = await ensureOwner(req.params.id, req.user);

  const patch = { ...req.body };

  if (req.user.role === "seller") {
    delete patch.seller;
    patch.brand = req.user.sellerProfile?.companyName || patch.brand;
  }

  // Product was out of stock and seller has restocked it
  if (
    product.stock === 0 &&
    patch.stock !== undefined &&
    Number(patch.stock) > 0
  ) {
    const history = await RestockHistory.findOne({
      product: product._id,
      actualRestockDate: null,
    }).sort({ createdAt: -1 });

    if (history) {
      history.actualRestockDate = new Date();

      history.actualRestockDays = Math.ceil(
        (history.actualRestockDate - history.stockOutDate) /
          (1000 * 60 * 60 * 24),
      );

      await history.save();
    }
  }

  const updated = await Product.findByIdAndUpdate(req.params.id, patch, {
    new: true,
  });

  res.json(updated);
});

exports.remove = asyncHandler(async (req, res) => {
  await ensureOwner(req.params.id, req.user);
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
