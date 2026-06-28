import mongoose from 'mongoose';

const inventoryAlertSchema = new mongoose.Schema({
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
    },
    threshold: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ['open', 'resolved'],
        default: 'open',
    },
    resolvedAt: {
        type: Date,
        default: null,
    },
}, { timestamps: true });

const InventoryAlert = mongoose.models.inventoryAlert || mongoose.model('inventoryAlert', inventoryAlertSchema);

export default InventoryAlert;