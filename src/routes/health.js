const express = require('express');
const os = require('os');
const pool = require('../config/db');
const pkg = require('../../package.json');

const router = express.Router();

// Liveness: selalu 200 selama proses web hidup, supaya DB yang mati
// tidak membuat SEMUA replica web ditandai unhealthy dan di-restart bersamaan.
// Status DB dilaporkan terpisah di field "database".
router.get('/', async (req, res) => {
  let database = 'up';
  try {
    const conn = await pool.getConnection();
    try { await conn.ping(); } finally { conn.release(); }
  } catch (e) {
    database = 'down';
  }
  res.json({ status: 'ok', version: pkg.version, hostname: os.hostname(), database });
});

module.exports = router;
