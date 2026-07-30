const mongoose = require('mongoose');
const dns = require("dns");  
dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
]);
module.exports = async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI missing in .env');
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (e) {
    console.error('DB error:', e.message);
    process.exit(1);
  }
};
