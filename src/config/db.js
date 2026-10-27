const fs = require('fs');
const mysql = require('mysql2/promise');

// Swarm: password dibaca dari file secret (DB_PASSWORD_FILE).
// Lokal: fallback ke DB_PASSWORD.
function readPassword() {
  if (process.env.DB_PASSWORD_FILE) {
    return fs.readFileSync(process.env.DB_PASSWORD_FILE, 'utf8').trim();
  }
  return process.env.DB_PASSWORD || '';
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: readPassword(),
  database: process.env.DB_NAME || 'inventaris_db',
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 5000,
  charset: 'utf8mb4',
});

module.exports = pool;
