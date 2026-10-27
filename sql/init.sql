CREATE DATABASE IF NOT EXISTS inventaris_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventaris_db;

CREATE TABLE IF NOT EXISTS barang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_barang VARCHAR(30) NOT NULL UNIQUE,
  nama_barang VARCHAR(150) NOT NULL,
  kategori VARCHAR(100) NOT NULL,
  jumlah_stok INT NOT NULL DEFAULT 0,
  harga DECIMAL(15,2) NOT NULL DEFAULT 0,
  lokasi_penyimpanan VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_stok CHECK (jumlah_stok >= 0),
  CONSTRAINT chk_harga CHECK (harga >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO barang (kode_barang, nama_barang, kategori, jumlah_stok, harga, lokasi_penyimpanan) VALUES
('BRG-001', 'Kertas A4 80gsm (rim)', 'ATK', 120, 52000, 'Rak A1'),
('BRG-002', 'Pulpen Hitam 0.5mm', 'ATK', 300, 3500, 'Rak A2'),
('BRG-003', 'Mouse Wireless', 'Elektronik', 25, 95000, 'Rak B1'),
('BRG-004', 'Kabel HDMI 2m', 'Elektronik', 40, 65000, 'Rak B2'),
('BRG-005', 'Kursi Kantor', 'Furnitur', 8, 750000, 'Gudang Belakang');
