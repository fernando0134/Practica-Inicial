// database.js
import 'dotenv/config';
import { Sequelize } from 'sequelize';

//Conexion a la base de datos
const sequelize = new Sequelize(
  process.env.DB_NAME || 'practica_db',
  process.env.DB_USER || 'admin_db',
  process.env.DB_PASSWORD || 'secret_password_123',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
  }
);

export default sequelize;
