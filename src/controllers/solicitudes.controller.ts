import { Response } from 'express';
import Solicitud from '../models/Solicitud.model';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { notificationService } from '../services/notificationService';

export const getSolicitudes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fundacionId, tipoArticulo, estado } = req.query;
    const filter: any = {};

    // Si es fundación, solo ver sus solicitudes
    if (req.user.rol === 'fundacion') {
      filter.fundacionId = req.user._id;
    }

    // Filtros adicionales
    if (fundacionId && req.user.rol === 'super_administrador') {
      filter.fundacionId = fundacionId;
    }
    if (tipoArticulo) filter.tipoArticulo = tipoArticulo;
    if (estado) filter.estado = estado;

    const solicitudes = await Solicitud.find(filter)
      .populate('fundacionId', 'nombre email')
      .populate('donacionAsignadaId')
      .sort({ prioridad: 1, fechaCreacion: -1 });

    res.json(solicitudes);
  } catch (error: any) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({ message: 'Error al obtener solicitudes', error: error.message });
  }
};

export const getSolicitudById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const solicitud = await Solicitud.findById(id)
      .populate('fundacionId', 'nombre email telefono')
      .populate('donacionAsignadaId');

    if (!solicitud) {
      res.status(404).json({ message: 'Solicitud no encontrada' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'fundacion' && solicitud.fundacionId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    res.json(solicitud);
  } catch (error: any) {
    console.error('Error al obtener solicitud:', error);
    res.status(500).json({ message: 'Error al obtener solicitud', error: error.message });
  }
};

export const createSolicitud = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const solicitudData = {
      ...req.body,
      fundacionId: req.user._id,
      estado: 'pendiente',
      cantidadRecibida: 0,
    };

    const solicitud = new Solicitud(solicitudData);
    await solicitud.save();

    const solicitudPopulated = await Solicitud.findById(solicitud._id)
      .populate('fundacionId', 'nombre email');

    // Crear notificaciones
    const fundacion = solicitudPopulated.fundacionId as any;
    if (fundacion) {
      await notificationService.notifySolicitudCreada(solicitudPopulated, fundacion);
    }

    res.status(201).json(solicitudPopulated);
  } catch (error: any) {
    console.error('Error al crear solicitud:', error);
    res.status(500).json({ message: 'Error al crear solicitud', error: error.message });
  }
};

export const updateSolicitud = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const solicitud = await Solicitud.findById(id);

    if (!solicitud) {
      res.status(404).json({ message: 'Solicitud no encontrada' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'fundacion' && solicitud.fundacionId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado para actualizar esta solicitud' });
      return;
    }

    Object.assign(solicitud, req.body);

    // Actualizar estado según cantidad recibida
    if (solicitud.cantidadRecibida >= solicitud.cantidadNecesaria) {
      solicitud.estado = 'completada';
    } else if (solicitud.cantidadRecibida > 0) {
      solicitud.estado = 'parcialmente_cubierta';
    }

    await solicitud.save();

    const solicitudPopulated = await Solicitud.findById(solicitud._id)
      .populate('fundacionId', 'nombre email')
      .populate('donacionAsignadaId');

    res.json(solicitudPopulated);
  } catch (error: any) {
    console.error('Error al actualizar solicitud:', error);
    res.status(500).json({ message: 'Error al actualizar solicitud', error: error.message });
  }
};

export const deleteSolicitud = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const solicitud = await Solicitud.findById(id);

    if (!solicitud) {
      res.status(404).json({ message: 'Solicitud no encontrada' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'fundacion' && solicitud.fundacionId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado para eliminar esta solicitud' });
      return;
    }

    await solicitud.deleteOne();
    res.json({ message: 'Solicitud eliminada correctamente' });
  } catch (error: any) {
    console.error('Error al eliminar solicitud:', error);
    res.status(500).json({ message: 'Error al eliminar solicitud', error: error.message });
  }
};

