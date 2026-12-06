import express from 'express';
import { addDoctor, adminLogin, doctorList, getSettings, updateSettings, resetSettings, adminDashboard, appointmentsAdmin, appointmentCancel, appointmentComplete, appointmentUpdate, patientsList, setPatientStatus, updatePatient, setPatientRole, rolesList, addRole, updateRole, deleteRole, addUser } from '../controllers/adminController.js';
import { adminUpdatePayment } from '../controllers/paymentController.js';
import { changeAvailability } from '../controllers/doctorController.js';
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';

const adminRouter = express.Router();

adminRouter.post('/add-doctor', adminAuth, upload.single('image'), addDoctor);
adminRouter.post('/change-availability', adminAuth, changeAvailability);
adminRouter.get('/doctor-list', adminAuth, doctorList);
adminRouter.post('/login', adminLogin);
adminRouter.get('/dashboard', adminAuth, adminDashboard);
adminRouter.get('/appointments', adminAuth, appointmentsAdmin);
adminRouter.get('/patients', adminAuth, patientsList);
adminRouter.get('/patient-list', adminAuth, patientsList); // backward/alias
adminRouter.post('/add-user', adminAuth, addUser);
adminRouter.post('/set-patient-status', adminAuth, setPatientStatus);
adminRouter.post('/update-patient', adminAuth, updatePatient);
adminRouter.post('/set-patient-role', adminAuth, setPatientRole);
adminRouter.get('/roles', adminAuth, rolesList);
adminRouter.post('/add-role', adminAuth, addRole);
adminRouter.post('/update-role', adminAuth, updateRole);
adminRouter.post('/delete-role', adminAuth, deleteRole);
adminRouter.post('/cancel-appointment', adminAuth, appointmentCancel);
adminRouter.post('/complete-appointment', adminAuth, appointmentComplete);
adminRouter.post('/update-appointment', adminAuth, appointmentUpdate);
adminRouter.post('/update-payment', adminAuth, adminUpdatePayment);
adminRouter.get('/settings', adminAuth, getSettings);
adminRouter.put('/update-settings', adminAuth, updateSettings);
adminRouter.post('/reset-settings', adminAuth, resetSettings);

export default adminRouter;
