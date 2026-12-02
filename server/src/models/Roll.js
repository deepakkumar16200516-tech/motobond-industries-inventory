const mongoose = require('mongoose');

const rollSchema = new mongoose.Schema(
  {
    rollId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    originalLengthM: {
      type: Number,
      required: true,
      min: [0.1, 'Original length must be positive'],
    },
    remainingLengthM: {
      type: Number,
      required: true,
      min: [0, 'Remaining length cannot be negative'],
    },
    purchaseBatch: {
      type: String,
      trim: true,
      default: '',
    },
    unitPurchaseCost: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['available', 'depleted', 'damaged'],
      default: 'available',
      index: true,
    },
    damageReason: {
      type: String,
      trim: true,
      default: '',
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

rollSchema.index({ product: 1, status: 1 });

module.exports = mongoose.model('Roll', rollSchema);
