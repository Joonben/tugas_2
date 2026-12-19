const express = require('express');
const path = require('path');
const pool = require('./config/db');
const barangRoutes = require('./routes/barang');
const healthRoutes = require('./routes/health');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));

app.use('/api/health', healthRoutes);
app.use('/api/barang', barangRoutes);

// API yang tidak dikenal -> 404 JSON
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));

app.use(errorHandler); // paling akhir

const PORT = Number(process.env.PORT || 3000);
const server = app.listen(PORT, '0.0.0.0', () => console.log(`Server berjalan di port ${PORT}`));

// Graceful shutdown: penting saat rolling update (Swarm mengirim SIGTERM)
function shutdown(signal) {
  console.log(`${signal} diterima, menutup server...`);
  server.close(async () => {
    try { await pool.end(); } catch (e) { /* abaikan */ }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 15000).unref(); // paksa keluar jika menggantung
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
