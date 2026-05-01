import express from 'express';
import * as notificacionesController from '../controllers/notificaciones.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener notificaciones del usuario
router.get('/', notificacionesController.getNotificaciones);

// Obtener contador de no leídas
router.get('/contador', notificacionesController.getContadorNoLeidas);

// Obtener notificación por ID
router.get('/:id', notificacionesController.getNotificacionById);

// Marcar notificación como leída
router.put('/:id/leer', notificacionesController.marcarComoLeida);

// Marcar todas como leídas
router.put('/leer-todas', notificacionesController.marcarTodasComoLeidas);

// Eliminar notificación
router.delete('/:id', notificacionesController.eliminarNotificacion);

// Eliminar todas las leídas
router.delete('/leidas/todas', notificacionesController.eliminarTodasLeidas);

export default router;

