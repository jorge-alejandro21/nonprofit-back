import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.model';
import dotenv from 'dotenv';
import { connectDB } from '../config/database';

dotenv.config();

const seedUsers = async () => {
  try {
    await connectDB();

    // Limpiar usuarios de ejemplo existentes
    await User.deleteMany({
      email: {
        $in: [
          'donante@example.com',
          'fundacion@example.com',
          'voluntario@example.com',
          'admin@example.com',
        ],
      },
    });

    // Crear usuarios de ejemplo con sus contraseñas específicas
    const usersData = [
      {
        email: 'donante@example.com',
        password: 'donante123',
        nombre: 'Juan Pérez',
        rol: 'donante',
        telefono: '3001234567',
        direccion: 'Calle 123, Cali',
        activo: true,
        tipoDonante: 'persona',
        validada: true,
      },
      {
        email: 'fundacion@example.com',
        password: 'fundacion123',
        nombre: 'Fundación La Casita de Emmanuel',
        rol: 'fundacion',
        telefono: '3007654321',
        direccion: 'Carrera 45, Cali',
        activo: true,
        nit: '900123456-1',
        razonSocial: 'Fundación La Casita de Emmanuel',
        descripcion: 'Brinda hogar y cuidado a niños en situación vulnerable.',
        validada: true,
      },
      {
        email: 'voluntario@example.com',
        password: 'voluntario123',
        nombre: 'María González',
        rol: 'voluntariado',
        telefono: '3009876543',
        direccion: 'Avenida 6N, Cali',
        activo: true,
        habilidades: ['transporte', 'logística'],
        disponibilidad: 'Fines de semana',
        validada: true,
      },
      {
        email: 'admin@example.com',
        password: 'admin123',
        nombre: 'Super Administrador',
        rol: 'super_administrador',
        telefono: '3001111111',
        direccion: 'Oficina Central, Cali',
        activo: true,
        permisos: ['all'],
        validada: true,
      },
    ];

    for (const userData of usersData) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = new User({
        ...userData,
        password: hashedPassword,
      });
      await user.save();
      console.log(`✅ Usuario creado: ${user.email}`);
    }

    console.log('🎉 Usuarios de ejemplo creados correctamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear usuarios:', error);
    process.exit(1);
  }
};

seedUsers();

