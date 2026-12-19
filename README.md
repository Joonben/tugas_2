# Inventaris Barang (Express + MySQL + Docker Swarm)

Lihat panduan deployment pada percakapan. Tes lokal:

    printf '%s' 'password_lokal_anda' > .local-db-password
    docker compose -f compose.local.yaml up --build
    # buka http://localhost:3000

## CMS konten

Konten dan warna aksen yang tampak di halaman utama dikelola melalui `/admin`.
Sveltia CMS memakai backend GitHub dan konfigurasi OAuth GitHub. Konfigurasikan OAuth App/provider secara terpisah; jangan menyimpan client secret atau token di repository.
