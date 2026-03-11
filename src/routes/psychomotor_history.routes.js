import { Router } from 'express';

// Controllers
import { getPsychomotorParameters } from '../controllers/psychomotor_history.controllers.js';

const router = Router();

router.get('/antecedentes_psicomotores/parametros', getPsychomotorParameters);

export default router;