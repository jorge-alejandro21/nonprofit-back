import { Response } from 'express';
import Notificacion from '../models/Notificacion.model';
import { AuthRequest } from '../middleware/auth.middleware';

export const getNotificaciones = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { leida, tipo, limit = 50, page = 1 } = req.query;
    const filter: any = {
      usuarioId: req.user._id,
    };

    if (leida !== undefined) {
      filter.leida = leida === 'true';
    }

    if (tipo) {
      filter.tipo = tipo;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [notificaciones, total] = await Promise.all([
      Notificacion.find(filter)
        .sort({ fechaCreacion: -1 })
        .limit(Number(limit))
        .skip(skip),
      Notificacion.countDocuments(filter),
    ]);

    res.json({
      notificaciones,
      paginacion: {
        total,
        pagina: Number(page),
        limite: Number(limit),
        totalPaginas: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    console.error('Error al obtener notificaciones:', error);
    res.status(500).json({ message: 'Error al obtener notificaciones', error: error.message });
  }
};

export const getNotificacionById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const notificacion = await Notificacion.findById(id);

    if (!notificacion) {
      res.status(404).json({ message: 'Notificación no encontrada' });
      return;
    }

    // Verificar que la notificación pertenece al usuario
    if (notificacion.usuarioId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    // Marcar como leída si no lo está
    if (!notificacion.leida) {
      notificacion.leida = true;
      notificacion.fechaLectura = new Date();
      await notificacion.save();
    }

    res.json(notificacion);
  } catch (error: any) {
    console.error('Error al obtener notificación:', error);
    res.status(500).json({ message: 'Error al obtener notificación', error: error.message });
  }
};

export const marcarComoLeida = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const notificacion = await Notificacion.findById(id);

    if (!notificacion) {
      res.status(404).json({ message: 'Notificación no encontrada' });
      return;
    }

    // Verificar que la notificación pertenece al usuario
    if (notificacion.usuarioId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    notificacion.leida = true;
    notificacion.fechaLectura = new Date();
    await notificacion.save();

    res.json(notificacion);
  } catch (error: any) {
    console.error('Error al marcar notificación como leída:', error);
    res.status(500).json({ message: 'Error al marcar notificación como leída', error: error.message });
  }
};

export const marcarTodasComoLeidas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await Notificacion.updateMany(
      { usuarioId: req.user._id, leida: false },
      { leida: true, fechaLectura: new Date() }
    );

    res.json({ message: 'Todas las notificaciones fueron marcadas como leídas' });
  } catch (error: any) {
    console.error('Error al marcar todas las notificaciones como leídas:', error);
    res.status(500).json({ message: 'Error al marcar todas las notificaciones como leídas', error: error.message });
  }
};

export const getContadorNoLeidas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const count = await Notificacion.countDocuments({
      usuarioId: req.user._id,
      leida: false,
    });

    res.json({ count });
  } catch (error: any) {
    console.error('Error al obtener contador de no leídas:', error);
    res.status(500).json({ message: 'Error al obtener contador', error: error.message });
  }
};

export const eliminarNotificacion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const notificacion = await Notificacion.findById(id);

    if (!notificacion) {
      res.status(404).json({ message: 'Notificación no encontrada' });
      return;
    }

    // Verificar que la notificación pertenece al usuario
    if (notificacion.usuarioId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    await notificacion.deleteOne();
    res.json({ message: 'Notificación eliminada correctamente' });
  } catch (error: any) {
    console.error('Error al eliminar notificación:', error);
    res.status(500).json({ message: 'Error al eliminar notificación', error: error.message });
  }
};

export const eliminarTodasLeidas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await Notificacion.deleteMany({
      usuarioId: req.user._id,
      leida: true,
    });

    res.json({ message: `${result.deletedCount} notificaciones eliminadas` });
  } catch (error: any) {
    console.error('Error al eliminar notificaciones leídas:', error);
    res.status(500).json({ message: 'Error al eliminar notificaciones', error: error.message });
  }
};

