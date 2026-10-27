#!/bin/bash
# Dijalankan otomatis oleh image mysql SAAT INISIALISASI PERTAMA (data kosong).
# File ini sengaja TIDAK executable agar di-"source" oleh entrypoint,
# sehingga fungsi docker_process_sql tersedia.
# Catatan: password dengan tanda kutip tunggal (') akan merusak SQL; hindari karakter itu.
APP_USER="${DB_USER:-inventaris_app}"
APP_PASSWORD="$(cat "$DB_PASSWORD_FILE")"

docker_process_sql <<EOSQL
CREATE USER IF NOT EXISTS '${APP_USER}'@'%' IDENTIFIED BY '${APP_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, DELETE ON inventaris_db.barang TO '${APP_USER}'@'%';
FLUSH PRIVILEGES;
EOSQL
