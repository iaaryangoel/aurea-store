const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Negotiating",
        "Offer Sent",
        "Accepted",
        "Rejected",
        "Completed",
        "Dismantled",
        "Closed",
      ],
      default: "Pending",
    },

    currentOffer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      default: null,
    },

    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Seller has not opened this chat yet
    sellerUnread: {
      type: Boolean,
      default: true,
    },

    // once true this chat should never be reused
    permanentClose: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate ACTIVE chats
// Completed / Dismantled chats won't be reused

chatSchema.index(
  {
    product: 1,
    customer: 1,
    seller: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      permanentClose: false,
    },
  },
);

module.exports = mongoose.model("Chat", chatSchema);
