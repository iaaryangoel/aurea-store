const r = require("express").Router();
const c = require("../controllers/order.controller");
const {
  protect,
  admin,
  sellerOrAdmin,
  customerOnly,
} = require("../middleware/auth");
r.post("/", protect, customerOnly, c.create);
r.get("/mine", protect, c.myOrders);
r.get("/seller", protect, sellerOrAdmin, c.sellerOrders);
r.get(
  "/seller/restock-predictions",
  protect,
  sellerOrAdmin,
  c.getRestockPredictions,
);
r.put(
  "/seller/restock-predictions/:id/approve",
  protect,
  sellerOrAdmin,
  c.approvePrediction,
);
r.put(
  "/seller/restock-predictions/:id/edit",
  protect,
  sellerOrAdmin,
  c.editPrediction,
);
r.delete(
  "/seller/restock-predictions/:id",
  protect,
  sellerOrAdmin,
  c.deletePrediction,
);
r.get("/all", protect, admin, c.listAll);
r.get("/:id", protect, c.get);
r.put("/:id/cancel", protect, c.cancel);
r.put("/:id/status", protect, sellerOrAdmin, c.setStatus);
module.exports = r;
