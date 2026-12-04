// userController.js
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { User } from '../models/index.js';

//constante para verificar los roles de usuario
const VALID_ROLES = ['admin', 'empleado'];


//funcion para obtener todos los usuarios y filtrar por el rol
export async function getUsers(req, res) {
  try {
    const where = {};
    if (req.query.role && VALID_ROLES.includes(req.query.role)) {
      where.role = req.query.role;
    }

    const users = await User.findAll({
      where,
      order: [['id', 'ASC']],
    });

    return res.json({ users });
  } catch (error) {
    return res.status(500).json({ message: 'Error al listar usuarios', error: error.message });
  }
}


//funcion para obtener al usuario por su id
export async function getUserById(req, res) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener usuario', error: error.message });
  }
}

//funcion para la creacion de un usuario
export async function createUser(req, res) {
  try {
    const { name, email, password, role = 'empleado' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nombre, email y password son obligatorios' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'El password debe tener al menos 6 caracteres' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Rol invalido. Usa admin o empleado' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ message: 'Ese email ya esta registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
    });

    return res.status(201).json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear usuario', error: error.message });
  }
}

//funcion para la actulizacion de los usuarios
export async function updateUser(req, res) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const { name, email, password, role } = req.body;

    if (role !== undefined && !VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Rol invalido. Usa admin o empleado' });
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();
      const duplicate = await User.findOne({
        where: { email: normalizedEmail, id: { [Op.ne]: user.id } },
      });
      if (duplicate) {
        return res.status(409).json({ message: 'Ese email ya pertenece a otro usuario' });
      }
      user.email = normalizedEmail;
    }

    if (name !== undefined) user.name = name.trim();
    if (role !== undefined) user.role = role;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'El password debe tener al menos 6 caracteres' });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar usuario', error: error.message });
  }
}

//funcion para eliminar el registro de un usuario 
export async function deleteUser(req, res) {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'No puedes eliminar tu propio usuario administrador' });
    }

    const user = await User.findByPk(targetId);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    await user.destroy();
    return res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar usuario', error: error.message });
  }
}
