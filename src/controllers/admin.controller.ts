import { Response } from 'express';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { notificationService } from '../services/notificationService';

export const getUsuarios = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rol, activo } = req.query;
    const filter: any = {};

    if (rol) filter.rol = rol;
    if (activo !== undefined) filter.activo = activo === 'true';

    const usuarios = await User.find(filter).select('-password').sort({ fechaCreacion: -1 });
    res.json(usuarios);
  } catch (error: any) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ message: 'Error al obtener usuarios', error: error.message });
  }
};

export const getUsuarioById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const usuario = await User.findById(id).select('-password');

    if (!usuario) {
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    res.json(usuario);
  } catch (error: any) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ message: 'Error al obtener usuario', error: error.message });
  }
};

export const updateUsuario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // No permitir cambiar el rol a super_administrador desde aquí
    if (updateData.rol === 'super_administrador') {
      delete updateData.rol;
    }

    const usuario = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    if (!usuario) {
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    res.json(usuario);
  } catch (error: any) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ message: 'Error al actualizar usuario', error: error.message });
  }
};

export const deleteUsuario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // No permitir eliminar super administradores
    const usuario = await User.findById(id);
    if (usuario?.rol === 'super_administrador') {
      res.status(400).json({ message: 'No se puede eliminar un super administrador' });
      return;
    }

    await User.findByIdAndDelete(id);
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error: any) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ message: 'Error al eliminar usuario', error: error.message });
  }
};

export const getFundacionesPendientes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { validada } = req.query;
    const filter: any = { rol: 'fundacion' };

    if (validada !== undefined) {
      filter.validada = validada === 'true';
    }

    const fundaciones = await User.find(filter).select('-password').sort({ fechaCreacion: -1 });
    res.json(fundaciones);
  } catch (error: any) {
    console.error('Error al obtener fundaciones:', error);
    res.status(500).json({ message: 'Error al obtener fundaciones', error: error.message });
  }
};

export const validarFundacion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const fundacion = await User.findById(id);

    if (!fundacion || fundacion.rol !== 'fundacion') {
      res.status(404).json({ message: 'Fundación no encontrada' });
      return;
    }

    fundacion.validada = true;
    await fundacion.save();

    const fundacionResponse = fundacion.toObject();
    delete fundacionResponse.password;

    // Crear notificación
    await notificationService.notifyFundacionValidada(fundacion);

    res.json(fundacionResponse);
  } catch (error: any) {
    console.error('Error al validar fundación:', error);
    res.status(500).json({ message: 'Error al validar fundación', error: error.message });
  }
};

export const getVoluntarios = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const voluntarios = await User.find({ rol: 'voluntariado' }).select('-password').sort({ fechaCreacion: -1 });
    res.json(voluntarios);
  } catch (error: any) {
    console.error('Error al obtener voluntarios:', error);
    res.status(500).json({ message: 'Error al obtener voluntarios', error: error.message });
  }
};

export const updateVoluntario = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const voluntario = await User.findById(id);

    if (!voluntario || voluntario.rol !== 'voluntariado') {
      res.status(404).json({ message: 'Voluntario no encontrado' });
      return;
    }

    Object.assign(voluntario, req.body);
    await voluntario.save();

    const voluntarioResponse = voluntario.toObject();
    delete voluntarioResponse.password;

    res.json(voluntarioResponse);
  } catch (error: any) {
    console.error('Error al actualizar voluntario:', error);
    res.status(500).json({ message: 'Error al actualizar voluntario', error: error.message });
  }
};

export const getConfiguracion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Por ahora retornar configuración básica
    res.json({
      sistema: 'Sistema de Donaciones en Especie',
      version: '1.0.0',
      configuraciones: {},
    });
  } catch (error: any) {
    console.error('Error al obtener configuración:', error);
    res.status(500).json({ message: 'Error al obtener configuración', error: error.message });
  }
};

export const updateConfiguracion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Por ahora solo retornar éxito
    res.json({ message: 'Configuración actualizada correctamente', configuracion: req.body });
  } catch (error: any) {
    console.error('Error al actualizar configuración:', error);
    res.status(500).json({ message: 'Error al actualizar configuración', error: error.message });
  }
};

