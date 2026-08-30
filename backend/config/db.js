const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL Connected!');
  } catch (err) {
    console.error('DB Error:', err.message);
    process.exit(1);
  }
};

const syncDB = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Tables synced!');
  } catch (err) {
    console.error('Sync Error:', err.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB, syncDB };