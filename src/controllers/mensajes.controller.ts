import { Response } from 'express';
import Mensaje from '../models/Mensaje.model';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { notificationService } from '../services/notificationService';

export const getMensajes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tipo } = req.query; // 'enviados' o 'recibidos'
    const filter: any = {};

    if (tipo === 'enviados') {
      filter.remitenteId = req.user._id;
    } else {
      filter.destinatarioId = req.user._id;
    }

    const mensajes = await Mensaje.find(filter)
      .populate('remitenteId', 'nombre email rol')
      .populate('destinatarioId', 'nombre email rol')
      .populate('donacionId')
      .sort({ fechaCreacion: -1 });

    res.json(mensajes);
  } catch (error: any) {
    console.error('Error al obtener mensajes:', error);
    res.status(500).json({ message: 'Error al obtener mensajes', error: error.message });
  }
};

export const getMensajeById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const mensaje = await Mensaje.findById(id)
      .populate('remitenteId', 'nombre email rol')
      .populate('destinatarioId', 'nombre email rol')
      .populate('donacionId');

    if (!mensaje) {
      res.status(404).json({ message: 'Mensaje no encontrado' });
      return;
    }

    // Verificar permisos
    if (
      mensaje.remitenteId.toString() !== req.user._id.toString() &&
      mensaje.destinatarioId.toString() !== req.user._id.toString()
    ) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    // Marcar como leído si el destinatario lo está viendo
    if (mensaje.destinatarioId.toString() === req.user._id.toString() && !mensaje.leido) {
      mensaje.leido = true;
      await mensaje.save();
    }

    res.json(mensaje);
  } catch (error: any) {
    console.error('Error al obtener mensaje:', error);
    res.status(500).json({ message: 'Error al obtener mensaje', error: error.message });
  }
};

export const createMensaje = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const mensajeData = {
      ...req.body,
      remitenteId: req.user._id,
    };

    const mensaje = new Mensaje(mensajeData);
    await mensaje.save();

    const mensajePopulated = await Mensaje.findById(mensaje._id)
      .populate('remitenteId', 'nombre email rol')
      .populate('destinatarioId', 'nombre email rol')
      .populate('donacionId');

    // Crear notificación
    const remitente = mensajePopulated.remitenteId as any;
    if (remitente) {
      await notificationService.notifyMensajeNuevo(mensajePopulated, remitente);
    }

    res.status(201).json(mensajePopulated);
  } catch (error: any) {
    console.error('Error al crear mensaje:', error);
    res.status(500).json({ message: 'Error al crear mensaje', error: error.message });
  }
};

export const marcarComoLeido = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const mensaje = await Mensaje.findById(id);

    if (!mensaje) {
      res.status(404).json({ message: 'Mensaje no encontrado' });
      return;
    }

    // Solo el destinatario puede marcar como leído
    if (mensaje.destinatarioId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    mensaje.leido = true;
    await mensaje.save();

    res.json(mensaje);
  } catch (error: any) {
    console.error('Error al marcar mensaje como leído:', error);
    res.status(500).json({ message: 'Error al marcar mensaje como leído', error: error.message });
  }
};

