import mongoose from 'mongoose';

const dynamicProductSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        images: {
            type: [String],
            default: [],
        },
        attributes: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    {
        timestamps: true,
    }
);

const DynamicProduct =
    mongoose.models.dynamic_product || mongoose.model('dynamic_product', dynamicProductSchema);

export default DynamicProduct;