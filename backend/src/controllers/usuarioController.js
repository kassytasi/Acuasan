import { UsuarioService } from '../services/usuarioService.js';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const user = await UsuarioService.login(username, password);
    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

export const register = async (req, res) => {
  try {
    const user = await UsuarioService.register(req.body || {});
    res.status(201).json({
      success: true,
      message: '¡Usuario registrado exitosamente en el sistema!',
      user
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const result = await UsuarioService.getAllUsers();
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { username } = req.body || {};
    await UsuarioService.deleteUser(username);
    res.status(200).json({ success: true, message: 'Usuario eliminado correctamente.' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await UsuarioService.updateUser(req.body || {});
    res.status(200).json({
      success: true,
      message: `¡Usuario ${user.name} actualizado exitosamente!`,
      user
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { username } = req.body || {};
    const host = req.get('host') || 'localhost:5173';
    const result = await UsuarioService.sendPasswordReset(username, host);
    res.status(200).json({
      success: true,
      message: `Enlace de recuperación generado para ${result.email}.`,
      email: result.email,
      resetLink: result.resetLink,
      code: result.code,
      emailSent: result.emailSent
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, identifier, username, token, newPassword } = req.body || {};
    const userIdentifier = email || identifier || username;

    if (token) {
      const result = await UsuarioService.resetPassword(userIdentifier, token, newPassword);
      res.status(200).json({
        success: true,
        message: '¡Tu contraseña ha sido actualizada correctamente! Ya puedes iniciar sesión.',
        username: result.username
      });
    } else {
      const result = await UsuarioService.directResetPassword(userIdentifier, newPassword);
      res.status(200).json({
        success: true,
        message: `¡Contraseña de ${result.name} actualizada correctamente! Ya puedes iniciar sesión.`,
        username: result.username,
        email: result.email
      });
    }
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
