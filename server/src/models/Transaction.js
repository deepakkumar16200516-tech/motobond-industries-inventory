const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['receipt', 'cut', 'damage', 'adjustment'],
      required: true,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roll',
      required: true,
    },
    rollCode: {
      type: String,
      required: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    lengthChangeM: {
      type: Number,
      required: true,
    },
    previousLengthM: {
      type: Number,
      required: true,
    },
    newLengthM: {
      type: Number,
      required: true,
    },
    referenceNo: {
      type: String,
      trim: true,
      default: '',
    },
    operatorName: {
      type: String,
      trim: true,
      default: 'Floor Operator',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

transactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
