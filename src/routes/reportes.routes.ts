import express from 'express';
import * as reportesController from '../controllers/reportes.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener reporte de impacto
router.get('/impacto', reportesController.getReporteImpacto);

// Obtener estadísticas generales
router.get('/estadisticas', reportesController.getEstadisticas);

export default router;

