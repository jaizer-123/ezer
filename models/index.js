import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

// User Model
export const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  email: { 
    type: DataTypes.STRING, 
    allowNull: false,
    unique: true
  },
  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  role: {
    type: DataTypes.ENUM('user', 'staff', 'admin', 'system_admin'),
    defaultValue: 'user'
  },
  studentId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'users'
});

// Item Model
export const Item = sequelize.define("Item", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  itemType: {
    type: DataTypes.ENUM('lost', 'found'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'resolved', 'found', 'lost'),
    defaultValue: 'pending'
  },
  contactInfo: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true
  },
  reportedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'items'
});

// Comment Model
export const Comment = sequelize.define("Comment", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  isApproved: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'comments'
});

// Resolution Model
export const Resolution = sequelize.define("Resolution", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  resolutionNotes: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  resolvedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'resolutions'
});

// Report Model
export const Report = sequelize.define("Report", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  reportType: {
    type: DataTypes.STRING,
    allowNull: false
  },
  parameters: {
    type: DataTypes.TEXT, // Store filter parameters as JSON
    allowNull: true
  },
  data: {
    type: DataTypes.TEXT, // Store report data as JSON
    allowNull: true
  }
}, {
  tableName: 'reports'
});

// Define Relationships

// User - Item (One-to-Many)
User.hasMany(Item, { foreignKey: 'userId', as: 'ReportedItems' });
Item.belongsTo(User, { foreignKey: 'userId', as: 'User' });

// User - Item (Staff Assignment - One-to-Many)
User.hasMany(Item, { foreignKey: 'assignedStaffId', as: 'AssignedItems' });
Item.belongsTo(User, { foreignKey: 'assignedStaffId', as: 'AssignedStaff' });

// Item - Comment (One-to-Many)
Item.hasMany(Comment, { foreignKey: 'itemId' });
Comment.belongsTo(Item, { foreignKey: 'itemId' });

// User - Comment (One-to-Many)
User.hasMany(Comment, { foreignKey: 'userId' });
Comment.belongsTo(User, { foreignKey: 'userId' });

// Item - Resolution (One-to-One)
Item.hasOne(Resolution, { foreignKey: 'itemId' });
Resolution.belongsTo(Item, { foreignKey: 'itemId' });

// User - Resolution (Staff - One-to-Many)
User.hasMany(Resolution, { foreignKey: 'staffId', as: 'Resolutions' });
Resolution.belongsTo(User, { foreignKey: 'staffId', as: 'Staff' });

// User - Report (One-to-Many)
User.hasMany(Report, { foreignKey: 'generatedBy' });
Report.belongsTo(User, { foreignKey: 'generatedBy' });

export { sequelize };