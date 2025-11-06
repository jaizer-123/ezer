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
import { User, sequelize } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

//await sequelize.sync();

const authController = {
  loginForm: (req, res) => res.render("auth/login"),

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ where: { email } });

      if (!user) {
        req.flash("error_msg", "Invalid credentials!");
        return res.redirect("/login");
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        req.flash("error_msg", "Invalid credentials!");
        return res.redirect("/login");
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.cookie("token", token, { httpOnly: true });
      req.flash("success_msg", "Login successful!");

      // Redirect based on role
      switch (user.role) {
        case "admin":
        case "system_admin":
          return res.redirect("/admin/dashboard");
        case "staff":
          return res.redirect("/staff/dashboard");
        default:
          return res.redirect("/dashboard");
      }
    } catch (error) {
      req.flash("error_msg", "Server error!");
      res.redirect("/login");
    }
  },

  registerForm: (req, res) => res.render("auth/register"),

  register: async (req, res) => {
    try {
      const { name, email, password, password2, studentId } = req.body;

      if (password !== password2) {
        req.flash("error_msg", "Passwords do not match!");
        return res.redirect("/register");
      }

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        req.flash("error_msg", "Email already registered!");
        return res.redirect("/register");
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      await User.create({
        name,
        email,
        password: hashedPassword,
        studentId,
        role: "user"
      });

      req.flash("success_msg", "Registration successful! Please login.");
      res.redirect("/login");
    } catch (error) {
      req.flash("error_msg", "Server error during registration!");
      res.redirect("/register");
    }
  },

  logout: (req, res) => {
    res.clearCookie("token");
    req.flash("success_msg", "You have been logged out!");
    res.redirect("/login");
  },

  profile: async (req, res) => {
    try {
      const user = await User.findByPk(req.user.id);
      res.render("auth/profile", { user });
    } catch (error) {
      req.flash("error_msg", "Error loading profile!");
      res.redirect("/dashboard");
    }
  },

  updateProfile: async (req, res) => {
    try {
      const { name, email } = req.body;
      await User.update({ name, email }, { where: { id: req.user.id } });
      
      req.flash("success_msg", "Profile updated successfully!");
      res.redirect("/profile");
    } catch (error) {
      req.flash("error_msg", "Error updating profile!");
      res.redirect("/profile");
    }
  }
};

export { authController };

