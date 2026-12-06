import express from 'express';
import { doctorsList, doctorLogin, doctorProfile, doctorAppointments, doctorCancelAppointment, doctorCompleteAppointment, doctorUpdateAppointment, doctorDashboard, updateDoctorProfile } from '../controllers/doctorController.js';
import { doctorUpdatePayment } from '../controllers/paymentController.js';
import { createConversation, getConversations, getMessages, sendMessage, attachDoctorActor } from '../controllers/chatController.js';
import authDoctor from '../middleware/authDoctor.js';
import upload from '../middleware/multer.js';

const doctorRouter = express.Router();

doctorRouter.get('/doctors-list', doctorsList);
doctorRouter.post('/login', doctorLogin);
doctorRouter.get('/profile', authDoctor, doctorProfile);
doctorRouter.post('/update-profile', authDoctor, upload.single('image'), updateDoctorProfile);
doctorRouter.get('/dashboard', authDoctor, doctorDashboard);
doctorRouter.get('/appointments', authDoctor, doctorAppointments);
doctorRouter.post('/cancel-appointment', authDoctor, doctorCancelAppointment);
doctorRouter.post('/complete-appointment', authDoctor, doctorCompleteAppointment);
doctorRouter.post('/update-appointment', authDoctor, doctorUpdateAppointment);
doctorRouter.post('/update-payment', authDoctor, doctorUpdatePayment);

// Chat (doctor)
doctorRouter.post('/chat/conversations', authDoctor, attachDoctorActor, createConversation);
doctorRouter.get('/chat/conversations', authDoctor, attachDoctorActor, getConversations);
doctorRouter.get('/chat/conversations/:conversationId/messages', authDoctor, attachDoctorActor, getMessages);
doctorRouter.post('/chat/conversations/:conversationId/messages', authDoctor, attachDoctorActor, sendMessage);

export default doctorRouter;
