const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  fullName: String, phone: String, line1: String, line2: String,
  city: String, state: String, postalCode: String, country: String,
}, { _id: true });

const sellerProfileSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  companyCategory: { type: String, required: true },
  companyDescription: String,
  companyPhone: String,
  companyEmail: String,
  companyWebsite: String,
  address: {
    line1: String, line2: String, city: String, state: String,
    postalCode: String, country: String,
  },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer' },
  avatar: String,
  phone: String,
  addresses: [addressSchema],
  sellerProfile: sellerProfileSchema,
  blocked: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
userSchema.methods.matchPassword = function (pw) { return bcrypt.compare(pw, this.password); };
module.exports = mongoose.model('User', userSchema);
