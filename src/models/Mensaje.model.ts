import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMensaje extends Document {
  remitenteId: Types.ObjectId;
  destinatarioId: Types.ObjectId;
  donacionId?: Types.ObjectId;
  asunto: string;
  contenido: string;
  leido: boolean;
  fechaCreacion: Date;
}

const MensajeSchema = new Schema<IMensaje>({
  remitenteId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  destinatarioId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  donacionId: {
    type: Schema.Types.ObjectId,
    ref: 'Donacion',
  },
  asunto: {
    type: String,
    required: true,
    trim: true,
  },
  contenido: {
    type: String,
    required: true,
    trim: true,
  },
  leido: {
    type: Boolean,
    default: false,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
});

// Índices
MensajeSchema.index({ remitenteId: 1 });
MensajeSchema.index({ destinatarioId: 1 });
MensajeSchema.index({ leido: 1 });

export default mongoose.model<IMensaje>('Mensaje', MensajeSchema);

