# Inventaris Barang (Express + MySQL + Docker Swarm)

Lihat panduan deployment pada percakapan. Tes lokal:

    printf '%s' 'password_lokal_anda' > .local-db-password
    docker compose -f compose.local.yaml up --build
    # buka http://localhost:3000
