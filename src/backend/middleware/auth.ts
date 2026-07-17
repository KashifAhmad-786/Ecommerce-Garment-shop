import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import User from '../models/User';
import { mockUsers } from '../mockData';

export interface AuthRequest extends Request {
  user?: any;
}

const hasMongo = () => process.env.MONGODB_URI && process.env.MONGODB_URI.startsWith('mongodb') && mongoose.connection.readyState === 1;

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      
      if (!hasMongo()) {
        const mockUser = mockUsers.find(u => u._id === decoded.id);
        if (mockUser) {
           req.user = { _id: mockUser._id, name: mockUser.name, email: mockUser.email, isAdmin: mockUser.isAdmin };
           return next();
        }
        res.status(401).json({ message: 'Not authorized, user not found' });
        return;
      }

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        res.status(401).json({ message: 'Not authorized, user not found' });
        return;
      }
      
      req.user = user;
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
      return;
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
    return;
  }
};

export const admin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};
