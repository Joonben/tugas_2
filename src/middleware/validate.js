// Memvalidasi & membersihkan body barang. Hasil bersih ada di req.barang.
function validateBarang(req, res, next) {
  const b = req.body || {};
  const errors = [];

  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const kode = str(b.kode_barang);
  const nama = str(b.nama_barang);
  const kategori = str(b.kategori);
  const lokasi = str(b.lokasi_penyimpanan);

  if (!kode) errors.push('Kode barang wajib diisi.');
  else if (kode.length > 30) errors.push('Kode barang maksimal 30 karakter.');

  if (!nama) errors.push('Nama barang wajib diisi.');
  else if (nama.length > 150) errors.push('Nama barang maksimal 150 karakter.');

  if (!kategori) errors.push('Kategori wajib diisi.');
  else if (kategori.length > 100) errors.push('Kategori maksimal 100 karakter.');

  if (lokasi.length > 150) errors.push('Lokasi penyimpanan maksimal 150 karakter.');

  if (b.jumlah_stok === undefined || b.jumlah_stok === null || b.jumlah_stok === '') {
    errors.push('Jumlah stok wajib diisi.');
  }
  const stok = Number(b.jumlah_stok);
  if (b.jumlah_stok !== undefined && b.jumlah_stok !== '' && (!Number.isInteger(stok) || stok < 0)) {
    errors.push('Jumlah stok harus bilangan bulat >= 0.');
  }

  const harga = b.harga === undefined || b.harga === '' || b.harga === null ? 0 : Number(b.harga);
  if (!Number.isFinite(harga) || harga < 0) errors.push('Harga harus angka >= 0.');

  if (errors.length) return res.status(400).json({ error: 'Validasi gagal.', details: errors });

  req.barang = { kode_barang: kode, nama_barang: nama, kategori, jumlah_stok: stok, harga, lokasi_penyimpanan: lokasi || null };
  next();
}

// Memastikan :id adalah bilangan bulat positif.
function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID tidak valid.' });
  }
  req.id = id;
  next();
}

module.exports = { validateBarang, validateId };
