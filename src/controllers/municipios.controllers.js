import { pool } from '../db.js';
import { createClient } from "@supabase/supabase-js";

//INVESTIGAR MANEJO DE ERROR CON "EXPRESS PROMISE ROUTER"

const supabaseUrl ='https://gcxbjetacwzogfnurtjk.supabase.co'
const supabaseKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjeGJqZXRhY3d6b2dmbnVydGprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTMxNDY0MTYsImV4cCI6MjAyODcyMjQxNn0.v0x91AyWKz3D9q6IRT4prO5x9COOjaEcetfH_3DPgfo'

const supabase = createClient(supabaseUrl, supabaseKey);


// Obtener todos los municipios.
export async function getMunicipios(req, res) {
    try {
        const { data } = await supabase
        .from('municipios')
        .select('*')
        console.log({ data })
        res.json(data)
    } catch (error) {
        return res.status(500).json('Ha ocurrido un error');
    }
}
