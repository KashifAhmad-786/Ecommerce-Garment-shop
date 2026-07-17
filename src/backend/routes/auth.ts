import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User';
import { protect } from '../middleware/auth';
import { mockUsers } from '../mockData';

const router = express.Router();

const hasMongo = () => process.env.MONGODB_URI && process.env.MONGODB_URI.startsWith('mongodb') && mongoose.connection.readyState === 1;

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// @route   POST /api/users/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  // Quick mock if MONGODB_URI is not set
  if (!hasMongo()) {
     const mockUser = mockUsers.find(u => u.email === email);
     if (mockUser) {
         return res.json({ _id: mockUser._id, name: mockUser.name, email: mockUser.email, isAdmin: mockUser.isAdmin, token: generateToken(mockUser._id) });
     }
     return res.status(401).json({ message: 'Invalid email or password' });
  }

  const user = await User.findOne({ email });

  if (user && (await (user as any).matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken((user._id as any).toString()),
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
});

// @route   POST /api/users/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!hasMongo()) {
    const exists = mockUsers.find(u => u.email === email);
    if (exists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const newUser = { _id: email, name, email, isAdmin: false, password };
    mockUsers.push(newUser);
    return res.status(201).json({ _id: newUser._id, name: newUser.name, email: newUser.email, isAdmin: newUser.isAdmin, token: generateToken(newUser._id) });
  }

  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken((user._id as any).toString()),
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
});

// @route   GET /api/users/profile
router.get('/profile', protect, async (req: any, res) => {
  if (!hasMongo()) {
     return res.json({ _id: req.user._id, name: req.user.name, email: req.user.email, isAdmin: req.user.isAdmin });
  }
  
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// @route   GET /api/users
router.get('/', protect, async (req: any, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }

  if (!hasMongo()) {
    return res.json(mockUsers.map(u => ({ _id: u._id, name: u.name, email: u.email, isAdmin: u.isAdmin })));
  }

  const users = await User.find({});
  res.json(users);
});

// @route   DELETE /api/users/:id
router.delete('/:id', protect, async (req: any, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }

  if (!hasMongo()) {
    const idx = mockUsers.findIndex(u => u._id === req.params.id);
    if (idx !== -1) {
      mockUsers.splice(idx, 1);
      return res.json({ message: 'User removed' });
    }
    return res.status(404).json({ message: 'User not found' });
  }

  const user = await User.findById(req.params.id);

  if (user) {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

export default router;
