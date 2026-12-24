
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models.js';
import { fail } from '../middleware.js';

const router = Router();

const session = (user) => ({
  token: jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  ),
  user: {
    id: user.id,
    name: user.name,
    role: user.role
  },
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 72
  ) {
    throw fail(400, 'Password must be 8 to 72 characters');
  }

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10)
  });

  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw fail(400, 'Email and password are required');
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw fail(401, 'Wrong email or password');
  }

  res.json(session(user));
});

export default router;
