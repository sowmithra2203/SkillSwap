const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Skill = sequelize.define('Skill', {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true,
  },
  name: {
    type:      DataTypes.STRING(100),
    allowNull: false,
    unique:    true,
  },
  category: {
    type:         DataTypes.STRING(100),
    defaultValue: 'General',
  },
  // FIX: status column add panninom — MySQL la illama error varuthu
  status: {
    type:         DataTypes.STRING(50),
    defaultValue: 'active',
  },
}, { tableName: 'skills', timestamps: true });

module.exports = Skill;
