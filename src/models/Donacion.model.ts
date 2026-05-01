import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDonacion extends Document {
  donanteId: Types.ObjectId;
  tipoArticulo: 'ropa' | 'alimentos' | 'utensilios' | 'medicamentos' | 'juguetes' | 'muebles' | 'tecnologia' | 'libros' | 'otros';
  descripcion: string;
  cantidad: number;
  estado: 'disponible' | 'asignada' | 'en_camino' | 'entregada' | 'cancelada';
  estadoArticulo: 'nuevo' | 'usado' | 'reparado';
  fechaDisponible: Date;
  fechaLimite?: Date;
  ubicacionRecoleccion: string;
  fundacionAsignadaId?: Types.ObjectId;
  voluntarioAsignadoId?: Types.ObjectId;
  fechaAsignacion?: Date;
  fechaEntrega?: Date;
  fechaCreacion: Date;
  imagenes?: string[];
}

const DonacionSchema = new Schema<IDonacion>({
  donanteId: {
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
  cantidad: {
    type: Number,
    required: true,
    min: 1,
  },
  estado: {
    type: String,
    enum: ['disponible', 'asignada', 'en_camino', 'entregada', 'cancelada'],
    default: 'disponible',
  },
  estadoArticulo: {
    type: String,
    enum: ['nuevo', 'usado', 'reparado'],
    required: true,
  },
  fechaDisponible: {
    type: Date,
    required: true,
  },
  fechaLimite: {
    type: Date,
  },
  ubicacionRecoleccion: {
    type: String,
    required: true,
    trim: true,
  },
  fundacionAsignadaId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  voluntarioAsignadoId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  fechaAsignacion: {
    type: Date,
  },
  fechaEntrega: {
    type: Date,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
  imagenes: [{
    type: String,
  }],
});

// Índices
DonacionSchema.index({ donanteId: 1 });
DonacionSchema.index({ estado: 1 });
DonacionSchema.index({ tipoArticulo: 1 });
DonacionSchema.index({ fundacionAsignadaId: 1 });

export default mongoose.model<IDonacion>('Donacion', DonacionSchema);

