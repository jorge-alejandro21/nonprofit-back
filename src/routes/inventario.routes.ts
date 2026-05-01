import express from 'express';
import * as inventarioController from '../controllers/inventario.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener inventario (solo fundaciones)
router.get('/', authorize('fundacion', 'super_administrador'), inventarioController.getInventario);

// Obtener item de inventario por ID
router.get('/:id', authorize('fundacion', 'super_administrador'), inventarioController.getInventarioItemById);

// Agregar item al inventario (cuando se recibe una donación)
router.post('/', authorize('fundacion', 'super_administrador'), inventarioController.addToInventario);

// Actualizar item de inventario
router.put('/:id', authorize('fundacion', 'super_administrador'), inventarioController.updateInventarioItem);

export default router;

