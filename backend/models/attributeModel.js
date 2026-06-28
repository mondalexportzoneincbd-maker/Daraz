import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
}, { _id: false });

const attributeSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    key: { type: String, required: true, lowercase: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Subcategory', required: true, index: true },
    inputType: {
        type: String,
        enum: ['text', 'number', 'select', 'multiselect', 'boolean', 'date'],
        default: 'text'
    },
    options: [optionSchema],
    unit: { type: String, trim: true, default: '' },
    isRequired: { type: Boolean, default: false },
    isFilterable: { type: Boolean, default: true, index: true },
    isVariant: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    validation: {
        min: Number,
        max: Number,
        regex: String,
        minLength: Number,
        maxLength: Number
    },
    isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });

attributeSchema.index({ subcategory: 1, key: 1 }, { unique: true });
attributeSchema.index({ subcategory: 1, isActive: 1, sortOrder: 1 });
attributeSchema.index({ subcategory: 1, isFilterable: 1, isActive: 1 });

const Attribute = mongoose.models.Attribute || mongoose.model('Attribute', attributeSchema);
export default Attribute;