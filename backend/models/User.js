const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true,
    comment:       'PRIMARY KEY',
  },
  name:     { type: DataTypes.STRING(100), allowNull: false },
  email:    { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  bio:      { type: DataTypes.TEXT, defaultValue: '' },
  skillsOffered: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('skillsOffered')); } catch { return []; }
    },
    set(val) {
      this.setDataValue('skillsOffered', JSON.stringify(val || []));
    },
  },
  skillsWanted: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('skillsWanted')); } catch { return []; }
    },
    set(val) {
      this.setDataValue('skillsWanted', JSON.stringify(val || []));
    },
  },
  ratings: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('ratings')); } catch { return []; }
    },
    // FIX: setter now accepts both array and string safely
    set(val) {
      if (Array.isArray(val)) {
        this.setDataValue('ratings', JSON.stringify(val));
      } else if (typeof val === 'string') {
        try {
          JSON.parse(val); // validate it's valid JSON
          this.setDataValue('ratings', val);
        } catch {
          this.setDataValue('ratings', '[]');
        }
      } else {
        this.setDataValue('ratings', '[]');
      }
    },
  },
}, { tableName: 'users', timestamps: true });

module.exports = User;