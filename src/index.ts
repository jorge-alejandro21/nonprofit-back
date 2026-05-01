import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/database';
import authRoutes from './routes/auth.routes';
import donacionesRoutes from './routes/donaciones.routes';
import solicitudesRoutes from './routes/solicitudes.routes';
import inventarioRoutes from './routes/inventario.routes';
import mensajesRoutes from './routes/mensajes.routes';
import adminRoutes from './routes/admin.routes';
import reportesRoutes from './routes/reportes.routes';
import notificacionesRoutes from './routes/notificaciones.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conectar a la base de datos
connectDB();

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/donaciones', donacionesRoutes);
app.use('/api/solicitudes', solicitudesRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/mensajes', mensajesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/notificaciones', notificacionesRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

// Manejo de errores
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err : {},
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

