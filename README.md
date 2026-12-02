# Nama Aplikasi (WhatsApp)

Proyek akhir mata kuliah Pemrograman Berbasis Platform (PBP).
Aplikasi chat berbasis web, nanti di-convert ke mobile dan desktop.

## Struktur Folder

| Folder / File | Fungsi |
| ------------- | ------ |
| `index.html` | Landing, daftar, masuk |
| `assets/js/` | JavaScript bersama, dikelompokkan: `inti/` (auth, sesi), `tema/`, `pesan/` (aksi, balas, format, emoji), `panggilan/`, `halaman-awal/`, `notifikasi/`, `belum-aktif/` |
| `assets/css/` | Gaya bersama: `inti/`, `tema/`, `pesan/`, `belum-aktif/` |
| `assets/img/`, `assets/vendor/` | Gambar bawaan; pustaka pihak ketiga (LiveKit, QR) |
| `pages/auth`, `profile`, `account`, `arsip-berbintang` | Halaman masuk/OTP, profil, akun, arsip dan pesan berbintang |
| `pages/dashboard/` | Aplikasi utama. `js/` dan `css/` dibagi per fitur: `chat/`, `teman/`, `grup/`, `panggilan/`, `setelan/` |
| `gen/` | Pembuat CSS tema (`python gen/build_baru.py` menulis `assets/css/tema/tema-baru.css`) |
| `dev/` | API tiruan untuk uji lokal tanpa server asli (lihat `dev/README.md`) |
| `docs/` | `PETA_KODE.md`, `arsitektur.drawio` (peta visual), dan panduan tim |
| `ENDPOINT.md` | Daftar endpoint server |
| `Dockerfile`, `nginx.conf` | Build dan penyajian. Ubah daftar jalur di Dockerfile bila file dipindah |

> Struktur ini bisa berubah menyesuaikan stack yang dipakai. Kalau ada perubahan, leader yang update tabel ini.

## Cara Menjalankan

1. Clone repo: `git clone <link-repo>`
2. Masuk ke folder: `cd nama-repo`
3. Setup: `...`
4. Jalankan: `...`

## Aturan Kontribusi

- Baca `PANDUAN_ANGGOTA.md` sebelum mulai kerja
- Kerja di branch sendiri (`nama-fitur`), jangan di `main`
- Semua perubahan lewat Pull Request, merge hanya oleh leader
- Ada ide atau mau ubah struktur → tanya leader dulu

## Demo prototipe

[[Demo Ngobrol] https://youtu.be/2HXMDIzdVOc?si=JHfcA0j_2R3co4Zo](https://youtu.be/2HXMDIzdVOc?si=JHfcA0j_2R3co4Zo)
Klik link untuk menonton.

## Lisensi ikon
Sebagian ikon (sematkan, dokumen, foto, lokasi, polling, perisai, mahkota, kuas) memakai Font Awesome Free (CC BY 4.0, https://fontawesome.com/license/free), disematkan sebagai simbol SVG di `pages/dashboard/dashboard.html` dan `pages/account/account.html`.
