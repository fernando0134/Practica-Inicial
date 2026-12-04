// authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

//constante para obtener la clave secreta
const getJwtSecret = () => process.env.JWT_SECRET || 'super_secreto_jwt_practica';

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    getJwtSecret(),
    { expiresIn: '8h' }
  );
}


//Funcion para creacion de un usuario
export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nombre, email y password son obligatorios' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'El password debe tener al menos 6 caracteres' });
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.status(409).json({ message: 'Ese email ya esta registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Por seguridad, el registro publico siempre asigna el rol 'empleado'
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'empleado',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    return res.status(500).json({ message: 'Error al registrar usuario', error: error.message });
  }
}

//Funcion de inicio de sesion
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email y password son obligatorios' });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales invalidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales invalidas' });
    }

    const token = signToken(user);
    return res.json({ token, user });
  } catch (error) {
    return res.status(500).json({ message: 'Error al iniciar sesion', error: error.message });
  }
}

//funcion para verificar el usuario y dirigirlo a la ruta correspondiente
export async function me(req, res) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener perfil', error: error.message });
  }
}
