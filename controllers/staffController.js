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
import { Item, User, Resolution, Comment, sequelize } from "../models/index.js";

//await sequelize.sync();

const staffController = {
  dashboard: async (req, res) => {
    try {
      const staffId = req.user.id;
      
      // Staff-specific statistics
      const assignedItems = await Item.count({ 
        where: { assignedStaffId: staffId } 
      });
      const pendingItems = await Item.count({ 
        where: { 
          assignedStaffId: staffId,
          status: 'pending'
        } 
      });
      const resolvedItems = await Item.count({ 
        where: { 
          assignedStaffId: staffId,
          status: 'resolved'
        } 
      });

      // Recent assigned items
      const recentItems = await Item.findAll({
        where: { assignedStaffId: staffId },
        order: [['createdAt', 'DESC']],
        limit: 10,
        include: [
          { model: User, attributes: ['name', 'email'] }
        ]
      });

      res.render("staff/dashboard", {
        assignedItems,
        pendingItems,
        resolvedItems,
        recentItems
      });
    } catch (error) {
      req.flash("error_msg", "Error loading dashboard!");
      res.redirect("/staff/dashboard");
    }
  },

  manageItems: async (req, res) => {
    try {
      const items = await Item.findAll({
        order: [['createdAt', 'DESC']],
        include: [
          { model: User, attributes: ['name', 'email'] },
          { model: User, as: 'AssignedStaff', attributes: ['name'] }
        ]
      });
      res.render("staff/items", { items });
    } catch (error) {
      req.flash("error_msg", "Error loading items!");
      res.redirect("/staff/dashboard");
    }
  },

  assignToMe: async (req, res) => {
    try {
      await Item.update(
        { assignedStaffId: req.user.id },
        { where: { id: req.params.id } }
      );
      
      req.flash("success_msg", "Item assigned to you successfully!");
      res.redirect("/staff/items");
    } catch (error) {
      req.flash("error_msg", "Error assigning item!");
      res.redirect("/staff/items");
    }
  },

  updateItemStatus: async (req, res) => {
    try {
      const { status } = req.body;
      await Item.update(
        { status },
        { where: { id: req.params.id } }
      );

      req.flash("success_msg", "Item status updated successfully!");
      res.redirect("/staff/items");
    } catch (error) {
      req.flash("error_msg", "Error updating item status!");
      res.redirect("/staff/items");
    }
  },

  addResolution: async (req, res) => {
    try {
      const { resolutionNotes } = req.body;
      const itemId = req.params.id;
      
      // Create resolution record
      await Resolution.create({
        itemId,
        staffId: req.user.id,
        resolutionNotes,
        resolvedAt: new Date()
      });

      // Update item status to resolved
      await Item.update(
        { status: 'resolved' },
        { where: { id: itemId } }
      );

      req.flash("success_msg", "Resolution added successfully!");
      res.redirect("/staff/items");
    } catch (error) {
      req.flash("error_msg", "Error adding resolution!");
      res.redirect("/staff/items");
    }
  },

  viewResolutions: async (req, res) => {
    try {
      const resolutions = await Resolution.findAll({
        order: [['resolvedAt', 'DESC']],
        include: [
          { model: Item, include: [User] },
          { model: User, as: 'Staff', attributes: ['name'] }
        ]
      });
      res.render("staff/resolutions", { resolutions });
    } catch (error) {
      req.flash("error_msg", "Error loading resolutions!");
      res.redirect("/staff/dashboard");
    }
  }
};

export { staffController };

