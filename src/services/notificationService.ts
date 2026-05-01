import Notificacion, { TipoNotificacion } from '../models/Notificacion.model';
import User from '../models/User.model';
import Donacion from '../models/Donacion.model';
import Solicitud from '../models/Solicitud.model';
import Mensaje from '../models/Mensaje.model';
import { emailService } from './emailService';

interface NotificationData {
  tipo: TipoNotificacion;
  titulo: string;
  contenido: string;
  metadata?: Record<string, any>;
}

class NotificationService {
  /**
   * Crea una notificación para un usuario específico
   */
  async createNotification(
    userId: string,
    data: NotificationData
  ): Promise<void> {
    try {
      const notificacion = new Notificacion({
        usuarioId: userId,
        tipo: data.tipo,
        titulo: data.titulo,
        contenido: data.contenido,
        metadata: data.metadata || {},
      });

      await notificacion.save();

      // Enviar email si está configurado
      const user = await User.findById(userId);
      if (user && user.email) {
        await this.sendEmailNotification(user, data);
      }
    } catch (error) {
      console.error('Error al crear notificación:', error);
    }
  }

  /**
   * Crea notificaciones para múltiples usuarios
   */
  async notifyUsers(
    userIds: string[],
    data: NotificationData
  ): Promise<void> {
    const promises = userIds.map((userId) =>
      this.createNotification(userId, data)
    );
    await Promise.all(promises);
  }

  /**
   * Crea notificaciones para todos los usuarios de un rol específico
   */
  async notifyByRole(
    rol: string,
    data: NotificationData
  ): Promise<void> {
    try {
      const users = await User.find({ rol, activo: true }).select('_id');
      const userIds = users.map((user) => user._id.toString());
      await this.notifyUsers(userIds, data);
    } catch (error) {
      console.error('Error al notificar por rol:', error);
    }
  }

  /**
   * Envía email de notificación
   */
  private async sendEmailNotification(
    user: any,
    data: NotificationData
  ): Promise<void> {
    const html = this.getEmailTemplate(data);
    await emailService.sendEmail(
      user.email,
      data.titulo,
      html
    );
  }

  /**
   * Genera plantilla HTML para email según el tipo de notificación
   */
  private getEmailTemplate(data: NotificationData): string {
    const baseTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">${data.titulo}</h2>
        <p>${data.contenido}</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
    return baseTemplate;
  }

  /**
   * Notifica cuando se crea una donación
   */
  async notifyDonacionCreada(donacion: any, donante: any): Promise<void> {
    // Notificar al admin
    await this.notifyByRole('super_administrador', {
      tipo: 'donacion_creada',
      titulo: 'Nueva Donación Disponible',
      contenido: `Se creó una nueva donación de ${donacion.tipoArticulo} por ${donante.nombre}`,
      metadata: { donacionId: donacion._id },
    });

    // Notificar al donante
    await this.createNotification(donante._id.toString(), {
      tipo: 'donacion_creada',
      titulo: 'Donación Creada Exitosamente',
      contenido: `Tu donación de ${donacion.tipoArticulo} ha sido registrada y está disponible para asignación.`,
      metadata: { donacionId: donacion._id },
    });

    // Buscar fundaciones con solicitudes coincidentes
    await this.notifyFundacionesCoincidentes(donacion);
  }

  /**
   * Notifica a fundaciones con solicitudes que coinciden con la donación
   */
  private async notifyFundacionesCoincidentes(donacion: any): Promise<void> {
    try {
      const solicitudes = await Solicitud.find({
        tipoArticulo: donacion.tipoArticulo,
        estado: { $in: ['pendiente', 'parcialmente_cubierta'] },
      }).populate('fundacionId');

      for (const solicitud of solicitudes) {
        const fundacion = solicitud.fundacionId as any;
        if (fundacion && fundacion.validada) {
          await this.createNotification(fundacion._id.toString(), {
            tipo: 'donacion_creada',
            titulo: 'Donación Disponible para tu Solicitud',
            contenido: `Hay una donación de ${donacion.tipoArticulo} que puede cubrir tu solicitud.`,
            metadata: {
              donacionId: donacion._id,
              solicitudId: solicitud._id,
            },
          });
        }
      }
    } catch (error) {
      console.error('Error al notificar fundaciones coincidentes:', error);
    }
  }

