import mongoose from 'mongoose';

const subcategorySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    description: { type: String, trim: true, default: '' },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });

subcategorySchema.index({ category: 1, slug: 1 }, { unique: true });
subcategorySchema.index({ category: 1, sortOrder: 1, name: 1 });
subcategorySchema.index({ name: 'text', description: 'text' });

const Subcategory = mongoose.models.Subcategory || mongoose.model('Subcategory', subcategorySchema);
export default Subcategory;