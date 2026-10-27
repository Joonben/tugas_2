// Harus dipasang paling akhir. Detail error hanya di log, bukan ke klien.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Format JSON tidak valid.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Ukuran request terlalu besar.' });
  }
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Kode barang sudah digunakan.' });
  }
  const dbDown = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR'];
  if (dbDown.includes(err.code)) {
    console.error('[DB]', err.code, err.message);
    return res.status(503).json({ error: 'Database tidak tersedia. Coba lagi sebentar.' });
  }
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
}

module.exports = errorHandler;
