import mongoose from 'mongoose';

// Define the schema for the subscription
const subscriptionSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  dateSubscribed: { type: Date, required: true, default: Date.now },
});

// Create a Mongoose model for the subscription
const subscriptionModel = mongoose.models.subscription || mongoose.model('subscription', subscriptionSchema);

export default subscriptionModel;
