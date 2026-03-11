import { Router } from 'express';

// Controllers
import {
    getDistritos,
} from '../controllers/distritos.controllers.js';

const router = Router();

router.get('/distritos', getDistritos);

export default router;