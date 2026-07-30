const asyncHandler = require("express-async-handler");
const User = require("../models/User");

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  const { name, phone, avatar, addresses, password } = req.body;
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  if (addresses) user.addresses = addresses;
  if (password) user.password = password;
  await user.save();
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    addresses: user.addresses,
  });
});

exports.updateSellerProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user || user.role !== "seller") {
    return res.status(403).json({
      message: "Only sellers can update profile",
    });
  }

  user.sellerProfile = {
    ...user.sellerProfile,
    ...req.body,
  };

  await user.save();

  res.json({
    message: "Profile updated successfully",
    sellerProfile: user.sellerProfile,
  });
};

exports.listUsers = asyncHandler(async (_req, res) =>
  res.json(await User.find().select("-password")),
);
exports.setRole = asyncHandler(async (req, res) => {
  const u = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true },
  ).select("-password");
  res.json(u);
});
exports.toggleBlock = asyncHandler(async (req, res) => {
  const u = await User.findById(req.params.id);
  u.blocked = !u.blocked;
  await u.save();
  res.json({ _id: u._id, blocked: u.blocked });
});
