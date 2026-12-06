import express from 'express';
import { registerUser, loginUser, getProfile, updateProfile, forgotPassword, resetPassword } from '../controllers/userController.js';
import { bookAppointment, listAppointments, cancelAppointment, rescheduleAppointment } from '../controllers/appointmentController.js';
import { payAppointment, getReceipt } from '../controllers/paymentController.js';
import { createConversation, getConversations, getMessages, sendMessage, attachUserActor } from '../controllers/chatController.js';
import userAuth from '../middleware/userAuth.js';
import upload from '../middleware/multer.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/forgot-password', forgotPassword);
userRouter.post('/reset-password', resetPassword);
userRouter.get('/get-profile', userAuth, getProfile);
userRouter.post('/get-profile', userAuth, getProfile); // backward compat
userRouter.post('/update-profile', userAuth, upload.single('image'), updateProfile);
userRouter.post('/book-appointment', userAuth, bookAppointment);
userRouter.get('/appointments', userAuth, listAppointments);
userRouter.post('/cancel-appointment', userAuth, cancelAppointment);
userRouter.post('/reschedule-appointment', userAuth, rescheduleAppointment);
userRouter.post('/pay-appointment', userAuth, payAppointment);
userRouter.post('/pay', userAuth, payAppointment); // alias
userRouter.get('/receipt/:appointmentId', userAuth, getReceipt);

// Chat (patient)
userRouter.post('/chat/conversations', userAuth, attachUserActor, createConversation);
userRouter.get('/chat/conversations', userAuth, attachUserActor, getConversations);
userRouter.get('/chat/conversations/:conversationId/messages', userAuth, attachUserActor, getMessages);
userRouter.post('/chat/conversations/:conversationId/messages', userAuth, attachUserActor, sendMessage);

export default userRouter;
