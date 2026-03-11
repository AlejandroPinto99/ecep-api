import { Router } from 'express';
// Controllers
import {
    getPatients,
    createPatient,
    updatePatient,
    deletePatient,
    getPatientById
} from '../controllers/patients.controllers.js';

const router = Router();

router.get('/patients', getPatients);
router.post('/patients', createPatient);
router.put('/patients/:id', updatePatient);
router.delete('/patients/:id', deletePatient);
router.get('/patients/:id', getPatientById);

export default router;