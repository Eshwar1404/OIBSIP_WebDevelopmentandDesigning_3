const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['base', 'sauce', 'cheese', 'veggie', 'meat'],
      required: true
    },
    stock: { type: Number, required: true, default: 0 },
    threshold: {
      type: Number,
      default: Number(process.env.LOW_STOCK_DEFAULT_THRESHOLD || 20)
    },
    lastAlertAt: { type: Date }
  },
  { timestamps: true }
);

inventorySchema.index({ name: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('InventoryItem', inventorySchema);
