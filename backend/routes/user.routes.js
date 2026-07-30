const r = require("express").Router();
const c = require("../controllers/user.controller");
const { protect, admin } = require("../middleware/auth");
r.put("/profile", protect, c.updateProfile);
r.get("/", protect, admin, c.listUsers);
r.put("/:id/role", protect, admin, c.setRole);
r.put("/:id/block", protect, admin, c.toggleBlock);
r.put("/seller/profile", protect, c.updateSellerProfile);
module.exports = r;
