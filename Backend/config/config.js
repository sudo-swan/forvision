require('dotenv').config();

const common = {
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || null,
  host: process.env.DB_HOST || '127.0.0.1',
  dialect: 'mysql'
};

module.exports = {
  development: { ...common, database: 'yanusone_db' },
  test: { ...common, database: 'yanusone_test_db' },
  production: { ...common, database: 'yanusone_prod_db' }
};
