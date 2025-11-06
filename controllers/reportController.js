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
import { Item, User, Report, Resolution, sequelize } from "../models/index.js";
import { Op } from "sequelize";

//await sequelize.sync();

const reportController = {
  generateReport: async (req, res) => {
    try {
      const { startDate, endDate, reportType, status, category } = req.body;

      let whereClause = {};
      
      // Date range filter
      if (startDate && endDate) {
        whereClause.createdAt = {
          [Op.between]: [new Date(startDate), new Date(endDate)]
        };
      }

      // Additional filters
      if (status) whereClause.status = status;
      if (category) whereClause.category = category;

      let data;
      let reportTitle = "";

      switch (reportType) {
        case 'items':
          data = await Item.findAll({
            where: whereClause,
            include: [{ model: User, attributes: ['name', 'email'] }],
            order: [['createdAt', 'DESC']]
          });
          reportTitle = "Items Report";
          break;

        case 'resolutions':
          data = await Resolution.findAll({
            where: {
              resolvedAt: whereClause.createdAt ? {
                [Op.between]: [new Date(startDate), new Date(endDate)]
              } : {}
            },
            include: [
              { model: Item, include: [User] },
              { model: User, as: 'Staff', attributes: ['name'] }
            ],
            order: [['resolvedAt', 'DESC']]
          });
          reportTitle = "Resolutions Report";
          break;

        case 'statistics':
          const totalItems = await Item.count({ where: whereClause });
          const foundItems = await Item.count({ 
            where: { ...whereClause, status: 'found' } 
          });
          const lostItems = await Item.count({ 
            where: { ...whereClause, status: 'lost' } 
          });
          const resolvedItems = await Item.count({ 
            where: { ...whereClause, status: 'resolved' } 
          });
          const pendingItems = await Item.count({ 
            where: { ...whereClause, status: 'pending' } 
          });

          data = {
            totalItems,
            foundItems,
            lostItems,
            resolvedItems,
            pendingItems,
            resolutionRate: totalItems > 0 ? (resolvedItems / totalItems * 100).toFixed(2) : 0
          };
          reportTitle = "Statistics Report";
          break;

        default:
          data = [];
          reportTitle = "General Report";
      }

      // Save report record
      await Report.create({
        reportType,
        generatedBy: req.user.id,
        parameters: JSON.stringify(req.body),
        data: JSON.stringify(data)
      });

      res.render("reports/view", {
        data,
        reportTitle,
        filters: { startDate, endDate, reportType, status, category }
      });
    } catch (error) {
      req.flash("error_msg", "Error generating report!");
      res.redirect("/reports");
    }
  },

  reportForm: (req, res) => res.render("reports/generate"),

  reportHistory: async (req, res) => {
    try {
      const reports = await Report.findAll({
        order: [['createdAt', 'DESC']],
        include: [{ model: User, attributes: ['name'] }],
        limit: 20
      });
      res.render("reports/history", { reports });
    } catch (error) {
      req.flash("error_msg", "Error loading report history!");
      res.redirect("/reports");
    }
  },

  viewReport: async (req, res) => {
    try {
      const report = await Report.findByPk(req.params.id, {
        include: [{ model: User, attributes: ['name'] }]
      });

      if (!report) {
        req.flash("error_msg", "Report not found!");
        return res.redirect("/reports/history");
      }

      const data = JSON.parse(report.data);
      const filters = JSON.parse(report.parameters);

      res.render("reports/view", {
        data,
        reportTitle: `${report.reportType} Report`,
        filters,
        isHistorical: true
      });
    } catch (error) {
      req.flash("error_msg", "Error loading report!");
      res.redirect("/reports/history");
    }
  },

  exportReport: async (req, res) => {
    try {
      const { format } = req.params; // csv, pdf, etc.
      const report = await Report.findByPk(req.params.id);
      
      if (!report) {
        req.flash("error_msg", "Report not found!");
        return res.redirect("/reports/history");
      }

      const data = JSON.parse(report.data);
      
      // Implement export logic based on format
      switch (format) {
        case 'csv':
          // Generate CSV
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename=report-${report.id}.csv`);
          // CSV generation logic here
          break;
        case 'pdf':
          // Generate PDF
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename=report-${report.id}.pdf`);
          // PDF generation logic here
          break;
        default:
          req.flash("error_msg", "Unsupported export format!");
          return res.redirect(`/reports/${report.id}`);
      }
    } catch (error) {
      req.flash("error_msg", "Error exporting report!");
      res.redirect("/reports/history");
    }
  }
};

export { reportController };

