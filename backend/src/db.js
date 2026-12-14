// Shared MySQL pool; connections are reused across API requests.
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'bakery_user',
  password: process.env.DB_PASSWORD || 'local_bakery_password',
  database: process.env.DB_NAME || 'bakery',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
