# Untuk tim backend

Peta visual: `docs/diagram/peta-sambungan-backend.drawio` (4 halaman) dan gambar `.png` di folder yang sama. Status di sana dihitung dari kode, belum diuji dengan server asli.

## Status penyambungan frontend
Sudah tersambung di frontend (otomatis memakai server bila endpoint ada, kalau tidak tetap lokal):
- Premium: `GET /api/premium`, `POST /api/premium/activate` (kirim `{code}` bila server minta kode, jawaban 403), `POST /api/premium/cancel`. Status dari server ditulis ke `ngumpul_premium_<id>`.
- Tema: id tema apa pun dikirim lewat `PUT /api/preferences { theme }`. Tema premium untuk akun biasa dijawab 403 `premium_required` (frontend diam, tema tetap di perangkat).
- Cek username saat mengetik: `GET /api/profile/username-availability`.
- Papan gambar: `/api/boards`, `/api/boards/:id/ops`, `/ws/board` (lihat `PAPAN_GAMBAR_API.md`). Papan grup mengirim `serverId`.
- Batas sematan 3/5: frontend sudah membatasi sendiri; server menolak dengan 409 `pin_limit`.
Draf implementasi backend untuk semua itu ada di berkas `ngumpul-server-perubahan.zip` (catatan di `catatan/CATATAN-PREMIUM-PAPAN.md` repo backend).

## Yang perlu dikerjakan
1. Pastikan SMTP, LiveKit, dan CORS (`http://localhost:5173`) aktif.
2. **Tema premium** (lihat bawah).
3. Foto grup: belum ada endpoint unggah.
4. Putuskan hapus akun, 2FA, tautkan Google. Endpoint `auth/link-social`, `auth/update-user`, `profile/username-availability` ada tetapi belum dipanggil UI (kerja penyambung).
5. **Papan gambar**: kontrak lengkap di `docs/PAPAN_GAMBAR_API.md`. Frontend sudah siap dan sudah diuji dengan API tiruan; otomatis memakai server kalau `/api/boards` ada, kalau tidak tetap lokal.
6. Opsional: nama panggilan kontak, bisukan chat, arsip, berbintang.

## Tema premium, cara kerja sekarang
- Status premium hanya tanda di browser: `localStorage ngumpul_premium_<idAkun> = "1"` (ditulis `premium.js`, dibaca `theme.js` fungsi `isPremium()`).
- Pilihan tema: `ngumpul_tema_<idAkun>` = id tema; opsi hiasan: `ngumpul_hiasan`, `ngumpul_sky_mode`, `ngumpul_golden_mode`, `ngumpul_aurora_gerak`, `ngumpul_pref_*`.
- Server hanya menyimpan `preferences.theme` bernilai light, dark, atau system. Id tema lain tidak tersinkron.
- Daftar id tema dan bendera premium: objek `TEMA` di `assets/js/tema/theme.js`. Gratis: light, dark. Pastel Party termasuk premium (pack Single).

## Yang diminta dari server
- `GET /api/premium` -> `{ premium: { active, plan, expiresAt } }`; `POST /api/premium/activate`; `POST /api/premium/cancel`.
- `PUT /api/preferences { theme: "<id tema>" }` (string, bukan enum) dan `settings.tema` (JSON opsi tema).
- Tolak tema premium untuk akun biasa: 403 `premium_required`. Batas sematan gratis 3, premium 5 (409 `pin_limit`).
- Tabel: `premium_subscriptions(userId, plan, status, startedAt, expiresAt, source)`.
Frontend nanti cukup menulis hasil `GET /api/premium` ke `ngumpul_premium_<id>` saat login; `theme.js` tidak perlu diubah.

## Cara menguji bareng
Jalankan situs, klik tombol **API** > Backend lokal (atau Server asli) > Cek koneksi. Ulangi alur harian: masuk, chat, grup, panggilan.
