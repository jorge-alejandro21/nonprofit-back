import nodemailer from 'nodemailer';
import { getEmailConfig } from '../config/email.config';

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const config = getEmailConfig();
    
    // Solo inicializar si hay configuración de email
    if (config.auth.user && config.auth.pass) {
      this.transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: config.auth,
      });
    } else {
      console.warn('⚠️ Email no configurado. Las notificaciones por email no se enviarán.');
    }
  }

  async sendEmail(
    to: string,
    subject: string,
    html: string,
    text?: string
  ): Promise<boolean> {
    if (!this.transporter) {
      console.log(`📧 [Email no configurado] Para: ${to}, Asunto: ${subject}`);
      return false;
    }

    try {
      const config = getEmailConfig();
      await this.transporter.sendMail({
        from: config.from,
        to,
        subject,
        text: text || this.stripHtml(html),
        html,
      });
      console.log(`✅ Email enviado a: ${to}`);
      return true;
    } catch (error) {
      console.error('❌ Error al enviar email:', error);
      return false;
    }
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
  }

  // Plantillas de email
  getDonacionCreadaTemplate(donacion: any, donante: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Nueva Donación Creada</h2>
        <p>Hola,</p>
        <p>Has creado una nueva donación en el sistema:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Tipo:</strong> ${donacion.tipoArticulo}</p>
          <p><strong>Descripción:</strong> ${donacion.descripcion}</p>
          <p><strong>Cantidad:</strong> ${donacion.cantidad}</p>
          <p><strong>Estado:</strong> ${donacion.estado}</p>
        </div>
        <p>Gracias por tu generosidad. Tu donación será revisada y asignada a una fundación que la necesite.</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
  }

  getDonacionAsignadaTemplate(donacion: any, fundacion: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">Donación Asignada</h2>
        <p>Hola,</p>
        <p>Tu donación ha sido asignada a la fundación <strong>${fundacion.nombre}</strong>:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Tipo:</strong> ${donacion.tipoArticulo}</p>
          <p><strong>Descripción:</strong> ${donacion.descripcion}</p>
          <p><strong>Cantidad:</strong> ${donacion.cantidad}</p>
        </div>
        <p>Pronto un voluntario se pondrá en contacto contigo para coordinar la recolección.</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
  }

  getDonacionEntregadaTemplate(donacion: any, fundacion: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">Donación Entregada</h2>
        <p>Hola,</p>
        <p>Tu donación ha sido entregada exitosamente a la fundación <strong>${fundacion.nombre}</strong>.</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Tipo:</strong> ${donacion.tipoArticulo}</p>
          <p><strong>Descripción:</strong> ${donacion.descripcion}</p>
          <p><strong>Cantidad:</strong> ${donacion.cantidad}</p>
        </div>
        <p>Gracias por tu contribución. Tu generosidad está haciendo la diferencia.</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
  }

  getSolicitudCreadaTemplate(solicitud: any, fundacion: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Nueva Solicitud Creada</h2>
        <p>Hola ${fundacion.nombre},</p>
        <p>Has creado una nueva solicitud:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Tipo:</strong> ${solicitud.tipoArticulo}</p>
          <p><strong>Descripción:</strong> ${solicitud.descripcion}</p>
          <p><strong>Cantidad Necesaria:</strong> ${solicitud.cantidadNecesaria}</p>
          <p><strong>Prioridad:</strong> ${solicitud.prioridad}</p>
        </div>
        <p>Tu solicitud será revisada y se buscarán donaciones que puedan cubrirla.</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
  }

  getFundacionValidadaTemplate(fundacion: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">Fundación Validada</h2>
        <p>Hola ${fundacion.nombre},</p>
        <p>¡Excelentes noticias! Tu fundación ha sido validada y ahora puedes recibir donaciones.</p>
        <p>Ya puedes:</p>
        <ul>
          <li>Ver donaciones disponibles</li>
          <li>Crear solicitudes de artículos que necesites</li>
          <li>Gestionar tu inventario</li>
        </ul>
        <p>Bienvenido a nuestra comunidad.</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
  }

  getMensajeNuevoTemplate(mensaje: any, remitente: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Nuevo Mensaje</h2>
        <p>Hola,</p>
        <p>Has recibido un nuevo mensaje de <strong>${remitente.nombre}</strong>:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Asunto:</strong> ${mensaje.asunto}</p>
          <p><strong>Mensaje:</strong></p>
          <p>${mensaje.contenido}</p>
        </div>
        <p>Puedes responder desde tu panel de mensajes.</p>
        <p>Saludos,<br>Equipo de Sistema de Donaciones</p>
      </div>
    `;
  }
}

export const emailService = new EmailService();

