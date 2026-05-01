import express from 'express';
import { body } from 'express-validator';
import * as mensajesController from '../controllers/mensajes.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener mensajes del usuario
router.get('/', mensajesController.getMensajes);

// Obtener mensaje por ID
router.get('/:id', mensajesController.getMensajeById);

// Crear mensaje
router.post(
  '/',
  [
    body('destinatarioId').notEmpty(),
    body('asunto').notEmpty().trim(),
    body('contenido').notEmpty().trim(),
  ],
  mensajesController.createMensaje
);

// Marcar mensaje como leído
router.put('/:id/leer', mensajesController.marcarComoLeido);

export default router;

