import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { verifyToken, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(verifyToken);

// Admin ve todas; empleado ve solo las asignadas a el
router.get('/', getTasks);
router.get('/:id', getTaskById);

// Solo admin crea/asigna o elimina tareas
router.post('/', requireRole('admin'), createTask);
router.delete('/:id', requireRole('admin'), deleteTask);

// Admin edita todo; empleado solo cambia el estado de sus propias tareas
router.put('/:id', updateTask);

export default router;
