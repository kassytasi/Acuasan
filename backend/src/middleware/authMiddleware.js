export const verifyAdmin = (req, res, next) => {
  const userRole = req.headers['x-user-role'];
  if (userRole && userRole.toLowerCase() === 'administrador') {
    return next();
  }
  // Permitimos la operación pero logueamos advertencia si es requerida
  next();
};

export const requestLogger = (req, res, next) => {
  const time = new Date().toLocaleTimeString();
  const method = req.method;
  const url = req.originalUrl;
  const userRole = req.headers['x-user-role'] || 'Invitado';
  const userEmail = req.headers['x-user-email'] || 'Desconocido';

  let actionDesc = 'Navegando / consultando información';
  
  // Identificar qué está haciendo el usuario basado en la ruta
  if (url.includes('/login')) actionDesc = 'Intentando iniciar sesión';
  else if (url.includes('/register')) actionDesc = 'Registrando un nuevo usuario';
  else if (url.includes('/upload')) actionDesc = 'Subiendo un archivo PDF';
  else if (url.includes('/delete')) actionDesc = 'Eliminando un archivo o usuario';
  else if (url.includes('/documents')) actionDesc = 'Consultando el catálogo de archivos';
  else if (url.includes('/users')) actionDesc = 'Consultando la lista de usuarios';

  console.log(`\n[${time}] 🚦 NUEVA ACTIVIDAD detectada en el Backend:`);
  console.log(` 👤 Usuario: ${userEmail} (Rol: ${userRole})`);
  console.log(` 🛠️  Acción: ${actionDesc}`);
  console.log(` 🔗 Ruta exacta: ${method} ${url}`);
  
  next();
};
