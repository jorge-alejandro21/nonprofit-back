import express from 'express';
import { body } from 'express-validator';
import * as solicitudesController from '../controllers/solicitudes.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener todas las solicitudes
router.get('/', solicitudesController.getSolicitudes);

// Obtener solicitud por ID
router.get('/:id', solicitudesController.getSolicitudById);

// Crear solicitud (solo fundaciones)
router.post(
  '/',
  authorize('fundacion'),
  [
    body('tipoArticulo').isIn(['ropa', 'alimentos', 'utensilios', 'medicamentos', 'juguetes', 'muebles', 'tecnologia', 'libros', 'otros']),
    body('descripcion').notEmpty().trim(),
    body('cantidadNecesaria').isInt({ min: 1 }),
    body('prioridad').isIn(['baja', 'media', 'alta', 'urgente']),
  ],
  solicitudesController.createSolicitud
);

// Actualizar solicitud
router.put('/:id', solicitudesController.updateSolicitud);

// Eliminar solicitud
router.delete('/:id', solicitudesController.deleteSolicitud);

export default router;

