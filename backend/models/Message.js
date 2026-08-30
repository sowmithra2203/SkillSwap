const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  swapRequestId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  senderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  text: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  type: {
    type: DataTypes.ENUM('text', 'image', 'file'),
    defaultValue: 'text',
  },
  fileUrl:      { type: DataTypes.STRING(500), defaultValue: '' },
  fileName:     { type: DataTypes.STRING(255), defaultValue: '' },
  fileSize:     { type: DataTypes.INTEGER,     defaultValue: 0  },
  fileMimeType: { type: DataTypes.STRING(100), defaultValue: '' },
}, { tableName: 'messages', timestamps: true });

module.exports = Message;