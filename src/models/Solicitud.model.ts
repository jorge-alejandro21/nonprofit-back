import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISolicitud extends Document {
  fundacionId: Types.ObjectId;
  tipoArticulo: 'ropa' | 'alimentos' | 'utensilios' | 'medicamentos' | 'juguetes' | 'muebles' | 'tecnologia' | 'libros' | 'otros';
  descripcion: string;
  cantidadNecesaria: number;
  cantidadRecibida: number;
  prioridad: 'baja' | 'media' | 'alta' | 'urgente';
  estado: 'pendiente' | 'parcialmente_cubierta' | 'completada' | 'cancelada';
  fechaCreacion: Date;
  fechaLimite?: Date;
  donacionAsignadaId?: Types.ObjectId;
}

const SolicitudSchema = new Schema<ISolicitud>({
  fundacionId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  tipoArticulo: {
    type: String,
    enum: ['ropa', 'alimentos', 'utensilios', 'medicamentos', 'juguetes', 'muebles', 'tecnologia', 'libros', 'otros'],
    required: true,
  },
  descripcion: {
    type: String,
    required: true,
    trim: true,
  },
  cantidadNecesaria: {
    type: Number,
    required: true,
    min: 1,
  },
  cantidadRecibida: {
    type: Number,
    default: 0,
    min: 0,
  },
  prioridad: {
    type: String,
    enum: ['baja', 'media', 'alta', 'urgente'],
    default: 'media',
  },
  estado: {
    type: String,
    enum: ['pendiente', 'parcialmente_cubierta', 'completada', 'cancelada'],
    default: 'pendiente',
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
  fechaLimite: {
    type: Date,
  },
  donacionAsignadaId: {
    type: Schema.Types.ObjectId,
    ref: 'Donacion',
  },
});

// Índices
SolicitudSchema.index({ fundacionId: 1 });
SolicitudSchema.index({ estado: 1 });
SolicitudSchema.index({ tipoArticulo: 1 });
SolicitudSchema.index({ prioridad: 1 });

export default mongoose.model<ISolicitud>('Solicitud', SolicitudSchema);

