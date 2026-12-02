const Vendor = require('../models/Vendor');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');

exports.listVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find().sort({ name: 1 }).lean();

    const rollStats = await Roll.aggregate([
      {
        $group: {
          _id: '$vendor',
          totalRollsSupplied: { $sum: 1 },
          totalMetresSupplied: { $sum: '$originalLengthM' },
          distinctProducts: { $addToSet: '$product' },
        },
      },
    ]);

    const statsMap = new Map(
      rollStats.map((s) => [
        String(s._id),
        {
          totalRollsSupplied: s.totalRollsSupplied,
          totalMetresSupplied: Number(s.totalMetresSupplied.toFixed(2)),
          distinctProductCount: s.distinctProducts.length,
        },
      ])
    );

    const enriched = vendors.map((v) => ({
      ...v,
      ...(statsMap.get(String(v._id)) || {
        totalRollsSupplied: 0,
        totalMetresSupplied: 0,
        distinctProductCount: 0,
      }),
    }));

    res.json({ items: enriched });
  } catch (err) {
    next(err);
  }
};

exports.createVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.create(req.body);
    res.status(201).json({ message: 'Vendor added successfully.', vendor });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'A vendor with this name already exists.' });
    }
    next(err);
  }
};

exports.updateVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found.' });
    res.json({ message: 'Vendor updated successfully.', vendor });
  } catch (err) {
    next(err);
  }
};

exports.getVendorDetails = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).lean();
    if (!vendor) return res.status(404).json({ message: 'Vendor not found.' });

    const [purchaseHistory, productsSupplied] = await Promise.all([
      Transaction.find({ vendor: vendor._id, type: 'receipt' })
        .populate('product', 'name sku category')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Roll.aggregate([
        { $match: { vendor: vendor._id } },
        {
          $group: {
            _id: '$product',
            rollsSupplied: { $sum: 1 },
            totalMetres: { $sum: '$originalLengthM' },
            lastSuppliedAt: { $max: '$receivedAt' },
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: '$product' },
        { $sort: { totalMetres: -1 } },
      ]),
    ]);

    res.json({ vendor, purchaseHistory, productsSupplied });
  } catch (err) {
    next(err);
  }
};
