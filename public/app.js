const $ = (id) => document.getElementById(id);
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

async function loadSiteContent() {
  try {
    const response = await fetch('./data/content.json', { cache: 'no-store' });
    if (!response.ok) return;

    const content = await response.json();
    if (!content || typeof content !== 'object') return;

    ['heroTitle', 'heroSubtitle'].forEach((field) => {
      if (typeof content[field] !== 'string') return;
      document.querySelectorAll(`[data-field="${field}"]`).forEach((element) => {
        element.textContent = content[field];
      });
    });

    if (typeof content.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(content.accentColor)) {
      document.documentElement.style.setProperty('--accent', content.accentColor);
    }
  } catch (_) {
    // Konten fallback bawaan HTML/CSS tetap digunakan jika fetch gagal.
  }
}

// ---------- Utilitas ----------
function showToast(pesan, tipe = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${tipe}`;
  el.textContent = pesan;
  $('toast').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// Wrapper fetch: melempar Error dengan pesan dari backend jika respons tidak OK
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Terjadi kesalahan.');
    err.details = data.details || [];
    throw err;
  }
  return data;
}

// ---------- Dashboard & kategori ----------
async function loadRingkasan() {
  try {
    const r = await api('/api/barang/ringkasan');
    $('stat-barang').textContent = r.total_barang.toLocaleString('id-ID');
    $('stat-stok').textContent = r.total_stok.toLocaleString('id-ID');
    $('stat-kategori').textContent = r.jumlah_kategori.toLocaleString('id-ID');

    const sel = $('filter-kategori');
    const terpilih = sel.value;
    sel.replaceChildren(new Option('Semua kategori', ''));
    r.kategori.forEach((k) => sel.appendChild(new Option(k, k)));
    sel.value = r.kategori.includes(terpilih) ? terpilih : '';
  } catch (e) {
    showToast(e.message, 'error');
  }
}

async function loadHost() {
  try {
    const h = await api('/api/health');
    $('host').textContent = `${h.hostname} (v${h.version})`;
  } catch (e) {
    $('host').textContent = 'tidak diketahui';
  }
}

// ---------- Tabel ----------
function td(text, cls) {
  const c = document.createElement('td');
  c.textContent = text;
  if (cls) c.className = cls;
  return c;
}

function renderTabel(data) {
  const tbody = $('tabel-barang');
  tbody.replaceChildren();
  $('kosong').hidden = data.length > 0;

  data.forEach((b) => {
    const tr = document.createElement('tr');
    tr.append(
      td(b.kode_barang),
      td(b.nama_barang),
      td(b.kategori),
      td(b.jumlah_stok, b.jumlah_stok <= 5 ? 'num stok-rendah' : 'num'),
      td(rupiah.format(b.harga), 'num'),
      td(b.lokasi_penyimpanan || '-')
    );

    const aksi = document.createElement('td');
    aksi.className = 'aksi';
    const edit = document.createElement('button');
    edit.type = 'button'; edit.className = 'btn small'; edit.textContent = 'Edit';
    edit.addEventListener('click', () => bukaModal(b));
    const hapus = document.createElement('button');
    hapus.type = 'button'; hapus.className = 'btn small danger'; hapus.textContent = 'Hapus';
    hapus.addEventListener('click', () => hapusBarang(b));
    aksi.append(edit, hapus);
    tr.appendChild(aksi);
    tbody.appendChild(tr);
  });
}

async function loadBarang() {
  const params = new URLSearchParams({ q: $('cari').value.trim(), kategori: $('filter-kategori').value });
  try {
    renderTabel(await api(`/api/barang?${params}`));
  } catch (e) {
    showToast(`Gagal memuat data: ${e.message}`, 'error');
  }
}

// ---------- Form tambah / edit ----------
function bukaModal(b = null) {
  $('form-error').hidden = true;
  $('modal-judul').textContent = b ? 'Edit barang' : 'Tambah barang';
  $('f-id').value = b ? b.id : '';
  $('f-kode').value = b ? b.kode_barang : '';
  $('f-nama').value = b ? b.nama_barang : '';
  $('f-kategori').value = b ? b.kategori : '';
  $('f-stok').value = b ? b.jumlah_stok : '';
  $('f-harga').value = b ? b.harga : 0;
  $('f-lokasi').value = b ? (b.lokasi_penyimpanan || '') : '';
  $('modal').showModal();
  $('f-kode').focus();
}

function validateForm(v) {
  const err = [];
  if (!v.kode_barang) err.push('Kode barang wajib diisi.');
  if (!v.nama_barang) err.push('Nama barang wajib diisi.');
  if (!v.kategori) err.push('Kategori wajib diisi.');
  if (v.jumlah_stok === '') err.push('Jumlah stok wajib diisi.');
  else if (!Number.isInteger(Number(v.jumlah_stok)) || Number(v.jumlah_stok) < 0) err.push('Jumlah stok harus bilangan bulat >= 0.');
  if (v.harga !== '' && (!Number.isFinite(Number(v.harga)) || Number(v.harga) < 0)) err.push('Harga harus angka >= 0.');
  return err;
}

async function simpanBarang(e) {
  e.preventDefault();
  const id = $('f-id').value;
  const values = {
    kode_barang: $('f-kode').value.trim(),
    nama_barang: $('f-nama').value.trim(),
    kategori: $('f-kategori').value.trim(),
    jumlah_stok: $('f-stok').value,
    harga: $('f-harga').value,
    lokasi_penyimpanan: $('f-lokasi').value.trim(),
  };

  const errs = validateForm(values);
  const box = $('form-error');
  if (errs.length) { box.textContent = errs.join(' '); box.hidden = false; return; }

  try {
    await api(id ? `/api/barang/${id}` : '/api/barang', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    });
    $('modal').close();
    showToast(id ? 'Barang berhasil diperbarui.' : 'Barang berhasil ditambahkan.');
    await Promise.all([loadBarang(), loadRingkasan()]);
  } catch (e2) {
    box.textContent = [e2.message, ...e2.details].join(' ');
    box.hidden = false;
    showToast(id ? 'Gagal memperbarui barang.' : 'Gagal menambahkan barang.', 'error');
  }
}

// ---------- Hapus ----------
async function hapusBarang(b) {
  if (!confirm(`Hapus "${b.nama_barang}" (${b.kode_barang})? Tindakan ini tidak bisa dibatalkan.`)) return;
  try {
    await api(`/api/barang/${b.id}`, { method: 'DELETE' });
    showToast('Barang berhasil dihapus.');
    await Promise.all([loadBarang(), loadRingkasan()]);
  } catch (e) {
    showToast(`Gagal menghapus: ${e.message}`, 'error');
  }
}

// ---------- Inisialisasi ----------
let timer;
$('cari').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(loadBarang, 300); });
$('filter-kategori').addEventListener('change', loadBarang);
$('btn-tambah').addEventListener('click', () => bukaModal());
$('btn-batal').addEventListener('click', () => $('modal').close());
$('form-barang').addEventListener('submit', simpanBarang);

loadSiteContent();
loadHost();
loadRingkasan();
loadBarang();
