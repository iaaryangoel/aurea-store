const express = require("express");
const router = express.Router();

const {
  createOffer,
  acceptOffer,
  rejectOffer,
  sellerDecision,
  customerDecision,
} = require("../controllers/offer.controller");

const { protect } = require("../middleware/auth");

// Seller creates customization offer
router.post("/:chatId", protect, createOffer);

// Customer accepts
router.put("/:id/accept", protect, acceptOffer);

// Customer rejects
router.put("/:id/reject", protect, rejectOffer);

// Seller chooses Finish / Continue
router.put("/:id/seller-decision", protect, sellerDecision);

// Customer responds
router.put("/:id/customer-decision", protect, customerDecision);

module.exports = router;
