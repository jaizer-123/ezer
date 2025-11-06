
  /*
    MIT License
    
    Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
    Mindoro State University - Philippines

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */
    
import express from 'express';
import { homeController } from '../controllers/homeController.js';
import { authController } from '../controllers/authController.js';
import { itemController } from '../controllers/itemController.js';
import { staffController } from '../controllers/staffController.js';
import { adminController } from '../controllers/adminController.js';
import { commentController } from '../controllers/commentController.js';
import { reportController } from '../controllers/reportController.js';

import { ensureAuth, ensureGuest, ensureRole } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Home Routes
router.get('/', homeController.homePage);
router.get('/about', homeController.aboutPage);
router.get('/contact', homeController.contactPage);
router.get('/faq', homeController.faqPage);

// Auth Routes
router.get('/login', ensureGuest, authController.loginForm);
router.post('/login', ensureGuest, authController.login);
router.get('/register', ensureGuest, authController.registerForm);
router.post('/register', ensureGuest, authController.register);
router.post('/logout', ensureAuth, authController.logout);
router.get('/profile', ensureAuth, authController.profile);
router.post('/profile', ensureAuth, authController.updateProfile);

// Item Routes (Public & User)
router.get('/items', itemController.list);
router.get('/items/:id', itemController.detail);
router.get('/report-item', ensureAuth, itemController.reportForm);
router.post('/report-item', ensureAuth, upload.single('image'), itemController.reportItem);
router.get('/my-items', ensureAuth, itemController.myItems);
router.post('/items/update/:id', ensureAuth, upload.single('image'), itemController.updateItem);
router.post('/items/delete/:id', ensureAuth, itemController.deleteItem);

// Comment Routes
router.post('/items/:id/comments', ensureAuth, commentController.addComment);
router.post('/items/:id/comments/:commentId/edit', ensureAuth, commentController.editComment);
router.post('/items/:id/comments/:commentId/delete', ensureAuth, commentController.deleteComment);
router.get('/items/:id/comments', ensureAuth, commentController.getComments);
router.post('/items/:id/comments/:commentId/moderate', ensureRole(['staff', 'admin', 'system_admin']), commentController.moderateComment);

// Staff Routes
router.get('/staff/dashboard', ensureRole(['staff', 'admin', 'system_admin']), staffController.dashboard);
router.get('/staff/items', ensureRole(['staff', 'admin', 'system_admin']), staffController.manageItems);
router.post('/staff/items/assign/:id', ensureRole(['staff', 'admin', 'system_admin']), staffController.assignToMe);
router.post('/staff/items/status/:id', ensureRole(['staff', 'admin', 'system_admin']), staffController.updateItemStatus);
router.post('/staff/items/resolution/:id', ensureRole(['staff', 'admin', 'system_admin']), staffController.addResolution);
router.get('/staff/resolutions', ensureRole(['staff', 'admin', 'system_admin']), staffController.viewResolutions);

// Admin Routes
router.get('/admin/dashboard', ensureRole(['admin', 'system_admin']), adminController.dashboard);
router.get('/admin/users', ensureRole(['admin', 'system_admin']), adminController.manageUsers);
router.get('/admin/users/create', ensureRole(['admin', 'system_admin']), adminController.createUserForm);
router.post('/admin/users/create', ensureRole(['admin', 'system_admin']), adminController.createUser);
router.get('/admin/users/edit/:id', ensureRole(['admin', 'system_admin']), adminController.editUser);
router.post('/admin/users/update/:id', ensureRole(['admin', 'system_admin']), adminController.updateUser);
router.post('/admin/users/delete/:id', ensureRole(['admin', 'system_admin']), adminController.deleteUser);
router.get('/admin/settings', ensureRole(['admin', 'system_admin']), adminController.systemSettings);
router.post('/admin/settings', ensureRole(['admin', 'system_admin']), adminController.updateSettings);

// Report Routes
router.get('/reports', ensureRole(['staff', 'admin', 'system_admin']), reportController.reportForm);
router.post('/reports/generate', ensureRole(['staff', 'admin', 'system_admin']), reportController.generateReport);
router.get('/reports/history', ensureRole(['staff', 'admin', 'system_admin']), reportController.reportHistory);
router.get('/reports/:id', ensureRole(['staff', 'admin', 'system_admin']), reportController.viewReport);
router.get('/reports/export/:id/:format', ensureRole(['staff', 'admin', 'system_admin']), reportController.exportReport);

// Dashboard redirect based on role
router.get('/dashboard', ensureAuth, (req, res) => {
  switch (req.user.role) {
    case 'admin':
    case 'system_admin':
      return res.redirect('/admin/dashboard');
    case 'staff':
      return res.redirect('/staff/dashboard');
    default:
      return res.redirect('/items');
  }
});

// 404 Handler
router.use('*', (req, res) => {
  res.status(404).render('404', {
    title: 'Page Not Found',
    user: req.user
  });
});

export default router;
