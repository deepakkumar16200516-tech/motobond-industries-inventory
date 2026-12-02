const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Vendor = require('../models/Vendor');
const Transaction = require('../models/Transaction');

const generateRollCode = (sku, index) => {
  const cleanSku = sku.replace(/[^A-Z0-9]/gi, '').slice(0, 6).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `MB-${cleanSku}-${ts}${rand}-${String(index + 1).padStart(2, '0')}`;
};

exports.getInventory = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      lowStockOnly = 'false',
      includeInactive = 'false',
      page = 1,
      limit = 25,
    } = req.query;

    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
    }

    const products = await Product.find(filter).sort({ sku: 1 }).lean();
    const productIds = products.map((p) => p._id);

    const rollAgg = await Roll.aggregate([
      {
        $match: {
          product: { $in: productIds },
          status: 'available',
          remainingLengthM: { $gt: 0 },
        },
      },
      {
        $group: {
          _id: '$product',
          availableRolls: { $sum: 1 },
          totalAvailableLengthM: { $sum: '$remainingLengthM' },
        },
      },
    ]);

    const aggMap = new Map(
      rollAgg.map((r) => [
        String(r._id),
        {
          availableRolls: r.availableRolls,
          totalAvailableLengthM: Number(r.totalAvailableLengthM.toFixed(2)),
        },
      ])
    );

    let enriched = products.map((p) => {
      const stats = aggMap.get(String(p._id)) || {
        availableRolls: 0,
        totalAvailableLengthM: 0,
      };
      const isLowStock = p.isActive && stats.totalAvailableLengthM < p.minStockLevelM;
      const estimatedValue = Number(
        ((stats.totalAvailableLengthM / p.standardRollLengthM) * p.purchasePrice).toFixed(2)
      );
      return {
        ...p,
        availableRolls: stats.availableRolls,
        totalAvailableLengthM: stats.totalAvailableLengthM,
        isLowStock,
        estimatedValue,
      };
    });

    if (lowStockOnly === 'true') {
      enriched = enriched.filter((item) => item.isLowStock);
    }

    const total = enriched.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(250, Math.max(1, parseInt(limit, 10) || 25));
    const start = (pageNum - 1) * limitNum;
    const paginated = enriched.slice(start, start + limitNum);

    res.json({
      items: paginated,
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

exports.getProductRolls = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { status } = req.query;

    const product = await Product.findById(productId).lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const query = { product: productId };
    if (status) {
      query.status = status;
    }

    const rolls = await Roll.find(query)
      .populate('vendor', 'name contactPerson phone')
      .sort({ status: 1, remainingLengthM: -1, createdAt: -1 })
      .lean();

    res.json({ product, rolls });
  } catch (err) {
    next(err);
  }
};

