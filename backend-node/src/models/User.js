// backend-node/src/models/User.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

//creacion de la tabla usuarios con sus respectivos campos y sus tipos de datos
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('admin', 'empleado'),
      allowNull: false,
      defaultValue: 'empleado',
    },
  },
  {
    tableName: 'users',
    timestamps: true,
  }
);

// Nunca exponer el hash de la contrasena al serializar a JSON
User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};

export default User;
