import mongoose, { Schema, Document, Types } from 'mongoose';

export type TipoNotificacion =
  | 'donacion_creada'
  | 'donacion_asignada'
  | 'donacion_en_camino'
  | 'donacion_entregada'
  | 'donacion_cancelada'
  | 'solicitud_creada'
  | 'solicitud_completada'
  | 'mensaje_nuevo'
  | 'fundacion_validada'
  | 'fundacion_rechazada'
  | 'donacion_monetaria_completada'
  | 'donacion_monetaria_rechazada'
  | 'voluntario_asignado'
  | 'inventario_actualizado';

export interface INotificacion extends Document {
  usuarioId: Types.ObjectId;
  tipo: TipoNotificacion;
  titulo: string;
  contenido: string;
  leida: boolean;
  fechaCreacion: Date;
  fechaLectura?: Date;
  metadata?: {
    donacionId?: Types.ObjectId;
    solicitudId?: Types.ObjectId;
    mensajeId?: Types.ObjectId;
    donacionMonetariaId?: Types.ObjectId;
    fundacionId?: Types.ObjectId;
    [key: string]: any;
  };
}

const NotificacionSchema = new Schema<INotificacion>({
  usuarioId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  tipo: {
    type: String,
    enum: [
      'donacion_creada',
      'donacion_asignada',
      'donacion_en_camino',
      'donacion_entregada',
      'donacion_cancelada',
      'solicitud_creada',
      'solicitud_completada',
      'mensaje_nuevo',
      'fundacion_validada',
      'fundacion_rechazada',
      'donacion_monetaria_completada',
      'donacion_monetaria_rechazada',
      'voluntario_asignado',
      'inventario_actualizado',
    ],
    required: true,
  },
  titulo: {
    type: String,
    required: true,
    trim: true,
  },
  contenido: {
    type: String,
    required: true,
    trim: true,
  },
  leida: {
    type: Boolean,
    default: false,
    index: true,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
    index: true,
  },
  fechaLectura: {
    type: Date,
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {},
  },
});

// Índices compuestos para consultas frecuentes
NotificacionSchema.index({ usuarioId: 1, leida: 1 });
NotificacionSchema.index({ usuarioId: 1, fechaCreacion: -1 });
NotificacionSchema.index({ tipo: 1 });

export default mongoose.model<INotificacion>('Notificacion', NotificacionSchema);

