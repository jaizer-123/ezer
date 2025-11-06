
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
import { Item, User, sequelize } from "../models/index.js";

//await sequelize.sync();

const homeController = {
  homePage: async (req, res) => {
    try {
      // Get recent lost and found items for the homepage
      const recentLostItems = await Item.findAll({
        where: { itemType: 'lost', status: 'pending' },
        order: [['createdAt', 'DESC']],
        limit: 6,
        include: [{ model: User, attributes: ['name'] }]
      });

      const recentFoundItems = await Item.findAll({
        where: { itemType: 'found', status: 'pending' },
        order: [['createdAt', 'DESC']],
        limit: 6,
        include: [{ model: User, attributes: ['name'] }]
      });

      // Get quick statistics for homepage
      const totalItems = await Item.count();
      const resolvedItems = await Item.count({ where: { status: 'resolved' } });
      const successRate = totalItems > 0 ? Math.round((resolvedItems / totalItems) * 100) : 0;

      res.render("home", {
        title: "Lost and Found System - Home",
        user: req.user,
        recentLostItems,
        recentFoundItems,
        totalItems,
        resolvedItems,
        successRate
      });
    } catch (error) {
      console.error("Error loading homepage:", error);
      // Render homepage even if there's an error, just without dynamic data
      res.render("home", {
        title: "Lost and Found System - Home",
        user: req.user,
        recentLostItems: [],
        recentFoundItems: [],
        totalItems: 0,
        resolvedItems: 0,
        successRate: 0
      });
    }
  },

  aboutPage: (req, res) => {
    res.render("about", {
      title: "About Us",
      user: req.user
    });
  },

  contactPage: (req, res) => {
    res.render("contact", {
      title: "Contact Us",
      user: req.user
    });
  },

  faqPage: (req, res) => {
    res.render("faq", {
      title: "Frequently Asked Questions",
      user: req.user
    });
  }
};

export { homeController };
