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
import { Comment, Item, User, sequelize } from "../models/index.js";

//await sequelize.sync();

const commentController = {
  addComment: async (req, res) => {
    try {
      const { content } = req.body;
      const itemId = req.params.id;

      // Check if item exists
      const item = await Item.findByPk(itemId);
      if (!item) {
        req.flash("error_msg", "Item not found!");
        return res.redirect("/items");
      }

      await Comment.create({
        content,
        itemId,
        userId: req.user.id,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      req.flash("success_msg", "Comment added successfully!");
      res.redirect(`/items/${itemId}`);
    } catch (error) {
      req.flash("error_msg", "Error adding comment!");
      res.redirect(`/items/${req.params.id}`);
    }
  },

  editComment: async (req, res) => {
    try {
      const { content } = req.body;
      const comment = await Comment.findByPk(req.params.commentId);

      if (!comment) {
        req.flash("error_msg", "Comment not found!");
        return res.redirect(`/items/${req.params.id}`);
      }

      // Check if user owns the comment or is staff/admin
      if (comment.userId !== req.user.id && !['staff', 'admin', 'system_admin'].includes(req.user.role)) {
        req.flash("error_msg", "Unauthorized to edit this comment!");
        return res.redirect(`/items/${req.params.id}`);
      }

      await Comment.update(
        { content, updatedAt: new Date() },
        { where: { id: req.params.commentId } }
      );

      req.flash("success_msg", "Comment updated successfully!");
      res.redirect(`/items/${req.params.id}`);
    } catch (error) {
      req.flash("error_msg", "Error updating comment!");
      res.redirect(`/items/${req.params.id}`);
    }
  },

  deleteComment: async (req, res) => {
    try {
      const comment = await Comment.findByPk(req.params.commentId);

      if (!comment) {
        req.flash("error_msg", "Comment not found!");
        return res.redirect(`/items/${req.params.id}`);
      }

      // Check if user owns the comment or is staff/admin
      if (comment.userId !== req.user.id && !['staff', 'admin', 'system_admin'].includes(req.user.role)) {
        req.flash("error_msg", "Unauthorized to delete this comment!");
        return res.redirect(`/items/${req.params.id}`);
      }

      await Comment.destroy({ where: { id: req.params.commentId } });
      req.flash("success_msg", "Comment deleted successfully!");
      res.redirect(`/items/${req.params.id}`);
    } catch (error) {
      req.flash("error_msg", "Error deleting comment!");
      res.redirect(`/items/${req.params.id}`);
    }
  },

  getComments: async (req, res) => {
    try {
      const comments = await Comment.findAll({
        where: { itemId: req.params.id },
        include: [{ model: User, attributes: ['name', 'role'] }],
        order: [['createdAt', 'DESC']]
      });

      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Error fetching comments" });
    }
  },

  moderateComment: async (req, res) => {
    try {
      // Staff/Admin only function
      const { action } = req.body; // 'approve' or 'reject'
      
      if (action === 'approve') {
        await Comment.update(
          { isApproved: true },
          { where: { id: req.params.commentId } }
        );
        req.flash("success_msg", "Comment approved!");
      } else if (action === 'reject') {
        await Comment.update(
          { isApproved: false },
          { where: { id: req.params.commentId } }
        );
        req.flash("success_msg", "Comment rejected!");
      }

      res.redirect(`/items/${req.params.id}`);
    } catch (error) {
      req.flash("error_msg", "Error moderating comment!");
      res.redirect(`/items/${req.params.id}`);
    }
  }
};

export { commentController };

