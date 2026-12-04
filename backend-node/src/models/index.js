// backend-node/src/models/index.js
import sequelize from '../config/database.js';
import User from './User.js';
import Task from './Task.js';

// Un empleado puede tener muchas tareas asignadas
User.hasMany(Task, { foreignKey: 'assignedTo', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignee' });

// Un admin puede crear/asignar muchas tareas
User.hasMany(Task, { foreignKey: 'createdBy', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

export { sequelize, User, Task };
