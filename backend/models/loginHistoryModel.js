import mongoose from 'mongoose';

const loginHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  device: {
    type: String,
    default: 'Unknown',
  },
  ip: {
    type: String,
    default: 'Unknown',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true // adds createdAt and updatedAt fields
});

// Prevent model overwrite on hot-reload (especially useful in dev/Render)
const LoginHistory = mongoose.models.LoginHistory || mongoose.model('LoginHistory', loginHistorySchema);
export default LoginHistory;
