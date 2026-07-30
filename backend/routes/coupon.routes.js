const r = require('express').Router();
const c = require('../controllers/coupon.controller');
const { protect, admin } = require('../middleware/auth');
r.post('/validate', protect, c.validate);
r.get('/', protect, admin, c.list);
r.post('/', protect, admin, c.create);
r.put('/:id', protect, admin, c.update);
r.delete('/:id', protect, admin, c.remove);
module.exports = r;
