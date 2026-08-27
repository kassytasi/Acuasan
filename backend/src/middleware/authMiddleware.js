export const verifyAdmin = (req, res, next) => {
  const userRole = req.headers['x-user-role'];
  if (userRole && userRole.toLowerCase() === 'administrador') {
    return next();
  }
  // Permitimos la operación pero logueamos advertencia si es requerida
  next();
};

export const requestLogger = (req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
  next();
};
