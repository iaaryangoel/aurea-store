const Offer = require("../models/Offer");
const Chat = require("../models/Chat");
const Cart = require("../models/Cart");
const Message = require("../models/Message");
const { getIO } = require("../socket");
//
// Seller creates / updates offer
//

exports.createOffer = async (req, res) => {
  const chat = await Chat.findById(req.params.chatId);

  if (!chat)
    return res.status(404).json({
      message: "Chat not found",
    });

  const { summary, extraPrice, estimatedDelivery } = req.body;

  let offer = await Offer.findOne({
    chat: chat._id,
  });

  if (offer) {
    offer.summary = summary;
    offer.extraPrice = extraPrice;
    offer.estimatedDelivery = estimatedDelivery;

    offer.status = "Pending";
    offer.sellerDecision = "None";
    offer.customerDecision = "None";

    await offer.save();
  } else {
    offer = await Offer.create({
      chat: chat._id,
      product: chat.product,
      seller: chat.seller,
      customer: chat.customer,
      summary,
      extraPrice,
      estimatedDelivery,
    });
  }

  chat.status = "Offer Sent";
  await chat.save();

  const systemMessage = await Message.create({
    chat: chat._id,
    sender: chat.seller,
    type: "system",
    message: "Seller has sent a customization offer.",
  });
  const io = getIO();
  io.to(chat._id.toString()).emit("receiveMessage", systemMessage);
  io.to(chat._id.toString()).emit("offerUpdated");

  io.to(chat.customer.toString()).emit("notification", {
    title: "New Customization Offer",
    message: "Seller sent you a new customization offer.",
  });
  res.json(offer);
};

//
// Customer accepts offer
// (NO cart yet)
//

exports.acceptOffer = async (req, res) => {
  const offer = await Offer.findById(req.params.id);

  if (!offer)
    return res.status(404).json({
      message: "Offer not found",
    });

  offer.status = "Accepted";
  offer.sellerDecision = "None";
  offer.customerDecision = "None";

  await offer.save();

  const chat = await Chat.findById(offer.chat);

  chat.status = "Accepted";
  await chat.save();

  const systemMessage = await Message.create({
    chat: chat._id,
    sender: chat.customer,
    type: "system",
    message:
      "Customer accepted the offer. Waiting for seller's final decision.",
  });
  const io = getIO();
  io.to(chat._id.toString()).emit("receiveMessage", systemMessage);
  io.to(chat._id.toString()).emit("offerUpdated");

  io.to(chat.seller.toString()).emit("notification", {
    title: "Offer Accepted",
    message: "Customer accepted your customization offer.",
  });
  res.json(offer);
};

//
// Customer rejects offer
//

exports.rejectOffer = async (req, res) => {
  const offer = await Offer.findById(req.params.id);

  offer.status = "Rejected";

  await offer.save();

  const chat = await Chat.findById(offer.chat);

  chat.status = "Rejected";
  await chat.save();

  const systemMessage = await Message.create({
    chat: chat._id,
    sender: chat.customer,
    type: "system",
    message:
      "Customer rejected the offer. Seller may continue discussion or send a new offer.",
  });
  const io = getIO();
  io.to(chat._id.toString()).emit("receiveMessage", systemMessage);
  io.to(chat._id.toString()).emit("offerUpdated");

  io.to(chat.seller.toString()).emit("notification", {
    title: "Offer Rejected",
    message: "Customer rejected your offer.",
  });
  res.json(offer);
};

//
// Seller asks customer:
// Finish OR Continue
//

exports.sellerDecision = async (req, res) => {
  const { decision } = req.body;

  const offer = await Offer.findById(req.params.id);

  if (!offer)
    return res.status(404).json({
      message: "Offer not found",
    });

  if (!["Finish", "Continue"].includes(decision))
    return res.status(400).json({
      message: "Invalid decision",
    });

  offer.sellerDecision = decision;
  offer.customerDecision = "None";

  await offer.save();

  const systemMessage = await Message.create({
    chat: offer.chat,
    sender: offer.seller,
    type: "system",
    message:
      decision === "Finish"
        ? "Seller requests to finish this customization."
        : "Seller suggests continuing the discussion.",
  });
  const io = getIO();
  io.to(offer.chat.toString()).emit("receiveMessage", systemMessage);
  io.to(offer.chat.toString()).emit("offerUpdated");

  io.to(offer.customer.toString()).emit("notification", {
    title: "Seller Updated Decision",
    message:
      decision === "Finish"
        ? "Seller wants to finish the customization."
        : "Seller wants to continue the discussion.",
  });
  res.json(offer);
};

//
// Customer responds to seller decision
//

exports.customerDecision = async (req, res) => {
  const { decision } = req.body;

  const offer = await Offer.findById(req.params.id);

  if (!offer)
    return res.status(404).json({
      message: "Offer not found",
    });

  if (!["Finish", "Continue"].includes(decision))
    return res.status(400).json({
      message: "Invalid decision",
    });

  offer.customerDecision = decision;

  const chat = await Chat.findById(offer.chat);

  //
  // CONTINUE
  //

  if (decision === "Continue") {
    offer.status = "Pending";
    offer.sellerDecision = "None";
    offer.customerDecision = "None";

    chat.status = "Negotiating";

    await offer.save();
    await chat.save();

    const systemMessage = await Message.create({
      chat: chat._id,
      sender: offer.customer,
      type: "system",
      message:
        "Customer chose to continue the discussion. Seller may modify the offer.",
    });
    const io = getIO();
    io.to(chat._id.toString()).emit("receiveMessage", systemMessage);
    io.to(chat._id.toString()).emit("offerUpdated");

    io.to(chat.seller.toString()).emit("notification", {
      title: "Continue Discussion",
      message: "Customer wants to continue negotiating.",
    });
    return res.json({
      message: "Continuing negotiation",
    });
  }

  //
  // FINISH
  //

  offer.status = "Completed";

  await offer.save();

  chat.status = "Completed";
  chat.permanentClose = true;

  await chat.save();

  let cart = await Cart.findOne({
    user: offer.customer,
  });

  if (!cart) {
    cart = await Cart.create({
      user: offer.customer,
      items: [],
    });
  }

  cart.items.push({
    product: offer.product,
    quantity: 1,

    offer: offer._id,

    customization: {
      summary: offer.summary,
      extraPrice: offer.extraPrice,
    },
  });

  await cart.save();

  const systemMessage = await Message.create({
    chat: chat._id,
    sender: offer.customer,
    type: "system",
    message:
      "DEAL CLOSED. Customized product has been added to cart. You may now leave the chat.",
  });
  const io = getIO();
  io.to(chat._id.toString()).emit("receiveMessage", systemMessage);
  io.to(chat._id.toString()).emit("offerUpdated");

  io.to(chat.seller.toString()).emit("notification", {
    title: "Deal Completed",
    message: "Customization deal has been completed.",
  });

  io.to(chat.customer.toString()).emit("notification", {
    title: "Deal Completed",
    message: "Customized product has been added to your cart.",
  });
  res.json({
    message: "Deal completed",
  });
};
