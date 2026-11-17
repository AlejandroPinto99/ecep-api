import { Router } from 'express';

// Controllers
import {
    getDiseaseParameters,
    getDiseaseHistoryByPatientId,
    createDiseaseHistory,
} from '../controllers/historial_enfermedades.controllers.js';

const router = Router();

router.get('/parametros_historial_enfermedades', getDiseaseParameters);
router.get('/historial_enfermedades/:patient_id', getDiseaseHistoryByPatientId);
router.post('/historial_enfermedades', createDiseaseHistory);

export default router;
