// backend-node/src/models/Task.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

//creacion de la tabla tareas con sus respectivos campos y sus tipos de datos
const Task = sequelize.define(
  'Task',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pendiente', 'en_progreso', 'completada', 'cancelado'),
      allowNull: false,
      defaultValue: 'pendiente',
    },
    assignedTo: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'assigned_to',
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'created_by',
    },
  },
  {
    tableName: 'tasks',
    timestamps: true,
  }
);

export default Task;
