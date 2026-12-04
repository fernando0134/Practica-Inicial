// taskController.js
import { Task, User } from '../models/index.js';

//Variables para los estados de las tareas
const VALID_STATUSES = ['pendiente', 'en_progreso', 'completada', 'cancelado'];

//Constante para saber quien creo y a quien le asignoo la tarea correspondiente
const TASK_INCLUDES = [
  { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'role'] },
  { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'role'] },
];

//Funcion para validar que se le asigno la tarea a un empleado y que exista dicho usuario
async function validateEmployeeAssignee(assignedTo) {
  const assignee = await User.findByPk(assignedTo);
  if (!assignee) {
    return { error: 'El usuario asignado no existe', status: 404 };
  }
  if (assignee.role !== 'empleado') {
    return { error: 'Las tareas solo pueden asignarse a usuarios con rol empleado', status: 400 };
  }
  return { assignee };
}

//funcion para obtener todas las tareas en caso de ser admin o mostrar solas las tareas asignadas al empleado
export async function getTasks(req, res) {
  try {
    const where = req.user.role === 'admin' ? {} : { assignedTo: req.user.id };

    const tasks = await Task.findAll({
      where,
      include: TASK_INCLUDES,
      order: [['id', 'DESC']],
    });

    return res.json({ tasks });
  } catch (error) {
    return res.status(500).json({ message: 'Error al listar tareas', error: error.message });
  }
}

//Funcion para obtener el id de la tarea y verificar a que empleado pertenece
export async function getTaskById(req, res) {
  try {
    const task = await Task.findByPk(req.params.id, { include: TASK_INCLUDES });
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    if (req.user.role !== 'admin' && task.assignedTo !== req.user.id) {
      return res.status(403).json({ message: 'No tienes permiso para ver esta tarea' });
    }

    return res.json({ task });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener tarea', error: error.message });
  }
}

//funcion para crear una tarea y registrarla a un empleado
export async function createTask(req, res) {
  try {
    const { title, description, assignedTo, status = 'pendiente' } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: 'Titulo y assignedTo son obligatorios' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Estado de tarea invalido' });
    }

    const check = await validateEmployeeAssignee(assignedTo);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    const created = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : null,
      status,
      assignedTo: Number(assignedTo),
      createdBy: req.user.id,
    });

    const task = await Task.findByPk(created.id, { include: TASK_INCLUDES });
    return res.status(201).json({ task });
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear tarea', error: error.message });
  }
}

//funcion para actualizar la tarea y verificacion de que el empleado solo pueda actualizar su propia tarea
export async function updateTask(req, res) {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    const { title, description, status, assignedTo } = req.body;

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Estado de tarea invalido' });
    }

    if (req.user.role === 'empleado') {
      if (task.assignedTo !== req.user.id) {
        return res.status(403).json({ message: 'Solo puedes actualizar tus propias tareas' });
      }
      if (status !== undefined) {
        task.status = status;
      }
    } else {
      if (assignedTo !== undefined) {
        const check = await validateEmployeeAssignee(assignedTo);
        if (check.error) {
          return res.status(check.status).json({ message: check.error });
        }
        task.assignedTo = Number(assignedTo);
      }
      if (title !== undefined) task.title = title.trim();
      if (description !== undefined) task.description = description ? description.trim() : null;
      if (status !== undefined) task.status = status;
    }

    await task.save();
    const updated = await Task.findByPk(task.id, { include: TASK_INCLUDES });
    return res.json({ task: updated });
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar tarea', error: error.message });
  }
}

//funcion para eliminar la tarea
export async function deleteTask(req, res) {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    await task.destroy();
    return res.json({ message: 'Tarea eliminada correctamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar tarea', error: error.message });
  }
}
