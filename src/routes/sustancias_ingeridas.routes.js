import { Router } from 'express';

// Controllers
import {
    getSubstanceParameters,
    getSubstanceHistoryByPatientId,
    createSubstanceHistory,
} from '../controllers/sustancias_ingeridas.controllers.js';

const router = Router();

router.get('/sustancias', getSubstanceParameters);
router.get('/sustancias_ingeridas_madre/:patient_id', getSubstanceHistoryByPatientId);
router.post('/sustancias_ingeridas_madre', createSubstanceHistory);

export default router;
