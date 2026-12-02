const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');
const Vendor = require('../models/Vendor');

exports.getDashboard = async (req, res, next) => {
  try {
    const [activeProducts, availableRolls, recentMovements, totalVendors] = await Promise.all([
      Product.find({ isActive: true }).lean(),
      Roll.find({ status: 'available', remainingLengthM: { $gt: 0 } }).lean(),
      Transaction.find()
        .populate('product', 'name sku category')
        .populate('vendor', 'name')
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
      Vendor.countDocuments({ isActive: true }),
    ]);

    const productMap = new Map(activeProducts.map((p) => [String(p._id), p]));
    const rollsByProduct = new Map();

    let totalAvailableLengthM = 0;
    let totalInventoryValue = 0;
    let totalAvailableRolls = 0;

    const categoryStats = new Map();

    for (const roll of availableRolls) {
      const prod = productMap.get(String(roll.product));
      if (!prod) continue;

      totalAvailableRolls += 1;
      totalAvailableLengthM += roll.remainingLengthM;

      const rollValue = (roll.remainingLengthM / prod.standardRollLengthM) * prod.purchasePrice;
      totalInventoryValue += rollValue;

      const existing = rollsByProduct.get(String(prod._id)) || {
        rolls: 0,
        lengthM: 0,
      };
      existing.rolls += 1;
      existing.lengthM += roll.remainingLengthM;
      rollsByProduct.set(String(prod._id), existing);

      const catEntry = categoryStats.get(prod.category) || {
        category: prod.category,
        shortName: prod.category.split(' ')[0],
        rolls: 0,
        lengthM: 0,
        value: 0,
      };
      catEntry.rolls += 1;
      catEntry.lengthM += roll.remainingLengthM;
      catEntry.value += rollValue;
      categoryStats.set(prod.category, catEntry);
    }

    const lowStockProducts = [];
    for (const prod of activeProducts) {
      const stat = rollsByProduct.get(String(prod._id)) || { rolls: 0, lengthM: 0 };
      if (stat.lengthM < prod.minStockLevelM) {
        lowStockProducts.push({
          _id: prod._id,
          name: prod.name,
          sku: prod.sku,
          category: prod.category,
          brand: prod.brand,
          availableRolls: stat.rolls,
          totalAvailableLengthM: Number(stat.lengthM.toFixed(2)),
          minStockLevelM: prod.minStockLevelM,
          shortfallM: Number((prod.minStockLevelM - stat.lengthM).toFixed(2)),
        });
      }
    }

    lowStockProducts.sort((a, b) => b.shortfallM - a.shortfallM);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const movementTrendRaw = await Transaction.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            type: '$type',
          },
          totalMetres: { $sum: { $abs: '$lengthChangeM' } },
        },
      },
      { $sort: { '_id.day': 1 } },
    ]);

    const trendMap = new Map();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      trendMap.set(key, {
        date: key.slice(5),
        receivedM: 0,
        consumedM: 0,
      });
    }

    for (const row of movementTrendRaw) {
      const entry = trendMap.get(row._id.day);
      if (!entry) continue;
      if (row._id.type === 'receipt') entry.receivedM = Number(row.totalMetres.toFixed(1));
      if (row._id.type === 'cut') entry.consumedM = Number(row.totalMetres.toFixed(1));
    }

    res.json({
      kpis: {
        totalProducts: activeProducts.length,
        totalAvailableRolls,
        totalAvailableLengthM: Number(totalAvailableLengthM.toFixed(2)),
        totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
        lowStockCount: lowStockProducts.length,
        totalVendors,
      },
      lowStockProducts,
      recentMovements,
      categoryBreakdown: Array.from(categoryStats.values()).map((c) => ({
        ...c,
        lengthM: Number(c.lengthM.toFixed(0)),
        value: Number(c.value.toFixed(0)),
      })),
      movementTrend: Array.from(trendMap.values()),
    });
  } catch (err) {
    next(err);
  }
};
