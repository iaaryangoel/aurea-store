const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');

exports.list = asyncHandler(async (_req, res) => res.json(await Category.find().sort('name')));
exports.get = asyncHandler(async (req, res) => res.json(await Category.findOne({ slug: req.params.slug })));
exports.create = asyncHandler(async (req, res) => res.status(201).json(await Category.create(req.body)));
exports.update = asyncHandler(async (req, res) => res.json(await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })));
exports.remove = asyncHandler(async (req, res) => { await Category.findByIdAndDelete(req.params.id); res.json({ ok: true }); });
