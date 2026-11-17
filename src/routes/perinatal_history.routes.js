import { Router } from 'express';

// Controllers
import {
    createPerinatalHistory,
    updatePerinatalHistory,
    getPerinatalHistoryByPatientId,
    deletePerinatalHistory,
} from '../controllers/perinatal_history.controllers.js';

const router = Router();

router.post('/antecedentes_perinatales', createPerinatalHistory);
router.put('/antecedentes_perinatales/:patient_id', updatePerinatalHistory);
router.get('/antecedentes_perinatales/:patient_id', getPerinatalHistoryByPatientId);
router.delete('/antecedentes_perinatales/:patient_id', deletePerinatalHistory);

export default router;
