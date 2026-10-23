const Category = require('../models/Category');
const User = require('../models/User');

// GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ questionCount: -1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

// POST /api/categories  (admin only)
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const slug = name.toLowerCase().trim().replace(/\s+/g, '-');
    const category = await Category.create({ name, slug, description });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
};

// POST /api/categories/:id/follow  (toggle)
exports.toggleFollow = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const idx = user.categoriesFollowed.findIndex((c) => String(c) === req.params.id);

    if (idx > -1) {
      user.categoriesFollowed.splice(idx, 1);
    } else {
      user.categoriesFollowed.push(req.params.id);
    }
    await user.save();
    res.json({ following: idx === -1 });
  } catch (err) {
    next(err);
  }
};
