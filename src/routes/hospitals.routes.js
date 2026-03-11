import { Router } from 'express';

//Controllers
import { getHospitals } from '../controllers/hospitals.controllers.js';

const router = Router();

router.get('/hospitales', getHospitals);

export default router;