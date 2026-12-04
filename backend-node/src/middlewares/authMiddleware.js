// authMiddleware.js
import jwt from 'jsonwebtoken';

//Se define una funcion para guardar la clave secreta
const getJwtSecret = () => process.env.JWT_SECRET || 'super_secreto_jwt_practica';

//Middleware para verificar el token JWT
export function verifyToken(req, res, next) {
  //Se obtiene el token del encabezado de autorización
  const authHeader = req.headers.authorization;

  //En caso que no hayan token
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }

  //Se obtiene el token
  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded; // { id, email, role }
    return next();
  } catch {
    return res.status(401).json({ message: 'Token invalido o expirado' });
  }
}

//Verificacion del rol del usuario para acceder a ciertas rutas
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'No tienes permisos para esta accion' });
    }
    return next();
  };
}
