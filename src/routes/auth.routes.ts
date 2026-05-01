import express from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = express.Router();

// Registro
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('nombre').notEmpty().trim(),
    body('rol').isIn(['donante', 'fundacion', 'voluntariado']),
  ],
  authController.register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  authController.login
);

// Obtener usuario actual
router.get('/me', authenticate, authController.getCurrentUser);

// Actualizar usuario
router.put('/users/:id', authenticate, authController.updateUser);

// Logout (solo limpiar token en frontend)
router.post('/logout', authenticate, (req, res) => {
  res.json({ message: 'Sesión cerrada correctamente' });
});

export default router;

