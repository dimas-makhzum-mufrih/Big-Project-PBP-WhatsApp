# Zona kerja

Satu zona = satu folder. Kerjakan zona sendiri supaya tidak bentrok di Git. Mau ubah zona orang lain, kabari dulu.

| Zona | Folder | Isi |
|---|---|---|
| Navigasi | `pages/dashboard/js/navigasi/`, `css/navigasi/` | Rel samping, bilah bawah HP, Back peramban, geser, halaman di Pengaturan |
| Chat pribadi | `pages/dashboard/js/chat/`, `css/chat/` | Daftar chat, pesan, lampiran |
| Grup | `pages/dashboard/js/grup/`, `css/grup/` | Server, channel, anggota |
| Teman dan profil | `pages/dashboard/js/teman/`, `pages/profile/` | Teman, QR, info kontak |
| Pengaturan | `pages/dashboard/js/setelan/` | Isi halaman Pengaturan, premium |
| Panggilan | `pages/dashboard/js/panggilan/`, `assets/js/panggilan/` | Telepon dan video |
| Tema | `assets/js/tema/`, `assets/css/tema/` | Semua tema, termasuk `pastel-party.css` |
| Pesan (bersama) | `assets/js/pesan/`, `assets/css/pesan/` | Balas, emoji, papan gambar |
| Alat dev | `dev/`, `docs/` | API tiruan, tes, dokumen |

Titik rawan bentrok: `pages/dashboard/dashboard.html` (satu file untuk semua zona, 1700 baris). Tambah blok HTML di akhir bagian zona sendiri dan commit kecil-kecil. Saran berikutnya: pecah jadi potongan HTML per zona.
Penanggung jawab: isi `.github/CODEOWNERS`.
