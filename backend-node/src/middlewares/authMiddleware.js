import jwt from 'jsonwebtoken';

const getJwtSecret = () => process.env.JWT_SECRET || 'super_secreto_jwt_practica';

export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded; // { id, email, role }
    return next();
  } catch {
    return res.status(401).json({ message: 'Token invalido o expirado' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'No tienes permisos para esta accion' });
    }
    return next();
  };
}
