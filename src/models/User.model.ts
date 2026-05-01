import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  nombre: string;
  rol: 'donante' | 'fundacion' | 'voluntariado' | 'super_administrador';
  telefono?: string;
  direccion?: string;
  activo: boolean;
  fechaCreacion: Date;
  // Campos específicos para donante
  tipoDonante?: 'persona' | 'empresa';
  nit?: string;
  razonSocial?: string;
  // Campos específicos para fundación
  descripcion?: string;
  validada: boolean;
  // Campos específicos para voluntariado
  habilidades?: string[];
  disponibilidad?: string;
  experiencia?: string;
  // Campos específicos para super administrador
  permisos?: string[];
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  rol: {
    type: String,
    enum: ['donante', 'fundacion', 'voluntariado', 'super_administrador'],
    required: true,
  },
  telefono: {
    type: String,
    trim: true,
  },
  direccion: {
    type: String,
    trim: true,
  },
  activo: {
    type: Boolean,
    default: true,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
  // Campos específicos para donante
  tipoDonante: {
    type: String,
    enum: ['persona', 'empresa'],
  },
  nit: {
    type: String,
    trim: true,
  },
  razonSocial: {
    type: String,
    trim: true,
  },
  // Campos específicos para fundación
  descripcion: {
    type: String,
    trim: true,
  },
  validada: {
    type: Boolean,
    default: false,
  },
  // Campos específicos para voluntariado
  habilidades: [{
    type: String,
  }],
  disponibilidad: {
    type: String,
  },
  experiencia: {
    type: String,
  },
  // Campos específicos para super administrador
  permisos: [{
    type: String,
  }],
});

// Índices
UserSchema.index({ email: 1 });
UserSchema.index({ rol: 1 });

export default mongoose.model<IUser>('User', UserSchema);

