const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const UserSkill = sequelize.define('UserSkill', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  skillId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('offered', 'wanted'),
    allowNull: false,
  },
}, { tableName: 'user_skills', timestamps: true });

module.exports = UserSkill;