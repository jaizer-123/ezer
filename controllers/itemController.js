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
import { Item, User, Comment, Resolution, sequelize } from "../models/index.js";

//await sequelize.sync();

const itemController = {
  list: async (req, res) => {
    try {
      const { category, status, search } = req.query;
      let whereClause = {};

      // Apply filters
      if (category) whereClause.category = category;
      if (status) whereClause.status = status;
      if (search) {
        whereClause[Op.or] = [
          { title: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
          { location: { [Op.like]: `%${search}%` } }
        ];
      }

      const items = await Item.findAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        include: [
          { model: User, attributes: ['name', 'email'] },
          { model: User, as: 'AssignedStaff', attributes: ['name'] }
        ]
      });

      res.render("public/items", { items, filters: req.query });
    } catch (error) {
      req.flash("error_msg", "Error loading items!");
      res.redirect("/items");
    }
  },

  detail: async (req, res) => {
    try {
      const item = await Item.findByPk(req.params.id, {
        include: [
          { model: User, attributes: ['name', 'email'] },
          { model: User, as: 'AssignedStaff', attributes: ['name'] },
          { 
            model: Comment, 
            include: [{ model: User, attributes: ['name'] }],
            order: [['createdAt', 'DESC']]
          },
          { 
            model: Resolution,
            include: [{ model: User, as: 'Staff', attributes: ['name'] }]
          }
        ]
      });

      if (!item) {
        req.flash("error_msg", "Item not found!");
        return res.redirect("/items");
      }

      res.render("public/item-detail", { item });
    } catch (error) {
      req.flash("error_msg", "Error loading item details!");
      res.redirect("/items");
    }
  },

  reportForm: (req, res) => res.render("public/report-item"),

  reportItem: async (req, res) => {
    try {
      const { 
        title, 
        description, 
        category, 
        location, 
        itemType, 
        contactInfo 
      } = req.body;

      // Handle file upload if exists
      const image = req.file ? req.file.filename : null;

      await Item.create({
        title,
        description,
        category,
        location,
        itemType, // 'lost' or 'found'
        contactInfo,
        image,
        status: 'pending',
        userId: req.user.id,
        reportedAt: new Date()
      });

      req.flash("success_msg", "Item reported successfully!");
      res.redirect("/items");
    } catch (error) {
      req.flash("error_msg", "Error reporting item!");
      res.redirect("/report-item");
    }
  },

  myItems: async (req, res) => {
    try {
      const items = await Item.findAll({
        where: { userId: req.user.id },
        order: [['createdAt', 'DESC']],
        include: [
          { model: User, as: 'AssignedStaff', attributes: ['name'] }
        ]
      });

      res.render("public/my-items", { items });
    } catch (error) {
      req.flash("error_msg", "Error loading your items!");
      res.redirect("/dashboard");
    }
  },

  updateItem: async (req, res) => {
    try {
      const item = await Item.findByPk(req.params.id);
      
      // Check if user owns the item or is staff/admin
      if (item.userId !== req.user.id && !['staff', 'admin', 'system_admin'].includes(req.user.role)) {
        req.flash("error_msg", "Unauthorized to update this item!");
        return res.redirect("/items");
      }

      const { title, description, category, location, contactInfo } = req.body;
      const image = req.file ? req.file.filename : item.image;

      await Item.update(
        { title, description, category, location, contactInfo, image },
        { where: { id: req.params.id } }
      );

      req.flash("success_msg", "Item updated successfully!");
      res.redirect(`/items/${req.params.id}`);
    } catch (error) {
      req.flash("error_msg", "Error updating item!");
      res.redirect(`/items/${req.params.id}`);
    }
  },

  deleteItem: async (req, res) => {
    try {
      const item = await Item.findByPk(req.params.id);
      
      // Check if user owns the item or is staff/admin
      if (item.userId !== req.user.id && !['staff', 'admin', 'system_admin'].includes(req.user.role)) {
        req.flash("error_msg", "Unauthorized to delete this item!");
        return res.redirect("/items");
      }

      await Item.destroy({ where: { id: req.params.id } });
      req.flash("success_msg", "Item deleted successfully!");
      res.redirect("/items");
    } catch (error) {
      req.flash("error_msg", "Error deleting item!");
      res.redirect("/items");
    }
  }
};

export { itemController };

