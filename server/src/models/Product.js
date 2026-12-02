const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Tape category is required'],
      enum: [
        'Acrylic Foam Tapes',
        'High-Temp Masking Tapes',
        'Harness & Bundling Cloth Tapes',
        'Double-Sided PET & Transfer Tapes',
        'NVH & Acoustic Foam Tapes',
        'Die-Cut & Trim Mounting Tapes',
        'EMI & Thermal Shielding Tapes',
        'Surface Protection Films',
      ],
    },
    widthMm: {
      type: Number,
      required: [true, 'Width (mm) is required'],
      min: [1, 'Width must be positive'],
    },
    thicknessMm: {
      type: Number,
      required: [true, 'Thickness (mm) is required'],
      min: [0.01, 'Thickness must be positive'],
    },
    brand: {
      type: String,
      required: [true, 'Brand/Manufacturer is required'],
      trim: true,
    },
    standardRollLengthM: {
      type: Number,
      required: [true, 'Standard roll length (m) is required'],
      min: [1, 'Standard roll length must be at least 1m'],
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Purchase price per roll is required'],
      min: [0, 'Purchase price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price per roll is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    minStockLevelM: {
      type: Number,
      required: [true, 'Minimum stock level (m) is required'],
      min: [0, 'Minimum stock level cannot be negative'],
      default: 150,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', sku: 'text', brand: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
