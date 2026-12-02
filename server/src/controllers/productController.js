const Product = require('../models/Product');

exports.listProducts = async (req, res, next) => {
  try {
    const { search = '', category = '', status = 'all', page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (category && category !== 'All') filter.category = category;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(250, Math.max(1, parseInt(limit, 10) || 25));

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort({ sku: 1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ message: 'Product created successfully.', product });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'A product with this SKU already exists.' });
    }
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product updated successfully.', product });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'A product with this SKU already exists.' });
    }
    next(err);
  }
};

exports.toggleProductStatus = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    product.isActive = !product.isActive;
    await product.save();
    res.json({
      message: `Product ${product.isActive ? 'activated' : 'deactivated'}.`,
      product,
    });
  } catch (err) {
    next(err);
  }
};
