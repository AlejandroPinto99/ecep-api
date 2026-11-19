import express from 'express';
import patientsRoutes from './routes/patients.routes.js';
import municipiosRouter from './routes/municipios.routes.js'
import distritosRouter from './routes/distritos.routes.js'
import departmentsRouter from './routes/departments.routes.js'
import hospitalRouter from './routes/hospitals.routes.js';
import psychomotorHistoryRouter from './routes/psychomotor_history.routes.js';
import perinatalHistoryRouter from './routes/perinatal_history.routes.js';
import historialEnfermedadesRouter from './routes/historial_enfermedades.routes.js';
import sustanciasIngeridasRouter from './routes/sustancias_ingeridas.routes.js';
import consultasRouter from './routes/consultas.routes.js';
import vacunasRouter from './routes/vacunas.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import cors from 'cors';

const app = express();
app.use(cors());

app.use(express.json());
app.use(patientsRoutes);
app.use(departmentsRouter);
app.use(municipiosRouter);
app.use(distritosRouter);
app.use(psychomotorHistoryRouter)
app.use(hospitalRouter);
app.use(perinatalHistoryRouter);
app.use(historialEnfermedadesRouter);
app.use(sustanciasIngeridasRouter);
app.use(consultasRouter);
app.use(vacunasRouter);
app.use(dashboardRouter);

app.use((req, res, next) => {
    res.status(404).json({
        message: "Endpoint not found",
    })
})

export default app;