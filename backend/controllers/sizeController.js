import recommendSize from '../utils/sizeRecommender.js';

export const getSizeRecommendation = (req, res) => {
  try {
    const { height, weight, bodyType } = req.body;
    const size = recommendSize(height, weight, bodyType);
    if (!size) return res.status(400).json({ success: false, message: 'Invalid data' });
    res.json({ success: true, size });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};