  /**
   * Notifica cuando se asigna una donación
   */
  async notifyDonacionAsignada(
    donacion: any,
    fundacion: any,
    voluntario?: any
  ): Promise<void> {
    // Notificar al donante
    if (donacion.donanteId) {
      await this.createNotification(donacion.donanteId.toString(), {
        tipo: 'donacion_asignada',
        titulo: 'Tu Donación Fue Asignada',
        contenido: `Tu donación fue asignada a la fundación ${fundacion.nombre}.`,
        metadata: {
          donacionId: donacion._id,
          fundacionId: fundacion._id,
        },
      });
    }

    // Notificar a la fundación
    await this.createNotification(fundacion._id.toString(), {
      tipo: 'donacion_asignada',
      titulo: 'Donación Asignada',
      contenido: `Se te asignó una donación de ${donacion.tipoArticulo}.`,
      metadata: { donacionId: donacion._id },
    });

    // Notificar al voluntario si está asignado
    if (voluntario) {
      await this.createNotification(voluntario._id.toString(), {
        tipo: 'voluntario_asignado',
        titulo: 'Nueva Entrega Asignada',
        contenido: `Se te asignó una entrega de donación para la fundación ${fundacion.nombre}.`,
        metadata: {
          donacionId: donacion._id,
          fundacionId: fundacion._id,
        },
      });
    }
  }

  /**
   * Notifica cuando una donación cambia a "en_camino"
   */
  async notifyDonacionEnCamino(donacion: any, voluntario: any): Promise<void> {
    await this.createNotification(voluntario._id.toString(), {
      tipo: 'donacion_en_camino',
      titulo: 'Donación en Camino',
      contenido: `La donación está en camino hacia su destino.`,
      metadata: { donacionId: donacion._id },
    });
  }

  /**
   * Notifica cuando una donación es entregada
   */
  async notifyDonacionEntregada(donacion: any, fundacion: any): Promise<void> {
    // Notificar al donante
    if (donacion.donanteId) {
      await this.createNotification(donacion.donanteId.toString(), {
        tipo: 'donacion_entregada',
        titulo: 'Donación Entregada',
        contenido: `Tu donación fue entregada exitosamente a ${fundacion.nombre}.`,
        metadata: {
          donacionId: donacion._id,
          fundacionId: fundacion._id,
        },
      });
    }

    // Notificar a la fundación
    await this.createNotification(fundacion._id.toString(), {
      tipo: 'donacion_entregada',
      titulo: 'Donación Recibida',
      contenido: `Has recibido una donación de ${donacion.tipoArticulo}.`,
      metadata: { donacionId: donacion._id },
    });
  }

  /**
   * Notifica cuando se crea una solicitud
   */
  async notifySolicitudCreada(solicitud: any, fundacion: any): Promise<void> {
    // Notificar al admin
    await this.notifyByRole('super_administrador', {
      tipo: 'solicitud_creada',
      titulo: 'Nueva Solicitud de Fundación',
      contenido: `La fundación ${fundacion.nombre} creó una solicitud de ${solicitud.tipoArticulo}.`,
      metadata: { solicitudId: solicitud._id },
    });

    // Notificar a la fundación
    await this.createNotification(fundacion._id.toString(), {
      tipo: 'solicitud_creada',
      titulo: 'Solicitud Creada',
      contenido: `Tu solicitud de ${solicitud.tipoArticulo} ha sido registrada.`,
      metadata: { solicitudId: solicitud._id },
    });
  }

  /**
   * Notifica cuando una fundación es validada
   */
  async notifyFundacionValidada(fundacion: any): Promise<void> {
    await this.createNotification(fundacion._id.toString(), {
      tipo: 'fundacion_validada',
      titulo: 'Fundación Validada',
      contenido: `Tu fundación ha sido validada. Ahora puedes recibir donaciones.`,
      metadata: { fundacionId: fundacion._id },
    });
  }

  /**
   * Notifica cuando se recibe un nuevo mensaje
   */
  async notifyMensajeNuevo(mensaje: any, remitente: any): Promise<void> {
    await this.createNotification(mensaje.destinatarioId.toString(), {
      tipo: 'mensaje_nuevo',
      titulo: 'Nuevo Mensaje',
      contenido: `Has recibido un mensaje de ${remitente.nombre}: ${mensaje.asunto}`,
      metadata: { mensajeId: mensaje._id },
    });
  }
}

export const notificationService = new NotificationService();

