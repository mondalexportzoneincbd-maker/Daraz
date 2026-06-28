import express from 'express';
import sendMessage from '../controllers/sendMessageController.js'; // Import the sendMessage controller

const sendMessageRouter = express.Router();

// Route to handle the POST request for sending the messege
sendMessageRouter.post('/send', sendMessage);  // POST /api/contact/send to send the message

export default sendMessageRouter;
