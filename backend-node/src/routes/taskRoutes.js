
// backend-node/src/routes/taskRoutes.js
import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { verifyToken, requireRole } from '../middlewares/authMiddleware.js';

//configuracion de las rutas para las tareas
const router = Router();

router.use(verifyToken);

//vista de todas las tareas
router.get('/', getTasks);
router.get('/:id', getTaskById);

//variables para crea y eliminar tareas
router.post('/', requireRole('admin'), createTask);
router.delete('/:id', requireRole('admin'), deleteTask);

//variables para actualizar tareas
router.put('/:id', updateTask);

export default router;
