import express from 'express';
import { body } from 'express-validator';
import * as donacionesController from '../controllers/donaciones.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener todas las donaciones
router.get('/', donacionesController.getDonaciones);

// Obtener donación por ID
router.get('/:id', donacionesController.getDonacionById);

// Crear donación (solo donantes y admin)
router.post(
  '/',
  authorize('donante', 'super_administrador'),
  [
    body('tipoArticulo').isIn(['ropa', 'alimentos', 'utensilios', 'medicamentos', 'juguetes', 'muebles', 'tecnologia', 'libros', 'otros']),
    body('descripcion').notEmpty().trim(),
    body('cantidad').isInt({ min: 1 }),
    body('estadoArticulo').isIn(['nuevo', 'usado', 'reparado']),
    body('fechaDisponible').isISO8601(),
    body('ubicacionRecoleccion').notEmpty().trim(),
  ],
  donacionesController.createDonacion
);

// Actualizar donación
router.put('/:id', donacionesController.updateDonacion);

// Eliminar donación
router.delete('/:id', donacionesController.deleteDonacion);

// Asignar donación a fundación
router.post('/:id/asignar', donacionesController.asignarDonacion);

export default router;

