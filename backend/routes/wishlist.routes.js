const r = require('express').Router();
const c = require('../controllers/wishlist.controller');
const { protect, customerOnly } = require('../middleware/auth');
r.use(protect, customerOnly);
r.get('/', c.get);
r.post('/:productId', c.toggle);
module.exports = r;
