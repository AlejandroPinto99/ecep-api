import { Router } from 'express';

// Controllers
import { getDashboardSummary } from '../controllers/dashboard.controllers.js';

const router = Router();

router.get('/dashboard/resumen', getDashboardSummary);

export default router;
