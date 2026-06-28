import express from 'express';
import { sendSMS, getSMSStatus } from '../controllers/smsController.js';

const smsRouter = express.Router();

smsRouter.get('/status', getSMSStatus);
smsRouter.post('/send', sendSMS);

export default smsRouter;