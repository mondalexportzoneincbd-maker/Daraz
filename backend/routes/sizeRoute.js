import express from 'express';
import { getSizeRecommendation } from '../controllers/sizeController.js';

const sizeRouter = express.Router();

sizeRouter.post('/recommend', getSizeRecommendation);

export default sizeRouter