// sequelize.cjs
require('dotenv/config');

//Configuracion para la base de datos
const dbConfig = {
  username: process.env.DB_USER || 'admin_db',
  password: process.env.DB_PASSWORD || 'secret_password_123',
  database: process.env.DB_NAME || 'practica_db',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
};

module.exports = {
  development: dbConfig,
  test: dbConfig,
  production: dbConfig,
};
