import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { Usuario } from '../models/Usuario.js';

export class UsuarioService {
  static async login(usernameOrEmail, password) {
    if (!usernameOrEmail || !password) {
      throw new Error('Usuario y contraseña son requeridos.');
    }

    const user = await Usuario.findByUsernameOrEmail(usernameOrEmail);
    if (!user) {
      throw new Error('Usuario o correo no encontrado en el sistema.');
    }

    if (user.password !== password) {
      throw new Error('Contraseña incorrecta.');
    }

    // Retornar información segura sin exponer contraseñas
    return {
      name: user.name || user.username,
      username: user.username,
      email: user.email,
      role: user.role || 'funcionario',
      createdAt: user.createdAt
    };
  }

  static async register(userData) {
    const { name, username, email, password, role } = userData;

    if (!name || !username || !email || !password) {
      throw new Error('Todos los campos obligatorios deben ser diligenciados.');
    }

    if (password.length < 3) {
      throw new Error('La contraseña debe contener al menos 3 caracteres.');
    }

    const existingUser = await Usuario.findByUsernameOrEmail(username);
    if (existingUser) {
      throw new Error(`El nombre de usuario o correo "${username}" ya se encuentra registrado.`);
    }

    const existingEmail = await Usuario.findByEmail(email);
    if (existingEmail) {
      throw new Error(`El correo electrónico "${email}" ya está asociado a otra cuenta.`);
    }

    const newUser = await Usuario.create({
      name,
      username,
      email,
      role: role || 'funcionario',
      password
    });

    return {
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt
    };
  }

  static async getAllUsers() {
    const { users, storage } = await Usuario.getAll();
    const sanitized = users.map(u => ({
      name: u.name || u.username,
      username: u.username,
      email: u.email,
      role: u.role || 'funcionario',
      createdAt: u.createdAt || null
    }));
    return { users: sanitized, storage };
  }

  static async deleteUser(username) {
    if (!username) throw new Error('Nombre de usuario no especificado.');
    if (username.toLowerCase() === 'admin') {
      throw new Error('No es posible eliminar al usuario administrador principal del sistema.');
    }

    const deleted = await Usuario.deleteByUsername(username);
    if (!deleted) {
      throw new Error('El usuario no existe o ya fue eliminado.');
    }
    return true;
  }

  static async updateUser(userData) {
    const { username, name, email, role, password } = userData || {};
    if (!username) throw new Error('Nombre de usuario no especificado.');

    const user = await Usuario.findByUsernameOrEmail(username);
    if (!user) {
      throw new Error('El funcionario no existe en el sistema.');
    }

    const setFields = {};
    if (name) setFields.name = String(name).trim();
    if (email) setFields.email = String(email).trim();
    if (role) setFields.role = role;
    if (password && String(password).trim().length >= 3) {
      setFields.password = String(password).trim();
    }

    await Usuario.update(user.username, setFields);
    console.log(`✅ [Usuario Actualizado] Funcionario @${user.username} editado con éxito.`);

    return {
      username: user.username,
      name: setFields.name || user.name,
      email: setFields.email || user.email,
      role: setFields.role || user.role
    };
  }

