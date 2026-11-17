import { Router } from 'express';

// Controllers
import {
    createPsychomotorHistory,
    updatePsychomotorHistory,
    getPsychomotorHistoryByPatientId,
    deletePsychomotorHistory,
} from '../controllers/psychomotor_history.controllers.js';

const router = Router();

router.post('/antecedentes_psicomotores', createPsychomotorHistory);
router.put('/antecedentes_psicomotores/:patient_id', updatePsychomotorHistory);
router.get('/antecedentes_psicomotores/:patient_id', getPsychomotorHistoryByPatientId);
router.delete('/antecedentes_psicomotores/:patient_id', deletePsychomotorHistory);

export default router;
