import express from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = express.Router();

// Todas las rutas requieren autenticación y rol de super administrador
router.use(authenticate);
router.use(authorize('super_administrador'));

// Gestión de usuarios
router.get('/usuarios', adminController.getUsuarios);
router.get('/usuarios/:id', adminController.getUsuarioById);
router.put('/usuarios/:id', adminController.updateUsuario);
router.delete('/usuarios/:id', adminController.deleteUsuario);

// Validación de fundaciones
router.get('/fundaciones', adminController.getFundacionesPendientes);
router.put('/fundaciones/:id/validar', adminController.validarFundacion);

// Gestión de voluntarios
router.get('/voluntarios', adminController.getVoluntarios);
router.put('/voluntarios/:id', adminController.updateVoluntario);

// Configuración del sistema
router.get('/configuracion', adminController.getConfiguracion);
router.put('/configuracion', adminController.updateConfiguracion);

export default router;

