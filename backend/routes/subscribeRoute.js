import express from 'express';
import {
    subscribeController,
    getSubscriberCount,
} from '../controllers/subscribeController.js';

const subscribeRouter = express.Router();

subscribeRouter.post('/subscribe', subscribeController);
subscribeRouter.get('/subscribe/count', getSubscriberCount);

export default subscribeRouter;