  static async sendPasswordReset(identifier, reqHost = 'localhost:5173') {
    const user = await Usuario.findByUsernameOrEmail(identifier);
    if (!user || !user.email) {
      throw new Error('No se encontró ningún usuario registrado con ese nombre o correo.');
    }

    const token = crypto.randomUUID();
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // Código de 6 dígitos
    const expires = Date.now() + 30 * 60 * 1000; // 30 minutos de validez

    await Usuario.update(user.username, {
      resetToken: token,
      resetCode: code,
      resetExpires: expires
    });

    const origin = reqHost.includes('5173') ? `http://${reqHost}` : 'http://localhost:5173';
    const resetLink = `${origin}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;

    let emailSent = false;
    let emailError = null;

    // Configuración Global de Servidor SMTP (Soporta Gmail, Outlook, Yahoo, SendGrid, Hostinger, cPanel, etc.)
    const smtpHost = process.env.SMTP_HOST || (process.env.GMAIL_USER ? 'smtp.gmail.com' : null);
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || process.env.MAIL_USER;
    const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_PASS || process.env.MAIL_PASS;
    const mailFrom = process.env.MAIL_FROM || `"Seguridad · ACUASAN E.S.P." <${smtpUser || 'no-reply@acuasan.com'}>`;

    if (smtpUser && smtpPass && !smtpUser.includes('tu_correo')) {
      try {
        const transportConfig = process.env.SMTP_HOST
          ? {
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass }
            }
          : {
              service: 'gmail',
              auth: { user: smtpUser, pass: smtpPass }
            };

        const transporter = nodemailer.createTransport(transportConfig);

        await transporter.sendMail({
          from: mailFrom,
          to: user.email,
          subject: '🔒 Restablecer Contraseña - Portal Archivo ACUASAN E.S.P.',
          html: `
            <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; background-color: #f1f5f9; padding: 30px 15px;">
              <div style="max-width: 520px; margin: auto; background: #ffffff; padding: 35px 30px; border-radius: 12px; box-shadow: 0 10px 25px rgba(2,102,179,0.08); border-top: 5px solid #0266B3;">
                <div style="text-align: center; margin-bottom: 25px;">
                  <h2 style="color: #0266B3; margin: 0; font-size: 26px; font-weight: 800;">ACUASAN E.S.P.</h2>
                  <p style="color: #10B981; font-weight: 700; margin: 4px 0 0; font-size: 13px; letter-spacing: 1px;">SAN GIL · SANTANDER</p>
                </div>

                <h3 style="color: #0f172a; font-size: 18px; margin-bottom: 12px;">Hola, ${user.name || user.username} 👋</h3>
                <p style="color: #475569; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
                  Recibimos una solicitud para restablecer la contraseña de tu cuenta (<b>${user.email}</b>) en el <b>Portal de Archivo Digital</b>. Haz clic en el botón a continuación para crear una nueva clave:
                </p>

                <!-- Botón de Acción -->
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${resetLink}" style="background: linear-gradient(135deg, #0266B3, #00B4D8); color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(2,102,179,0.25);">
                    🔐 Restablecer mi Contraseña
                  </a>
                </div>

                <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 16px; margin-top: 20px; text-align: center;">
                  <span style="font-size: 12px; color: #64748b; font-weight: 700; text-transform: uppercase;">O ingresa con este Código de Seguridad</span>
                  <div style="font-size: 26px; font-weight: 900; letter-spacing: 6px; color: #0266B3; margin-top: 6px;">${code}</div>
                </div>

                <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; text-align: center;">
                  ⏳ Este enlace y código expirarán en <b>30 minutos</b>.<br>
                  Si no solicitaste este cambio, puedes ignorar este mensaje con total seguridad.
                </p>

                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0 15px;">
                <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">
                  Empresa de Acueducto, Alcantarillado y Aseo de San Gil · ACUASAN E.S.P.
                </p>
              </div>
            </div>
          `
        });
        emailSent = true;
        console.log(`📧 [Correo Global Enviado] Enlace de recuperación enviado exitosamente a ${user.email}`);
      } catch (mailErr) {
        emailError = mailErr.message;
        console.warn('⚠️ [SMTP Global] No se pudo enviar el correo vía SMTP:', mailErr.message);
      }
    } else {
      console.log(`ℹ️ [Recuperación Clave] Solicitud generada para ${user.email}`);
    }

    console.log(`\n=====================================================`);
    console.log(`🔑 RECUPERACIÓN DE CLAVE PARA: ${user.email} (@${user.username})`);
    console.log(`🔗 Enlace directo: ${resetLink}`);
    console.log(`🔢 Código de 6 dígitos: ${code}`);
    console.log(`=====================================================\n`);

    return {
      email: user.email,
      emailSent,
      emailError,
      resetLink,
      code
    };
  }

  static async resetPassword(emailOrUsername, tokenOrCode, newPassword) {
    if (!emailOrUsername || !tokenOrCode || !newPassword) {
      throw new Error('Todos los campos son obligatorios.');
    }

    if (newPassword.length < 3) {
      throw new Error('La nueva contraseña debe tener al menos 3 caracteres.');
    }

    const user = await Usuario.findByUsernameOrEmail(emailOrUsername);
    if (!user) {
      throw new Error('Usuario o correo no encontrado en el sistema.');
    }

    const cleanInput = String(tokenOrCode).trim();
    const isTokenMatch = user.resetToken && user.resetToken === cleanInput;
    const isCodeMatch = user.resetCode && user.resetCode === cleanInput;

    if (!isTokenMatch && !isCodeMatch) {
      throw new Error('El enlace o código de seguridad es inválido.');
    }

    if (!user.resetExpires || Date.now() > user.resetExpires) {
      throw new Error('El enlace o código ha caducado. Solicita uno nuevo.');
    }

    // Actualizar la contraseña en la base de datos y limpiar tokens
    await Usuario.update(
      user.username,
      { password: newPassword },
      { resetToken: "", resetCode: "", resetExpires: "" }
    );

    console.log(`✅ [Contraseña Actualizada] Usuario @${user.username} cambió su clave exitosamente.`);
    return { username: user.username };
  }

  static async directResetPassword(identifier, newPassword) {
    if (!identifier || !newPassword) {
      throw new Error('Debes ingresar tu correo electrónico o usuario y la nueva contraseña.');
    }

    if (newPassword.length < 3) {
      throw new Error('La nueva contraseña debe contener al menos 3 caracteres.');
    }

    const user = await Usuario.findByUsernameOrEmail(identifier);
    if (!user) {
      throw new Error('No se encontró ningún funcionario registrado con ese correo o usuario.');
    }

    await Usuario.update(
      user.username,
      { password: newPassword },
      { resetToken: "", resetCode: "", resetExpires: "" }
    );

    console.log(`✅ [Cambio Directo de Clave] Usuario @${user.username} (${user.email}) actualizó su contraseña.`);
    return {
      username: user.username,
      name: user.name || user.username,
      email: user.email
    };
  }
}
