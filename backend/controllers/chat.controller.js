const Chat = require("../models/Chat");
const Message = require("../models/Message");
const Offer = require("../models/Offer");
const Product = require("../models/Product");
const { getIO } = require("../socket");
// Customer starts chat

exports.startChat = async (req, res) => {
  try {
    const customer = req.user._id;
    const { productId } = req.body;

    const product = await Product.findById(productId).populate("seller");

    if (!product) return res.status(404).json({ message: "Product not found" });

    let chat = await Chat.findOne({
      product: productId,
      customer,
      seller: product.seller._id,
      permanentClose: false,
    });

    if (chat) return res.json(chat);

    chat = await Chat.create({
      product: productId,
      customer,
      seller: product.seller._id,
      sellerUnread: true,
    });

    const io = getIO();
    console.log(
      "Emitting notification to seller:",
      product.seller._id.toString(),
    );
    io.to(product.seller._id.toString()).emit("newChatNotification", {
      chatId: chat._id,
      customer: req.user.name,
      product: product.title,
    });

    res.status(201).json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all chats of logged in customer

exports.customerChats = async (req, res) => {
  const chats = await Chat.find({
    customer: req.user._id,
  })
    .populate("product")
    .populate("seller", "name");

  res.json(chats);
};

// Seller chats

exports.sellerChats = async (req, res) => {
  const chats = await Chat.find({
    seller: req.user._id,
  })
    .populate("product")
    .populate("customer", "name");

  res.json(chats);
};

// Seller unread chats count

exports.getSellerUnreadCount = async (req, res) => {
  const count = await Chat.countDocuments({
    seller: req.user._id,
    sellerUnread: true,
  });

  res.json({ count });
};

// Chat details

exports.getChat = async (req, res) => {
  const chat = await Chat.findById(req.params.id)
    .populate("product")
    .populate("customer", "name")
    .populate("seller", "name");

  if (!chat) return res.status(404).json({ message: "Chat not found" });

  // If seller opened the chat, mark it as read
  if (String(req.user._id) === String(chat.seller._id) && chat.sellerUnread) {
    chat.sellerUnread = false;
    await chat.save();

    const io = getIO();

    const count = await Chat.countDocuments({
      seller: chat.seller._id,
      sellerUnread: true,
    });

    io.to(chat.seller._id.toString()).emit("unreadChatCountUpdated", count);
  }

  const messages = await Message.find({
    chat: chat._id,
  }).populate("sender", "name");

  const offer = await Offer.findOne({
    chat: chat._id,
  });

  res.json({
    chat,
    messages,
    offer,
  });
};

// Send message

exports.sendMessage = async (req, res) => {
  const { text } = req.body;

  const message = await Message.create({
    chat: req.params.id,
    sender: req.user._id,
    message: text,
  });

  const populated = await message.populate("sender", "name");
  const chat = await Chat.findById(req.params.id);

  if (chat && String(req.user._id) === String(chat.seller)) {
    chat.sellerUnread = false;
    await chat.save();
  }
  const io = getIO();

  io.to(req.params.id).emit("receiveMessage", populated);

  res.status(201).json(populated);
};

// Close chat

exports.closeChat = async (req, res) => {
  const chat = await Chat.findById(req.params.id);

  if (!chat)
    return res.status(404).json({
      message: "Chat not found",
    });

  // If customization deal was completed,
  // don't overwrite its final status.
  if (chat.status !== "Completed") {
    chat.status = "Closed";
  }

  chat.permanentClose = true;
  chat.sellerUnread = false;

  await chat.save();

  const io = getIO();

  io.to(chat.seller.toString()).emit("chatListUpdated");

  const count = await Chat.countDocuments({
    seller: chat.seller,
    sellerUnread: true,
  });

  io.to(chat.seller.toString()).emit("unreadChatCountUpdated", count);
  io.to(chat._id.toString()).emit("offerUpdated");

  res.json(chat);
};

exports.dismantleChat = async (req, res) => {
  const chat = await Chat.findById(req.params.id);

  if (!chat)
    return res.status(404).json({
      message: "Chat not found",
    });

  chat.status = "Dismantled";
  chat.permanentClose = true;

  await chat.save();

  const systemMessage = await Message.create({
    chat: chat._id,
    sender: req.user._id,
    type: "system",
    message:
      "CHAT DISMANTLED. This conversation has been permanently closed. You may leave the chat.",
  });

  const io = getIO();
  io.to(chat.seller.toString()).emit("chatListUpdated");
  io.to(chat._id.toString()).emit("receiveMessage", systemMessage);
  io.to(chat._id.toString()).emit("offerUpdated");

  res.json(chat);
};
