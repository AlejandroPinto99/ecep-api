import { Router } from 'express';

//Controllers
import { getDepartments } from '../controllers/departments.controllers.js';

const router = Router();

router.get('/departamentos', getDepartments);

export default router;