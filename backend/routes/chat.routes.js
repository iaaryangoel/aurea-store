const express = require("express");
const router = express.Router();

const {
  startChat,
  customerChats,
  sellerChats,
  getSellerUnreadCount,
  getChat,
  sendMessage,
  closeChat,
  dismantleChat,
} = require("../controllers/chat.controller");

const { protect } = require("../middleware/auth");

// Customer starts a personalization chat
router.post("/start", protect, startChat);

// Customer's chats
router.get("/customer", protect, customerChats);

// Seller's chats
router.get("/seller", protect, sellerChats);

// Seller unread chats
router.get("/seller/unread-count", protect, getSellerUnreadCount);

// Chat details + messages + offer
router.get("/:id", protect, getChat);

// Send message
router.post("/:id/message", protect, sendMessage);

// Leave / close chat
router.put("/:id/close", protect, closeChat);

router.put("/:id/dismantle", protect, dismantleChat);

module.exports = router;
