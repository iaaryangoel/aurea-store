const r = require('express').Router();
const c = require('../controllers/review.controller');
const { protect } = require('../middleware/auth');
r.get('/product/:productId', c.forProduct);
r.post('/', protect, c.create);
r.delete('/:id', protect, c.remove);
module.exports = r;
