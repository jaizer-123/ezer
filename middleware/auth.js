import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

// JWT Authentication Middleware
export const authenticateToken = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user || !user.isActive) {
      res.clearCookie('token');
      req.user = null;
      return next();
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.clearCookie('token');
    req.user = null;
    next();
  }
};

// Check if user is authenticated
export const ensureAuth = (req, res, next) => {
  if (req.user) {
    return next();
  }
  
  req.flash('error_msg', 'Please log in to access this page');
  res.redirect('/login');
};

// Check if user is guest (not authenticated)
export const ensureGuest = (req, res, next) => {
  if (!req.user) {
    return next();
  }
  
  // Redirect based on role
  switch (req.user.role) {
    case 'admin':
    case 'system_admin':
      return res.redirect('/admin/dashboard');
    case 'staff':
      return res.redirect('/staff/dashboard');
    default:
      return res.redirect('/dashboard');
  }
};

// Role-based authorization middleware
export const ensureRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      req.flash('error_msg', 'Please log in to access this page');
      return res.redirect('/login');
    }

    if (!roles.includes(req.user.role)) {
      req.flash('error_msg', 'Access denied. Insufficient permissions.');
      return res.redirect('/dashboard');
    }

    next();
  };
};

// Specific role middlewares
export const requireAdmin = ensureRole(['admin', 'system_admin']);
export const requireStaff = ensureRole(['staff', 'admin', 'system_admin']);
export const requireUser = ensureRole(['user', 'staff', 'admin', 'system_admin']);

// Check ownership or staff/admin access
export const canModifyItem = async (req, res, next) => {
  try {
    const { Item } = await import('../models/index.js');
    const item = await Item.findByPk(req.params.id);
    
    if (!item) {
      req.flash('error_msg', 'Item not found');
      return res.redirect('/items');
    }

    // Allow if user owns the item or is staff/admin
    if (item.userId === req.user.id || ['staff', 'admin', 'system_admin'].includes(req.user.role)) {
      return next();
    }

    req.flash('error_msg', 'Unauthorized to modify this item');
    res.redirect('/items');
  } catch (error) {
    console.error('canModifyItem error:', error);
    req.flash('error_msg', 'Server error');
    res.redirect('/items');
  }
};

// Check comment ownership or staff/admin access
export const canModifyComment = async (req, res, next) => {
  try {
    const { Comment } = await import('../models/index.js');
    const comment = await Comment.findByPk(req.params.commentId);
    
    if (!comment) {
      req.flash('error_msg', 'Comment not found');
      return res.redirect(`/items/${req.params.id}`);
    }

    // Allow if user owns the comment or is staff/admin
    if (comment.userId === req.user.id || ['staff', 'admin', 'system_admin'].includes(req.user.role)) {
      return next();
    }

    req.flash('error_msg', 'Unauthorized to modify this comment');
    res.redirect(`/items/${req.params.id}`);
  } catch (error) {
    console.error('canModifyComment error:', error);
    req.flash('error_msg', 'Server error');
    res.redirect(`/items/${req.params.id}`);
  }
};