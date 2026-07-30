require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

(async () => {
  await connectDB();
  console.log('Clearing…');
  await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany(), Coupon.deleteMany()]);

  await User.create({ name: 'Admin', email: 'admin@shop.com', password: 'Admin@123', role: 'admin' });
  await User.create({ name: 'Demo Customer', email: 'demo@shop.com', password: 'Demo@123', role: 'customer' });

  const sellerA = await User.create({
    name: 'Sonos Store Owner', email: 'seller@shop.com', password: 'Seller@123', role: 'seller',
    sellerProfile: {
      companyName: 'Sonos', companyCategory: 'Electronics',
      companyDescription: 'Premium wireless audio.', companyPhone: '+1 555 0101',
      companyEmail: 'shop@sonos.example', companyWebsite: 'https://sonos.example',
      address: { line1: '1 Audio Way', city: 'Santa Barbara', state: 'CA', postalCode: '93101', country: 'USA' },
    },
  });
  const sellerB = await User.create({
    name: 'Everlane Owner', email: 'seller2@shop.com', password: 'Seller@123', role: 'seller',
    sellerProfile: {
      companyName: 'Everlane', companyCategory: 'Fashion',
      companyDescription: 'Modern basics.', companyPhone: '+1 555 0202',
      companyEmail: 'shop@everlane.example', companyWebsite: 'https://everlane.example',
      address: { line1: '10 Fashion St', city: 'San Francisco', state: 'CA', postalCode: '94107', country: 'USA' },
    },
  });
  console.log('Users: admin@shop.com/Admin@123, demo@shop.com/Demo@123, seller@shop.com/Seller@123, seller2@shop.com/Seller@123');

  const cats = await Category.insertMany([
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Home', slug: 'home' },
    { name: 'Beauty', slug: 'beauty' },
    { name: 'Sports', slug: 'sports' },
    { name: 'Books', slug: 'books' },
  ]);
  const byName = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  // [title, category, sellerBrand, price, comparePrice, image, sellerId]
  const products = [
    ['Wireless Noise-Cancelling Headphones', 'Electronics', 'Sonos', 249, 299, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', sellerA._id],
    ['Smart Watch Pro', 'Electronics', 'Sonos', 399, 449, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800', sellerA._id],
    ['4K Action Camera', 'Electronics', 'Sonos', 299, null, 'https://images.unsplash.com/photo-1526406915894-7bcd65f60845?w=800', sellerA._id],
    ['Minimalist Leather Wallet', 'Fashion', 'Everlane', 79, 99, 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800', sellerB._id],
    ['Cotton Crewneck Tee', 'Fashion', 'Everlane', 29, null, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', sellerB._id],
    ['Running Sneakers', 'Sports', 'Everlane', 129, 159, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', sellerB._id],
    ['Yoga Mat Premium', 'Sports', 'Everlane', 89, null, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800', sellerB._id],
    ['Aroma Diffuser', 'Home', 'Sonos', 59, 79, 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800', sellerA._id],
    ['Ceramic Coffee Set', 'Home', 'Sonos', 119, null, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800', sellerA._id],
    ['Silk Face Serum', 'Beauty', 'Everlane', 45, 55, 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800', sellerB._id],
    ['Bestseller Novel', 'Books', 'Everlane', 19, 24, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', sellerB._id],
    ['Standing Desk Lamp', 'Home', 'Sonos', 199, null, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', sellerA._id],
  ];

  await Product.insertMany(products.map(([title, cat, brand, price, cmp, img, sellerId]) => ({
    title, slug: slug(title), description: `${title} — premium ${cat.toLowerCase()} product by ${brand}.`,
    brand, seller: sellerId, category: byName[cat], price, comparePrice: cmp, stock: 25,
    images: [img], thumbnail: img, isFeatured: Math.random() > 0.5, isActive: true,
  })));
  console.log(`${products.length} products created`);

  await Coupon.insertMany([
    { code: 'WELCOME10', type: 'percent', value: 10, minPurchase: 0, maxDiscount: 50 },
    { code: 'SAVE20', type: 'flat', value: 20, minPurchase: 100 },
  ]);
  console.log('Coupons: WELCOME10, SAVE20');

  await mongoose.disconnect();
  console.log('Done ✔');
})();
