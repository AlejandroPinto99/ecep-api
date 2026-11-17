import { Router } from 'express';

// Controllers
import {
    getVaccinationSchemes,
    getPatientVaccines,
    createVaccineApplication,
    deleteVaccineApplication,
} from '../controllers/vacunas.controllers.js';

const router = Router();

router.get('/esquemas_vacunacion', getVaccinationSchemes);
router.get('/pacientes/:patient_id/vacunas', getPatientVaccines);
router.post('/vacunas_aplicadas', createVaccineApplication);
router.delete('/vacunas_aplicadas/:id', deleteVaccineApplication);

export default router;
