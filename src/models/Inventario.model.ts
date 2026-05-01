import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventario extends Document {
  fundacionId: Types.ObjectId;
  donacionId: Types.ObjectId;
  tipoArticulo: 'ropa' | 'alimentos' | 'utensilios' | 'medicamentos' | 'juguetes' | 'muebles' | 'tecnologia' | 'libros' | 'otros';
  descripcion: string;
  cantidad: number;
  fechaEntrada: Date;
  fechaSalida?: Date;
  estado: 'disponible' | 'asignado' | 'entregado';
}

const InventarioSchema = new Schema<IInventario>({
  fundacionId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  donacionId: {
    type: Schema.Types.ObjectId,
    ref: 'Donacion',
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
  fechaEntrada: {
    type: Date,
    default: Date.now,
  },
  fechaSalida: {
    type: Date,
  },
  estado: {
    type: String,
    enum: ['disponible', 'asignado', 'entregado'],
    default: 'disponible',
  },
});

// Índices
InventarioSchema.index({ fundacionId: 1 });
InventarioSchema.index({ donacionId: 1 });
InventarioSchema.index({ estado: 1 });

export default mongoose.model<IInventario>('Inventario', InventarioSchema);

