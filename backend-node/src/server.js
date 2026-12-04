import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { sequelize, User } from './models/index.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      ok: true,
      service: 'backend-node',
      database: 'connected',
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      service: 'backend-node',
      error: error.message,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

async function seedAdminIfMissing() {
  const adminExists = await User.findOne({ where: { role: 'admin' } });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    await User.create({
      name: 'Administrador Principal',
      email: 'admin@practica.com',
      password: hashedPassword,
      role: 'admin',
    });
    console.log('Admin inicial creado -> admin@practica.com / Admin123!');
  }
}

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Conexion a PostgreSQL establecida con Sequelize.');

    await seedAdminIfMissing();

    app.listen(PORT, () => {
      console.log(`Backend Node.js 24 escuchando en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

startServer();
