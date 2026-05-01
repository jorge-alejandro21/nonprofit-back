import { Response } from 'express';
import Inventario from '../models/Inventario.model';
import Donacion from '../models/Donacion.model';
import { AuthRequest } from '../middleware/auth.middleware';

export const getInventario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filter: any = {};

    // Si es fundación, solo ver su inventario
    if (req.user.rol === 'fundacion') {
      filter.fundacionId = req.user._id;
    }

    const inventario = await Inventario.find(filter)
      .populate('donacionId')
      .populate('fundacionId', 'nombre email')
      .sort({ fechaEntrada: -1 });

    res.json(inventario);
  } catch (error: any) {
    console.error('Error al obtener inventario:', error);
    res.status(500).json({ message: 'Error al obtener inventario', error: error.message });
  }
};

export const getInventarioItemById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const item = await Inventario.findById(id)
      .populate('donacionId')
      .populate('fundacionId', 'nombre email');

    if (!item) {
      res.status(404).json({ message: 'Item no encontrado' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'fundacion' && item.fundacionId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado' });
      return;
    }

    res.json(item);
  } catch (error: any) {
    console.error('Error al obtener item:', error);
    res.status(500).json({ message: 'Error al obtener item', error: error.message });
  }
};

export const addToInventario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { donacionId } = req.body;

    // Verificar que la donación existe y está entregada
    const donacion = await Donacion.findById(donacionId);
    if (!donacion) {
      res.status(404).json({ message: 'Donación no encontrada' });
      return;
    }

    if (donacion.estado !== 'entregada') {
      res.status(400).json({ message: 'La donación debe estar entregada para agregarla al inventario' });
      return;
    }

    // Verificar que la fundación es la asignada
    if (req.user.rol === 'fundacion' && donacion.fundacionAsignadaId?.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado para agregar esta donación al inventario' });
      return;
    }

    const inventarioItem = new Inventario({
      fundacionId: donacion.fundacionAsignadaId || req.user._id,
      donacionId: donacion._id,
      tipoArticulo: donacion.tipoArticulo,
      descripcion: donacion.descripcion,
      cantidad: donacion.cantidad,
      estado: 'disponible',
    });

    await inventarioItem.save();

    const itemPopulated = await Inventario.findById(inventarioItem._id)
      .populate('donacionId')
      .populate('fundacionId', 'nombre email');

    res.status(201).json(itemPopulated);
  } catch (error: any) {
    console.error('Error al agregar al inventario:', error);
    res.status(500).json({ message: 'Error al agregar al inventario', error: error.message });
  }
};

export const updateInventarioItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const item = await Inventario.findById(id);

    if (!item) {
      res.status(404).json({ message: 'Item no encontrado' });
      return;
    }

    // Verificar permisos
    if (req.user.rol === 'fundacion' && item.fundacionId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'No autorizado para actualizar este item' });
      return;
    }

    Object.assign(item, req.body);
    await item.save();

    const itemPopulated = await Inventario.findById(item._id)
      .populate('donacionId')
      .populate('fundacionId', 'nombre email');

    res.json(itemPopulated);
  } catch (error: any) {
    console.error('Error al actualizar item:', error);
    res.status(500).json({ message: 'Error al actualizar item', error: error.message });
  }
};

