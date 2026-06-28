// models/Visitor.js
import mongoose from 'mongoose';

const visitorSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  userAgent: String,
  ipAddress: String,
  country: String,
  city: String,
  referrer: String,
  landingPage: String,
  firstVisit: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const visitorStatsSchema = new mongoose.Schema({
  totalVisits: {
    type: Number,
    default: 0
  },
  todayVisits: {
    type: Number,
    default: 0
  },
  uniqueVisitors: {
    type: Number,
    default: 0
  },
  onlineUsers: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

export const VisitorSession = mongoose.model('VisitorSession', visitorSessionSchema);
export const VisitorStats = mongoose.model('VisitorStats', visitorStatsSchema);

// Alternative: You can also export like this:
// const VisitorSession = mongoose.model('VisitorSession', visitorSessionSchema);
// const VisitorStats = mongoose.model('VisitorStats', visitorStatsSchema);
// export { VisitorSession, VisitorStats };