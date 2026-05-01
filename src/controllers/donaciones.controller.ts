import { Response } from 'express';
import Donacion from '../models/Donacion.model';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { notificationService } from '../services/notificationService';

export const getDonaciones = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tipoArticulo, estado, donanteId } = req.query;
    const filter: any = {};

    // Si es donante, solo ver sus donaciones
    if (req.user.rol === 'donante') {
      filter.donanteId = req.user._id;
    }

    // Si es fundación, solo ver donaciones disponibles o asignadas a ella
    if (req.user.rol === 'fundacion') {
      filter.$or = [
        { estado: 'disponible' },
        { fundacionAsignadaId: req.user._id },
      ];
    }

    // Si es voluntariado, ver donaciones asignadas a él
    if (req.user.rol === 'voluntariado') {
      filter.voluntarioAsignadoId = req.user._id;
    }

    // Filtros adicionales
    if (tipoArticulo) filter.tipoArticulo = tipoArticulo;
    if (estado) filter.estado = estado;
    if (donanteId && req.user.rol === 'super_administrador') {
      filter.donanteId = donanteId;
    }

    const donaciones = await Donacion.find(filter)
      .populate('donanteId', 'nombre email')
      .populate('fundacionAsignadaId', 'nombre email')
      .populate('voluntarioAsignadoId', 'nombre email')
      .sort({ fechaCreacion: -1 });

    res.json(donaciones);
  } catch (error: any) {
    console.error('Error al obtener donaciones:', error);
    res.status(500).json({ message: 'Error al obtener donaciones', error: error.message });
  }
};

export const getDonacionById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const donacion = await Donacion.findById(id)
      .populate('donanteId', 'nombre email telefono')
      .populate('fundacionAsignadaId', 'nombre email telefono')
      .populate('voluntarioAsignadoId', 'nombre email telefono');

    if (!donacion) {
      res.status(404).json({ message: 'Donación no encontrada' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'donante' && donacion.donanteId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    res.json(donacion);
  } catch (error: any) {
    console.error('Error al obtener donación:', error);
    res.status(500).json({ message: 'Error al obtener donación', error: error.message });
  }
};

export const createDonacion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const donacionData = {
      ...req.body,
      donanteId: req.user._id,
      estado: 'disponible',
    };

    const donacion = new Donacion(donacionData);
    await donacion.save();

    const donacionPopulated = await Donacion.findById(donacion._id)
      .populate('donanteId', 'nombre email');

    // Crear notificaciones
    const donante = await User.findById(req.user._id);
    if (donante) {
      await notificationService.notifyDonacionCreada(donacionPopulated, donante);
    }

    res.status(201).json(donacionPopulated);
  } catch (error: any) {
    console.error('Error al crear donación:', error);
    res.status(500).json({ message: 'Error al crear donación', error: error.message });
  }
};

export const updateDonacion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const donacion = await Donacion.findById(id);

    if (!donacion) {
      res.status(404).json({ message: 'Donación no encontrada' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'donante' && donacion.donanteId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado para actualizar esta donación' });
      return;
    }

    const estadoAnterior = donacion.estado;
    Object.assign(donacion, req.body);
    await donacion.save();

    const donacionPopulated = await Donacion.findById(donacion._id)
      .populate('donanteId', 'nombre email')
      .populate('fundacionAsignadaId', 'nombre email')
      .populate('voluntarioAsignadoId', 'nombre email');

    // Si cambió a entregada, notificar
    if (estadoAnterior !== 'entregada' && donacion.estado === 'entregada') {
      const fundacion = donacionPopulated.fundacionAsignadaId as any;
      if (fundacion) {
        await notificationService.notifyDonacionEntregada(donacionPopulated, fundacion);
      }
    }

    res.json(donacionPopulated);
  } catch (error: any) {
    console.error('Error al actualizar donación:', error);
    res.status(500).json({ message: 'Error al actualizar donación', error: error.message });
  }
};

export const deleteDonacion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const donacion = await Donacion.findById(id);

    if (!donacion) {
      res.status(404).json({ message: 'Donación no encontrada' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'donante' && donacion.donanteId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado para eliminar esta donación' });
      return;
    }

    // Solo se puede eliminar si está disponible o cancelada
    if (donacion.estado !== 'disponible' && donacion.estado !== 'cancelada') {
      res.status(400).json({ message: 'No se puede eliminar una donación en proceso' });
      return;
    }

    await donacion.deleteOne();
    res.json({ message: 'Donación eliminada correctamente' });
  } catch (error: any) {
    console.error('Error al eliminar donación:', error);
    res.status(500).json({ message: 'Error al eliminar donación', error: error.message });
  }
};

export const asignarDonacion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { fundacionId, voluntarioId } = req.body;

    const donacion = await Donacion.findById(id);
    if (!donacion) {
      res.status(404).json({ message: 'Donación no encontrada' });
      return;
    }

    if (donacion.estado !== 'disponible') {
      res.status(400).json({ message: 'La donación no está disponible' });
      return;
    }

    let fundacion: any = null;
    let voluntario: any = null;

    // Asignar a fundación
    if (fundacionId) {
      donacion.fundacionAsignadaId = fundacionId;
      donacion.estado = 'asignada';
      donacion.fechaAsignacion = new Date();
      fundacion = await User.findById(fundacionId);
    }

    // Asignar a voluntario
    if (voluntarioId) {
      donacion.voluntarioAsignadoId = voluntarioId;
      if (donacion.estado === 'asignada') {
        donacion.estado = 'en_camino';
      }
      voluntario = await User.findById(voluntarioId);
    }

    await donacion.save();

    const donacionPopulated = await Donacion.findById(donacion._id)
      .populate('donanteId', 'nombre email')
      .populate('fundacionAsignadaId', 'nombre email')
      .populate('voluntarioAsignadoId', 'nombre email');

    // Crear notificaciones
    if (fundacion) {
      await notificationService.notifyDonacionAsignada(
        donacionPopulated,
        fundacion,
        voluntario
      );
    }

    // Si se asignó voluntario y cambió a en_camino
    if (voluntario && donacion.estado === 'en_camino') {
      await notificationService.notifyDonacionEnCamino(donacionPopulated, voluntario);
    }

    res.json(donacionPopulated);
  } catch (error: any) {
    console.error('Error al asignar donación:', error);
    res.status(500).json({ message: 'Error al asignar donación', error: error.message });
  }
};

