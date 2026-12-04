// backend-node/src/routes/authRoutes.js
import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

//configuracion de la rutas de registro y login de usuario
const router = Router();

//configuracion para registrar un nuevo usuario
router.post('/register', register);

//configuracion para iniciar sesion
router.post('/login', login);

//configuracion para obtener los datos del usuario autenticado
router.get('/me', verifyToken, me);

export default router;
