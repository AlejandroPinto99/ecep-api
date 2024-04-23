import { Router } from 'express';
import { createClient } from "@supabase/supabase-js";

// Controllers
import {
    getMunicipios,
} from '../controllers/municipios.controllers.js';

const router = Router();

router.get('/municipios', getMunicipios);

export default router;