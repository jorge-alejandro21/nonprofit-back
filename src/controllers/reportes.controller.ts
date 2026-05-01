import { Response } from 'express';
import Donacion from '../models/Donacion.model';
import Solicitud from '../models/Solicitud.model';
import Inventario from '../models/Inventario.model';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';

export const getReporteImpacto = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { inicio, fin, fundacionId } = req.query;
    const filter: any = {};

    // Si es fundación, solo ver sus reportes
    if (req.user.rol === 'fundacion') {
      filter.fundacionAsignadaId = req.user._id;
    } else if (fundacionId && req.user.rol === 'super_administrador') {
      filter.fundacionAsignadaId = fundacionId;
    }

    // Filtro de fechas
    if (inicio || fin) {
      filter.fechaEntrega = {};
      if (inicio) filter.fechaEntrega.$gte = new Date(inicio as string);
      if (fin) filter.fechaEntrega.$lte = new Date(fin as string);
    }

    const donaciones = await Donacion.find({
      ...filter,
      estado: 'entregada',
    });

    const totalDonaciones = donaciones.length;
    const totalArticulos = donaciones.reduce((sum, d) => sum + d.cantidad, 0);

    // Contar por tipo de artículo
    const tiposArticulos: Record<string, number> = {};
    donaciones.forEach((d) => {
      tiposArticulos[d.tipoArticulo] = (tiposArticulos[d.tipoArticulo] || 0) + d.cantidad;
    });

    // Estimar personas beneficiadas (aproximación: 1 artículo = 1 persona)
    const personasBeneficiadas = totalArticulos;

    res.json({
      periodo: {
        inicio: inicio ? new Date(inicio as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        fin: fin ? new Date(fin as string) : new Date(),
      },
      totalDonaciones,
      totalArticulos,
      personasBeneficiadas,
      tiposArticulos,
      fechaGeneracion: new Date(),
    });
  } catch (error: any) {
    console.error('Error al obtener reporte de impacto:', error);
    res.status(500).json({ message: 'Error al obtener reporte de impacto', error: error.message });
  }
};

export const getEstadisticas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let estadisticas: any = {};

    if (req.user.rol === 'donante') {
      const donaciones = await Donacion.find({ donanteId: req.user._id });
      estadisticas = {
        donacionesActivas: donaciones.filter((d) => d.estado !== 'entregada' && d.estado !== 'cancelada').length,
        donacionesCompletadas: donaciones.filter((d) => d.estado === 'entregada').length,
        totalDonaciones: donaciones.length,
      };
    } else if (req.user.rol === 'fundacion') {
      const [donaciones, solicitudes, inventario] = await Promise.all([
        Donacion.find({ fundacionAsignadaId: req.user._id }),
        Solicitud.find({ fundacionId: req.user._id }),
        Inventario.find({ fundacionId: req.user._id }),
      ]);

      estadisticas = {
        donacionesDisponibles: await Donacion.countDocuments({ estado: 'disponible' }),
        solicitudesActivas: solicitudes.filter((s) => s.estado === 'pendiente' || s.estado === 'parcialmente_cubierta').length,
        inventarioItems: inventario.length,
        donacionesRecibidas: donaciones.filter((d) => d.estado === 'entregada').length,
      };
    } else if (req.user.rol === 'voluntariado') {
      const donaciones = await Donacion.find({ voluntarioAsignadoId: req.user._id });
      estadisticas = {
        entregasCompletadas: donaciones.filter((d) => d.estado === 'entregada').length,
        entregasPendientes: donaciones.filter((d) => d.estado === 'en_camino').length,
        horasVoluntariado: 0, // Se calcularía según lógica de negocio
      };
    } else if (req.user.rol === 'super_administrador') {
      const [usuarios, donaciones, fundaciones, voluntarios] = await Promise.all([
        User.countDocuments(),
        Donacion.countDocuments(),
        User.countDocuments({ rol: 'fundacion' }),
        User.countDocuments({ rol: 'voluntariado' }),
      ]);

      estadisticas = {
        totalUsuarios: usuarios,
        totalDonaciones: donaciones,
        totalFundaciones: fundaciones,
        fundacionesPendientes: await User.countDocuments({ rol: 'fundacion', validada: false }),
        donacionesPendientes: await Donacion.countDocuments({ estado: { $in: ['disponible', 'asignada', 'en_camino'] } }),
        totalVoluntarios: voluntarios,
      };
    }

    res.json(estadisticas);
  } catch (error: any) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
};

