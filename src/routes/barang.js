const express = require('express');
const pool = require('../config/db');
const { validateBarang, validateId } = require('../middleware/validate');

const router = express.Router();
const COLS = 'kode_barang, nama_barang, kategori, jumlah_stok, harga, lokasi_penyimpanan';

// GET /api/barang?q=&kategori=
router.get('/', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const kategori = String(req.query.kategori || '').trim();
    const [rows] = await pool.execute(
      `SELECT * FROM barang
       WHERE (nama_barang LIKE ? OR kode_barang LIKE ?)
         AND (? = '' OR kategori = ?)
       ORDER BY id DESC`,
      [`%${q}%`, `%${q}%`, kategori, kategori]
    );
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/barang/ringkasan  (harus sebelum /:id)
router.get('/ringkasan', async (req, res, next) => {
  try {
    const [[total]] = await pool.execute(
      'SELECT COUNT(*) AS total_barang, COALESCE(SUM(jumlah_stok), 0) AS total_stok FROM barang'
    );
    const [kats] = await pool.execute('SELECT DISTINCT kategori FROM barang ORDER BY kategori');
    res.json({
      total_barang: Number(total.total_barang),
      total_stok: Number(total.total_stok),
      jumlah_kategori: kats.length,
      kategori: kats.map((k) => k.kategori),
    });
  } catch (err) { next(err); }
});

// GET /api/barang/:id
router.get('/:id', validateId, async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM barang WHERE id = ?', [req.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Barang tidak ditemukan.' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

// POST /api/barang
router.post('/', validateBarang, async (req, res, next) => {
  try {
    const b = req.barang;
    const [result] = await pool.execute(
      `INSERT INTO barang (${COLS}) VALUES (?, ?, ?, ?, ?, ?)`,
      [b.kode_barang, b.nama_barang, b.kategori, b.jumlah_stok, b.harga, b.lokasi_penyimpanan]
    );
    const [rows] = await pool.execute('SELECT * FROM barang WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
});

// PUT /api/barang/:id
router.put('/:id', validateId, validateBarang, async (req, res, next) => {
  try {
    const b = req.barang;
    const [result] = await pool.execute(
      `UPDATE barang SET kode_barang = ?, nama_barang = ?, kategori = ?,
              jumlah_stok = ?, harga = ?, lokasi_penyimpanan = ?
       WHERE id = ?`,
      [b.kode_barang, b.nama_barang, b.kategori, b.jumlah_stok, b.harga, b.lokasi_penyimpanan, req.id]
    );
    // affectedRows = baris yang cocok (bukan yang berubah), jadi 0 berarti id tidak ada
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Barang tidak ditemukan.' });
    const [rows] = await pool.execute('SELECT * FROM barang WHERE id = ?', [req.id]);
    res.json(rows[0]);
  } catch (err) { next(err); }
});

// DELETE /api/barang/:id
router.delete('/:id', validateId, async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM barang WHERE id = ?', [req.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Barang tidak ditemukan.' });
    res.json({ message: 'Barang berhasil dihapus.' });
  } catch (err) { next(err); }
});

module.exports = router;
