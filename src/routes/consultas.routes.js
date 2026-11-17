import { Router } from 'express';

// Controllers
import {
    getRevisionParameters,
    getLabExamParameters,
    getConsultas,
    getConsultasByPatientId,
    getConsultaById,
    createConsulta,
    updateConsulta,
    deleteConsulta,
} from '../controllers/consultas.controllers.js';
import { getGrowthCurves } from '../controllers/curvas_crecimiento.controllers.js';

const router = Router();

router.get('/parametros_revision_fisica', getRevisionParameters);
router.get('/parametros_examen_laboratorio', getLabExamParameters);
router.get('/consultas', getConsultas);
router.get('/consultas/paciente/:patient_id',getConsultasByPatientId);
router.get('/consultas/:id/curva_crecimiento', getGrowthCurves);
router.get('/consultas/:id', getConsultaById);
router.post('/consultas', createConsulta);
router.put('/consultas/:id', updateConsulta);
router.delete('/consultas/:id', deleteConsulta);

export default router;