exports.addStock = async (req, res, next) => {
  try {
    const {
      productId,
      vendorId,
      rollsCount,
      lengthPerRollM,
      purchaseBatch = '',
      unitPurchaseCost,
      notes = '',
      operatorName = 'Warehouse Receiving',
    } = req.body;

    const count = parseInt(rollsCount, 10);
    const lengthM = parseFloat(lengthPerRollM);

    if (!productId || !vendorId) {
      return res.status(400).json({ message: 'Product and vendor are required.' });
    }
    if (!Number.isInteger(count) || count < 1 || count > 500) {
      return res.status(400).json({ message: 'Number of rolls must be an integer between 1 and 500.' });
    }
    if (Number.isNaN(lengthM) || lengthM <= 0) {
      return res.status(400).json({ message: 'Length per roll must be greater than 0 metres.' });
    }

    const [product, vendor] = await Promise.all([
      Product.findById(productId),
      Vendor.findById(vendorId),
    ]);

    if (!product) return res.status(404).json({ message: 'Selected product not found.' });
    if (!vendor) return res.status(404).json({ message: 'Selected vendor not found.' });

    const cost =
      unitPurchaseCost !== undefined && unitPurchaseCost !== ''
        ? Number(unitPurchaseCost)
        : product.purchasePrice;

    const rollDocs = [];
    for (let i = 0; i < count; i++) {
      rollDocs.push({
        rollId: generateRollCode(product.sku, i),
        product: product._id,
        vendor: vendor._id,
        originalLengthM: lengthM,
        remainingLengthM: lengthM,
        purchaseBatch: purchaseBatch || `PO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
        unitPurchaseCost: cost,
        status: 'available',
      });
    }

    const createdRolls = await Roll.insertMany(rollDocs);

    const txDocs = createdRolls.map((roll) => ({
      type: 'receipt',
      product: product._id,
      roll: roll._id,
      rollCode: roll.rollId,
      vendor: vendor._id,
      lengthChangeM: lengthM,
      previousLengthM: 0,
      newLengthM: lengthM,
      referenceNo: roll.purchaseBatch,
      operatorName,
      notes: notes || `Received ${lengthM}m roll from ${vendor.name}`,
    }));

    await Transaction.insertMany(txDocs);

    res.status(201).json({
      message: `Added ${createdRolls.length} roll(s) (${(count * lengthM).toFixed(2)}m) to ${product.name}`,
      rolls: createdRolls,
    });
  } catch (err) {
    next(err);
  }
};

exports.cutTape = async (req, res, next) => {
  try {
    const {
      productId,
      rollId,
      cutLengthM,
      operatorName = 'Shop Floor Operator',
      referenceNo = '',
      notes = '',
    } = req.body;

    const cutLen = parseFloat(cutLengthM);
    if (!rollId) {
      return res.status(400).json({ message: 'Please select a valid roll.' });
    }
    if (Number.isNaN(cutLen) || cutLen <= 0) {
      return res.status(400).json({ message: 'Cutting length must be greater than 0 metres.' });
    }

    const roll = await Roll.findById(rollId).populate('product');
    if (!roll) {
      return res.status(404).json({ message: 'Selected roll not found.' });
    }
    if (productId && String(roll.product._id) !== String(productId)) {
      return res.status(400).json({ message: 'Selected roll does not belong to the chosen product.' });
    }
    if (roll.status !== 'available') {
      return res.status(400).json({
        message: `Roll ${roll.rollId} is ${roll.status} and cannot be cut.`,
      });
    }
    if (cutLen > roll.remainingLengthM) {
      return res.status(400).json({
        message: `Cannot cut ${cutLen}m. Roll ${roll.rollId} only has ${roll.remainingLengthM}m remaining.`,
      });
    }

    const previousLengthM = roll.remainingLengthM;
    const newLengthM = Number((previousLengthM - cutLen).toFixed(2));

    roll.remainingLengthM = newLengthM;
    if (newLengthM <= 0) {
      roll.remainingLengthM = 0;
      roll.status = 'depleted';
    }
    await roll.save();

    const transaction = await Transaction.create({
      type: 'cut',
      product: roll.product._id,
      roll: roll._id,
      rollCode: roll.rollId,
      vendor: roll.vendor,
      lengthChangeM: -cutLen,
      previousLengthM,
      newLengthM: roll.remainingLengthM,
      referenceNo,
      operatorName,
      notes: notes || `Cut ${cutLen}m from roll ${roll.rollId}`,
    });

    res.json({
      message: `Cut ${cutLen}m from ${roll.rollId}. Remaining length: ${roll.remainingLengthM}m.`,
      roll,
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

exports.markRollDamaged = async (req, res, next) => {
  try {
    const { rollId } = req.params;
    const { damageReason = 'Damaged / Unusable Stock', operatorName = 'Floor Supervisor' } = req.body;

    const roll = await Roll.findById(rollId);
    if (!roll) {
      return res.status(404).json({ message: 'Roll not found.' });
    }
    if (roll.status !== 'available') {
      return res.status(400).json({ message: `Roll is already ${roll.status}.` });
    }

    const previousLengthM = roll.remainingLengthM;
    roll.status = 'damaged';
    roll.damageReason = damageReason;
    await roll.save();

    const transaction = await Transaction.create({
      type: 'damage',
      product: roll.product,
      roll: roll._id,
      rollCode: roll.rollId,
      vendor: roll.vendor,
      lengthChangeM: -previousLengthM,
      previousLengthM,
      newLengthM: 0,
      operatorName,
      notes: `Excluded from available inventory: ${damageReason}`,
    });

    res.json({
      message: `Roll ${roll.rollId} marked as damaged and excluded from available inventory.`,
      roll,
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

exports.adjustRollLength = async (req, res, next) => {
  try {
    const { rollId } = req.params;
    const {
      newRemainingLengthM,
      operatorName = 'Inventory Supervisor',
      notes = 'Manual stock reconciliation adjustment',
    } = req.body;

    const targetLengthM = parseFloat(newRemainingLengthM);
    if (Number.isNaN(targetLengthM) || targetLengthM < 0) {
      return res.status(400).json({ message: 'Adjusted remaining length must be 0 or greater.' });
    }

    const roll = await Roll.findById(rollId);
    if (!roll) {
      return res.status(404).json({ message: 'Roll not found.' });
    }
    if (roll.status === 'damaged') {
      return res.status(400).json({ message: 'Damaged rolls cannot be adjusted back into active cuts.' });
    }
    if (targetLengthM > roll.originalLengthM) {
      return res.status(400).json({
        message: `Adjusted length cannot exceed original roll length (${roll.originalLengthM}m).`,
      });
    }

    const previousLengthM = roll.remainingLengthM;
    const roundedTarget = Number(targetLengthM.toFixed(2));
    const delta = Number((roundedTarget - previousLengthM).toFixed(2));
    if (delta === 0) {
      return res.status(400).json({ message: 'New length matches the current remaining length.' });
    }

    roll.remainingLengthM = roundedTarget;
    roll.status = roundedTarget <= 0 ? 'depleted' : 'available';
    await roll.save();

    const transaction = await Transaction.create({
      type: 'adjustment',
      product: roll.product,
      roll: roll._id,
      rollCode: roll.rollId,
      vendor: roll.vendor,
      lengthChangeM: delta,
      previousLengthM,
      newLengthM: roundedTarget,
      operatorName,
      notes,
    });

    res.json({
      message: `Adjusted roll ${roll.rollId} from ${previousLengthM}m to ${roundedTarget}m.`,
      roll,
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

exports.getStockHistory = async (req, res, next) => {
  try {
    const { type = 'all', search = '', page = 1, limit = 30 } = req.query;
    const query = {};

    if (type && type !== 'all') {
      query.type = type;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingProducts = await Product.find({
        $or: [{ name: regex }, { sku: regex }],
      })
        .select('_id')
        .lean();
      const productIds = matchingProducts.map((p) => p._id);

      query.$or = [
        { rollCode: regex },
        { referenceNo: regex },
        { operatorName: regex },
        { product: { $in: productIds } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate('product', 'name sku category widthMm')
        .populate('vendor', 'name')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Transaction.countDocuments(query),
    ]);

    res.json({
      items: transactions,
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
