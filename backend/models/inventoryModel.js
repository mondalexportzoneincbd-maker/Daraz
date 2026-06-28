import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'product',
    required: true,
    index: true,
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'warehouse',
    required: true,
    index: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  lowStockThreshold: {
    type: Number,
    default: 5,
    min: 0,
  },
  lastRestockedAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

inventorySchema.index({ productId: 1, warehouseId: 1 }, { unique: true });

const Inventory = mongoose.models.inventory || mongoose.model('inventory', inventorySchema);

export default Inventory;