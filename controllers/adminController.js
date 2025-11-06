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
import { User, Item, Report, Comment, Resolution, sequelize } from "../models/index.js";

//await sequelize.sync();
systemSettings: (req, res) => {
  res.render("admin/settings", {
    title: "System Settings",
    user: req.user
  });
}
const adminController = {
  dashboard: async (req, res) => {
    try {
      // Dashboard statistics
      const totalUsers = await User.count();
      const totalItems = await Item.count();
      const foundItems = await Item.count({ where: { status: 'found' } });
      const lostItems = await Item.count({ where: { status: 'lost' } });
      const resolvedItems = await Item.count({ where: { status: 'resolved' } });
      
      // Recent activities
      const recentItems = await Item.findAll({
        order: [['createdAt', 'DESC']],
        limit: 10,
        include: [{ model: User, attributes: ['name'] }]
      });

      res.render("admin/dashboard", {
        totalUsers,
        totalItems,
        foundItems,
        lostItems,
        resolvedItems,
        recentItems
      });
    } catch (error) {
      req.flash("error_msg", "Error loading dashboard!");
      res.redirect("/admin/dashboard");
    }
  },

  manageUsers: async (req, res) => {
    try {
      const users = await User.findAll({
        order: [['createdAt', 'DESC']]
      });
      res.render("admin/users", { users });
    } catch (error) {
      req.flash("error_msg", "Error loading users!");
      res.redirect("/admin/dashboard");
    }
  },

  createUserForm: (req, res) => res.render("admin/user-form"),

  createUser: async (req, res) => {
    try {
      const { name, email, password, role, studentId } = req.body;
      const hashedPassword = await bcrypt.hash(password, 12);
      
      await User.create({
        name,
        email,
        password: hashedPassword,
        role,
        studentId
      });

      req.flash("success_msg", "User created successfully!");
      res.redirect("/admin/users");
    } catch (error) {
      req.flash("error_msg", "Error creating user!");
      res.redirect("/admin/users/create");
    }
  },

  editUser: async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        req.flash("error_msg", "User not found!");
        return res.redirect("/admin/users");
      }
      res.render("admin/user-form", { user, isEdit: true });
    } catch (error) {
      req.flash("error_msg", "Error loading user!");
      res.redirect("/admin/users");
    }
  },
  updateUser: async (req, res) => {
    try {
      const { name, email, role, studentId } = req.body;
      await User.update(
        { name, email, role, studentId },
        { where: { id: req.params.id } }
      );
      req.flash("success_msg", "User updated successfully!");
      res.redirect("/admin/users");
    } catch (error) {
      req.flash("error_msg", "Error updating user!");
      res.redirect(`/admin/users/edit/${req.params.id}`);
    }
  },
  deleteUser: async (req, res) => {
    try {
      // Prevent admin from deleting themselves
      if (req.params.id === req.user.id) {
        req.flash("error_msg", "Cannot delete your own account!");
        return res.redirect("/admin/users");
      }
      await User.destroy({ where: { id: req.params.id } });
      req.flash("success_msg", "User deleted successfully!");
      res.redirect("/admin/users");
    } catch (error) {
      req.flash("error_msg", "Error deleting user!");
      res.redirect("/admin/users");
    }
  },
  systemSettings: (req, res) => {
    res.render("admin/settings");
  },
  updateSettings: async (req, res) => {
    try {
      // Handle system settings update
      const { siteName, contactEmail, maxFileSize } = req.body;
      // Update settings in database or config
      req.flash("success_msg", "Settings updated successfully!");
      res.redirect("/admin/settings");
    } catch (error) {
      req.flash("error_msg", "Error updating settings!");
      res.redirect("/admin/settings");
    }
  }
};

export { adminController };

