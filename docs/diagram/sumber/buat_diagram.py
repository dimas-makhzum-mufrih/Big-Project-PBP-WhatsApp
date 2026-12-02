"""Membuat ulang semua diagram di docs/diagram/ dari satu sumber.

    python3 docs/diagram/sumber/buat_diagram.py

Hasil: arsitektur.drawio, peta-sambungan-backend.drawio, dan pratinjau .png di folder docs/diagram/.
Ubah isi daftar di bawah, jalankan ulang, lalu commit hasilnya. Jangan edit file .drawio dengan tangan
kalau tidak perlu, karena akan tertimpa saat dibuat ulang.
"""
import os
from pustaka_diagram import Halaman, tulis_drawio, tulis_png

KELUAR = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))

# ============================================================== 1. GAMBARAN BESAR
a = Halaman('Gambaran besar', 1560, 1090)
a.teks('jd', 40, 20, 1480, 30, ['**Ngumpul: gambaran besar'], 22, '#3d3350')
a.teks('ket', 40, 54, 1480, 40, ['Baca dari kiri ke kanan: yang dipakai orang (browser), yang diatur server (API), lalu layanan pendukung.',
                                  'Biru = frontend, ungu = API server, kuning = layanan luar. Kotak abu = hanya di browser, tidak memanggil server.'], 13, '#5d5470')
a.kotak_baru('kF', 40, 110, 460, 900, ['**BROWSER (frontend, HTML/CSS/JS biasa)'], 'kawasan', kawasan=True)
a.kotak_baru('kA', 640, 110, 360, 900, ['**API SERVER (Hono, api.afadhili.my.id)'], 'kawasan', kawasan=True)
a.kotak_baru('kL', 1140, 110, 380, 900, ['**LAYANAN PENDUKUNG'], 'kawasan', kawasan=True)
BARIS = lambda i: 150 + i * 72
fe = [  # urutan = baris; panah ke API pada baris yang sama supaya lurus
    ('f_masuk', 'Halaman masuk', 'pages/auth: login, otp'),
    ('f_set', 'Pengaturan', 'js/setelan: setelan-api, premium'),
    ('f_teman', 'Teman dan profil', 'js/teman, pages/profile'),
    ('f_chat', 'Chat pribadi', 'js/chat: dm-data, dm-ui, chat-*'),
    ('f_grup', 'Grup dan channel', 'js/grup: grup-*.js'),
    ('f_media', 'Lampiran dan media', 'chat-gambar, grup-media'),
    ('f_call', 'Panggilan', 'js/panggilan, grup-panggilan'),
    ('f_notif', 'Notifikasi', 'assets/js/notifikasi'),
    ('f_nav', 'Navigasi dasbor', 'js/navigasi: rel, riwayat, geser (lokal)'),
    ('f_tema', 'Tema dan tampilan', 'assets/js/tema, css/tema (lokal)'),
    ('f_papan', 'Papan gambar', 'assets/js/pesan/papan-gambar.js (lokal)'),
    ('f_dev', 'Alat uji lokal', 'dev/api-tiruan.mjs, dev-api.js'),
]
for i, (id, judul, ket) in enumerate(fe):
    a.kotak_baru(id, 60, BARIS(i), 420, 56, ['**' + judul, ket], 'ungu' if id == 'f_dev' else ('abu' if id in ('f_nav', 'f_tema', 'f_papan') else 'biru'))
api = [
    ('a_auth', 'Auth', '/api/auth/*, /api/me', 0),
    ('a_akun', 'Akun dan privasi', '/api/profile, privacy, blocks, preferences', 1),
    ('a_teman', 'Pertemanan', '/api/friends (+ qr)', 2),
    ('a_dm', 'Pesan pribadi', '/api/direct-messages, polls, scheduled', 3),
    ('a_srv', 'Server dan channel', '/api/servers (+ channels, members)', 4),
    ('a_att', 'Lampiran', '/api/attachments', 5),
    ('a_call', 'Panggilan', '/api/direct-calls, voice-token', 6),
    ('a_ws', 'WebSocket dan notifikasi', '/ws/user, /ws/dm, /ws/channel, /api/notifications', 7),
]
for id, judul, ket, r in api:
    a.kotak_baru(id, 660, BARIS(r), 320, 56, ['**' + judul, ket], 'ungu')
ly = [
    ('l_sm', 'SMTP / email', 'kirim kode OTP', 0),
    ('l_go', 'Google OAuth', 'masuk dengan Google', 1),
    ('l_pg', 'PostgreSQL', 'Drizzle ORM, semua data', 3),
    ('l_s3', 'Penyimpanan S3', 'bucket pbp-attachments', 5),
    ('l_lk', 'LiveKit', 'media suara dan video', 6),
    ('l_rd', 'Redis', 'pub/sub antar server', 7),
    ('l_cf', 'Cloudflare Tunnel', 'jalan masuk publik ke server', 9),
]
for id, judul, ket, r in ly:
    a.kotak_baru(id, 1160, BARIS(r), 340, 56, ['**' + judul, ket], 'kuning')
for dari, ke in [('f_masuk', 'a_auth'), ('f_set', 'a_akun'), ('f_teman', 'a_teman'), ('f_chat', 'a_dm'), ('f_grup', 'a_srv'),
                 ('f_media', 'a_att'), ('f_call', 'a_call'), ('f_notif', 'a_ws')]:
    a.panah_baru(dari, ke, '', 'ungu')
for dari, ke in [('a_auth', 'l_sm'), ('a_auth', 'l_go'), ('a_dm', 'l_pg'), ('a_att', 'l_s3'), ('a_call', 'l_lk'), ('a_ws', 'l_rd')]:
    a.panah_baru(dari, ke, '', 'abu')
a.teks('cat', 40, 1030, 1480, 30, ['Tema, navigasi, papan gambar, dan alat uji tidak memanggil server sendiri. Tema premium dan papan gambar masih lokal; rencana sambungannya ada di peta-sambungan-backend.drawio.'], 12, '#5d5470')
tulis_drawio(os.path.join(KELUAR, 'arsitektur.drawio'), [a])
tulis_png(os.path.join(KELUAR, 'arsitektur'), [a])

# ============================================================== 2. PETA SAMBUNGAN UNTUK TIM BACKEND
H = Halaman('1. Peta sambungan', 1700, 2260)
H.teks('jd', 40, 20, 1600, 30, ['**Peta sambungan frontend ke backend'], 24, '#3d3350')
H.teks('ket', 40, 56, 1620, 60, [
    'Satu baris = satu kawasan fitur. Kiri: file frontend. Tengah: endpoint yang dipakai. Kanan: yang perlu dikerjakan. Warna garis = status.',
    'Status dihitung dari kode di repo ini (pencarian pemanggilan api(...)), belum dari uji dengan server asli. Uji dulu sebelum dianggap beres.'], 13, '#5d5470')
# legenda
H.kotak_baru('lg1', 40, 120, 260, 40, ['**Hijau: sudah dipanggil di kode', 'perlu diuji dengan server asli'], 'hijau')
H.kotak_baru('lg2', 320, 120, 260, 40, ['**Kuning: endpoint ada, UI belum', 'memanggilnya (kerja penyambung)'], 'kuning')
H.kotak_baru('lg3', 600, 120, 260, 40, ['**Merah: UI ada, endpoint', 'belum ada (kerja backend)'], 'merah')
H.kotak_baru('lg4', 880, 120, 260, 40, ['**Ungu putus-putus: masih lokal,', 'perlu endpoint baru (kerja backend)'], 'ungu')
H.teks('hk', 40, 180, 420, 24, ['**KAWASAN FRONTEND'], 13, '#3d3350')
H.teks('hk2', 640, 180, 520, 24, ['**ENDPOINT / SUMBER DATA'], 13, '#3d3350')
H.teks('hk3', 1240, 180, 420, 24, ['**YANG PERLU DIKERJAKAN'], 13, '#3d3350')
baris = [
    ('Masuk dan akun', ['pages/auth/login.js, otp.js', 'assets/js/inti/auth.js'],
     ['/api/auth/sign-in, sign-up, email-otp/*', '/api/auth/get-session, /api/me', 'Google OAuth'], 'hijau',
     ['Cek SMTP aktif (OTP terkirim).', 'Cek CORS memuat http://localhost:5173.']),
    ('Profil dan privasi', ['pages/profile/edit-profile.js', 'js/setelan/setelan-api.js (Privasi)'],
     ['/api/profile, /api/profile/media', '/api/privacy, /api/blocks'], 'hijau',
     ['Uji simpan profil dan foto.', 'username-availability: lihat baris berikutnya.']),
    ('Cek username saat mengetik', ['pages/profile/edit-profile.js'],
     ['GET /api/profile/username-availability'], 'kuning',
     ['Endpoint ada. Penyambung: panggil saat', 'kolom username diubah (jeda 400 ms).']),
    ('Keamanan akun', ['pages/account/account.js'],
     ['/api/auth/list-sessions, revoke-*', '/api/auth/change-password, list-accounts'], 'hijau',
     ['Uji keluar dari semua perangkat.']),
    ('Hapus akun, 2FA, tautkan Google', ['pages/account/account.js (tulisan "belum tersedia")'],
     ['Belum ada endpoint hapus akun / 2FA', 'auth/link-social, update-user belum dipanggil'], 'merah',
     ['Backend: putuskan perlu atau tidak.', 'Kalau ya, kabari frontend untuk tombolnya.']),
    ('Teman dan QR', ['js/teman/teman.js, teman-data.js'],
     ['/api/friends, /api/friends/requests/*', '/api/friends/qr, /qr/claim, /api/users/search'], 'hijau',
     ['Uji terima, tolak, batal, hapus teman.']),
    ('Chat pribadi', ['js/chat/dm-data.js, dm-ui.js', 'js/chat/chat-*.js'],
     ['/api/direct-messages/* (kirim, edit, hapus,', 'reaksi, sematan, centang), /ws/dm, /ws/user'], 'hijau',
     ['Uji reconnect WebSocket dan clientMessageId.']),
    ('Polling, jadwal, terjemah, cari pesan', ['js/chat/dm-ui.js (tombol + dan menu pesan)'],
     ['/api/polls, /api/scheduled-messages', '/api/translations, /api/messages/search'], 'hijau',
     ['Uji tiap alur. Cari pesan hanya untuk chat aktif.']),
    ('Grup dan channel', ['js/grup/grup-data.js, grup-dasar.js, grup.js'],
     ['/api/servers (+ channels, members, invites)', '/api/channels/:id/read-state, /ws/channel'], 'hijau',
     ['Uji undangan dan peran owner/admin/member.']),
    ('Foto grup', ['js/grup/grup.js (kolom icon berupa teks)'],
     ['Belum ada endpoint unggah foto grup'], 'merah',
     ['Backend: PATCH /api/servers/:id terima icon', 'dari attachment, atau endpoint unggah khusus.']),
    ('Panggilan pribadi dan grup', ['js/panggilan/dm-call.js', 'js/grup/grup-panggilan.js, assets/js/panggilan'],
     ['/api/direct-calls, /direct-calls/:id/token', '/api/servers/:id/channels/:id/voice-token', 'voice-invites'], 'hijau',
     ['Pastikan LiveKit aktif.', 'Tanya: id peserta LiveKit = id pengguna?', 'Tanya: cara penerima diberi tahu undangan.']),
    ('Lampiran dan media', ['js/chat/chat-gambar.js', 'js/grup/grup-media.js'],
     ['/api/attachments/uploads, /complete', '/download-url, /preview (S3)'], 'hijau',
     ['Uji unggah besar dan kedaluwarsa tautan.']),
    ('Notifikasi dan status online', ['assets/js/notifikasi/notifikasi.js', 'js/setelan/setelan-api.js'],
     ['/api/notifications, /unread-count, /read-all', '/api/presence/*'], 'hijau',
     ['Uji tandai dibaca dan status terakhir dilihat.']),
    ('Pengaturan: Chat, tampilan, toggle notifikasi', ['js/setelan/setelan-api.js'],
     ['/api/preferences (theme, textSize, notify*,', 'chatListSort, chatListFilter, settings)'], 'hijau',
     ['theme baru memuat terang/gelap/sistem.', 'Tema lain: lihat halaman "2. Tema premium".']),
    ('Cadangan dan penyimpanan', ['js/setelan/setelan-api.js'],
     ['/api/backup, /api/backup/restore', 'daftar berkas: /api/attachments'], 'hijau',
     ['Uji restore berkas besar (dipecah per bagian).']),
    ('Lapor pengguna', ['js/teman/info-kontak.js'],
     ['/api/users/:id/reports'], 'hijau', ['Uji empat alasan laporan.']),
    ('TEMA PREMIUM', ['assets/js/tema/theme.js', 'js/setelan/premium.js, setelan.js'],
     ['Hanya localStorage: ngumpul_premium_<akun>', 'Server belum mengenal premium'], 'ungu',
     ['BARU: GET/POST /api/premium, theme jadi string.', 'Detail di halaman "2. Tema premium".']),
    ('PAPAN GAMBAR', ['assets/js/pesan/papan-gambar.js', 'tombol + > Papan gambar'],
     ['Hanya localStorage + IndexedDB +', 'BroadcastChannel (satu browser)'], 'ungu',
     ['Frontend sudah siap. Kontrak: docs/PAPAN_GAMBAR_API.md', 'Contoh jalan: dev/api-tiruan.mjs (/api/boards, /ws/board).']),
    ('Masih lokal, tanpa endpoint', ['Nama panggilan kontak, bisukan chat, arsip semua,', 'Berbintang, riwayat aktivitas grup, centang baca grup'],
     ['Tersimpan di browser (localStorage)'], 'merah',
     ['Backend: pilih mana yang mau disimpan di server.', 'Urutan saran ada di halaman "4. Daftar kerja".']),
]
y = 214
WARNA_STAT = {'hijau': 'hijau', 'kuning': 'kuning', 'merah': 'merah', 'ungu': 'ungu'}
for i, (judul, fe_file, ep, st, tugas) in enumerate(baris):
    tinggi = max(78, 24 * max(len(fe_file) + 1, len(ep), len(tugas) + 0) + 22)
    kid, eid, tid = f'k{i}', f'e{i}', f't{i}'
    H.kotak_baru(kid, 40, y, 440, tinggi, ['**' + judul] + fe_file, 'kawasan' if False else 'biru', rata='kiri')
    H.kotak_baru(eid, 640, y, 520, tinggi, ep, WARNA_STAT[st], rata='kiri')
    H.kotak_baru(tid, 1240, y, 420, tinggi, tugas, 'putih', rata='kiri')
    H.panah_baru(kid, eid, {'hijau': 'tersambung', 'kuning': 'belum disambung', 'merah': 'endpoint belum ada', 'ungu': 'perlu endpoint baru'}[st], st, putus=(st == 'ungu'))
    H.panah_baru(eid, tid, '', 'abu')
    y += tinggi + 22
H.tinggi = y + 20

# ============================================================== 3. TEMA PREMIUM
P = Halaman('2. Tema premium', 1700, 1180)
P.teks('jd', 40, 20, 1600, 30, ['**Tema premium: cara kerja sekarang dan yang perlu dibuat'], 24, '#3d3350')
P.teks('ket', 40, 56, 1620, 50, ['Sekarang status premium hanya tanda di browser. Tema disimpan di browser juga. Server hanya tahu terang, gelap, atau sistem.',
                                   'Target: server jadi sumber kebenaran status premium dan pilihan tema, tanpa mengubah cara theme.js membaca status.'], 13, '#5d5470')
P.kotak_baru('z1', 40, 130, 470, 520, ['**SEKARANG (di browser)'], 'kawasan', kawasan=True)
P.kotak_baru('n1', 60, 180, 430, 90, ['**Pengaturan > Premium (premium.js)', 'Tombol "Aktifkan Premium" hanya menulis tanda:', 'localStorage ngumpul_premium_<idAkun> = "1"'], 'biru', rata='kiri')
P.kotak_baru('n2', 60, 300, 430, 90, ['**theme.js: isPremium() dan getTheme()', 'Membaca tanda di atas. Tema berlabel premium', 'dikunci kalau tanda tidak ada.'], 'biru', rata='kiri')
P.kotak_baru('n3', 60, 420, 430, 100, ['**Pilihan tema tersimpan', 'ngumpul_tema_<idAkun> = id tema (mis. "pastelparty")', 'ngumpul_hiasan, ngumpul_sky_mode, ngumpul_golden_mode,', 'ngumpul_aurora_gerak, ngumpul_pref_*'], 'biru', rata='kiri')
P.kotak_baru('n4', 60, 550, 430, 80, ['**/api/preferences (sudah ada)', 'theme hanya: light | dark | system', 'Id tema lain ditolak atau tidak dikirim.'], 'merah', rata='kiri')
P.kotak_baru('z2', 600, 130, 520, 700, ['**YANG PERLU DIBUAT DI BACKEND'], 'kawasan', kawasan=True)
P.kotak_baru('b1', 620, 180, 480, 120, ['**1. Status premium', 'GET  /api/premium  ->  { premium: { active, plan, expiresAt } }', 'POST /api/premium/activate  (kode atau pembayaran)', 'POST /api/premium/cancel'], 'ungu', rata='kiri')
P.kotak_baru('b2', 620, 330, 480, 140, ['**2. Pilihan tema ikut akun', 'PUT /api/preferences  { theme: "<id tema>" }  (string, bukan enum)', 'settings.tema = { hiasan, skyMode, goldenMode,', 'auroraGerak, ... }  (JSON, disimpan apa adanya)'], 'ungu', rata='kiri')
P.kotak_baru('b3', 620, 500, 480, 120, ['**3. Penjagaan di server', 'Tema premium + akun bukan premium = 403 premium_required', 'Batas sematan: gratis 3, premium 5 (pin endpoint', 'balas 409 pin_limit kalau lewat)'], 'ungu', rata='kiri')
P.kotak_baru('b4', 620, 650, 480, 150, ['**4. Tabel baru', 'premium_subscriptions: userId, plan, status,', 'startedAt, expiresAt, source (kode / bayar)', 'preferences.theme: ubah dari enum ke varchar(32)', 'Daftar id tema yang sah dipegang server (lihat bawah)'], 'ungu', rata='kiri')
P.kotak_baru('z3', 1210, 130, 450, 520, ['**YANG DIUBAH DI FRONTEND (kecil)'], 'kawasan', kawasan=True)
P.kotak_baru('f1', 1230, 180, 410, 110, ['**Saat login / buka dasbor', 'Panggil GET /api/premium, lalu tulis hasilnya ke', 'ngumpul_premium_<id>. theme.js tidak perlu diubah.'], 'hijau', rata='kiri')
P.kotak_baru('f2', 1230, 320, 410, 100, ['**premium.js (tombol aktifkan)', 'Ganti penulisan lokal dengan POST /api/premium/activate,', 'lalu segarkan seperti sekarang.'], 'hijau', rata='kiri')
P.kotak_baru('f3', 1230, 450, 410, 110, ['**setelan-api.js (sinkron tema)', 'Kirim semua id tema, bukan hanya light/dark.', 'Terima balik dari server saat login di perangkat lain.'], 'hijau', rata='kiri')
P.kotak_baru('f4', 1230, 590, 410, 60, ['**Dev: API tiruan', 'Tambah /api/premium di dev/api-tiruan.mjs.'], 'kuning', rata='kiri')
P.panah_baru('n1', 'b1', 'diganti', 'ungu', True)
P.panah_baru('n3', 'b2', 'dipindah ke server', 'ungu', True)
P.panah_baru('n4', 'b2', 'diperluas', 'merah')
P.panah_baru('b1', 'f1', 'dibaca saat login', 'hijau')
P.panah_baru('b1', 'f2', 'diaktifkan dari sini', 'hijau')
P.panah_baru('b2', 'f3', 'sinkron antar perangkat', 'hijau')
P.kotak_baru('z4', 40, 860, 1620, 260, ['**ID TEMA PREMIUM (daftar yang sah, dari assets/js/tema/theme.js, objek TEMA)'], 'kawasan', kawasan=True)
P.teks('idt', 60, 905, 1580, 200, [
    'Gratis (pack "dasar"): light, dark   |   Single (premium): pastelparty, moonriver, reignaissance, sakurabloom, mapleamber, goldenhour, liquidglass',
    'Celeste: skyscape, cumulus   |   Mint: coolmint, chocomint, windmint, coldmint   |   Citrus: lemonzest, coollemon, lime, coldlime, lemonlime',
    'Dessert: matchalatte, taromilk, strawberrymilk, cremebrulee, brownsugar, redvelvet   |   Noir/Gold: noir, ivory   |   Musim: springmeadow, summersolstice, autumnmist, winterfrost',
    'Aurora: aurora, glacier, polardusk   |   Retro: gameboy, terminal, synthwave   |   Cosmos: nebula, supernova, stardust, proximaterra, keplerazure, boomerang, eventhorizon',
    'Bunga: lavender, sunflower, lotus, wisteriadusk   |   Elemen: rainy, ocean, campfire   |   Single: moonriver, reignaissance, sakurabloom, mapleamber, goldenhour, liquidglass',
    'Saran: simpan daftar ini sebagai tabel/konstanta di server, dan ambil bendera premium dari sana. Frontend membaca bendera yang sama dari objek TEMA.'], 12, '#3d3350')

# ============================================================== 4. PAPAN GAMBAR
G = Halaman('3. Papan gambar', 1700, 1080)
G.teks('jd', 40, 20, 1600, 30, ['**Papan gambar: sekarang dan rencana server'], 24, '#3d3350')
G.teks('ket', 40, 56, 1620, 50, ['Dibuka dari tombol + > Papan gambar di chat pribadi. Frontend sudah siap dan sudah diuji dengan API tiruan (termasuk lawan chat yang menggambar langsung).',
                                   'Backend tinggal membuat endpoint di bawah. Kontrak rinci dan bentuk data ada di docs/PAPAN_GAMBAR_API.md. Selama belum ada, papan tetap jalan lokal.'], 13, '#5d5470')
G.kotak_baru('z1', 40, 130, 520, 560, ['**SEKARANG (siap server, otomatis lokal bila belum ada)'], 'kawasan', kawasan=True)
G.kotak_baru('g1', 60, 180, 480, 100, ['**UI papan (papan-gambar.js, 1000+ baris)', 'Kanvas, pena, bentuk, teks, undo/redo, zoom, unduh PNG,', 'kursor orang lain, izin menggambar.'], 'biru', rata='kiri')
G.kotak_baru('g2', 60, 310, 480, 90, ['**Data papan', 'Info papan: localStorage ngumpul_papan_<id>', 'Goresan: IndexedDB ngumpul_papan_db'], 'biru', rata='kiri')
G.kotak_baru('g3', 60, 430, 480, 90, ['**Sinkron antar tab', 'BroadcastChannel (hanya tab di browser yang sama)'], 'biru', rata='kiri')
G.kotak_baru('g4', 60, 550, 480, 110, ['**Pesan di chat', 'Pesan teks "Papan gambar: <nama> (papan:<id>)"', 'tampil sebagai tombol Buka papan di chat.', 'Tanpa perubahan backend.'], 'kuning', rata='kiri')
G.kotak_baru('z2', 650, 130, 560, 700, ['**ENDPOINT BARU YANG DIUSULKAN'], 'kawasan', kawasan=True)
G.kotak_baru('h1', 670, 180, 520, 120, ['**Papan', 'POST /api/boards  { name, background, mode, participants[] }', 'GET /api/boards/:id   PATCH /api/boards/:id', 'DELETE /api/boards/:id'], 'ungu', rata='kiri')
G.kotak_baru('h2', 670, 330, 520, 120, ['**Goresan', 'GET  /api/boards/:id/strokes?after=<urutan>', 'POST /api/boards/:id/strokes  { id, tool, color, size, points[] }', 'DELETE /api/boards/:id/strokes/:strokeId   POST /api/boards/:id/clear'], 'ungu', rata='kiri')
G.kotak_baru('h3', 670, 480, 520, 120, ['**Waktu nyata (WebSocket)', 'WS /ws/board?boardId=<id>', 'Server cukup meneruskan pesan JSON ke klien lain:', 'op (disimpan), live, kursor, hadir, pergi, meta'], 'ungu', rata='kiri')
G.kotak_baru('h4', 670, 630, 520, 180, ['**Izin (mode)', 'berdua: kedua peserta boleh menggambar', 'saya: hanya pembuat, lawan melihat', 'semua: semua anggota (grup)', 'pilihan: hanya userId di akses.ids', 'Server menolak goresan dari yang tidak berizin (403)'], 'ungu', rata='kiri')
G.kotak_baru('z3', 1300, 130, 360, 700, ['**FRONTEND SETELAH ADA SERVER'], 'kawasan', kawasan=True)
G.kotak_baru('i1', 1320, 180, 320, 110, ['**Ganti penyimpanan', 'bacaMeta, simpanMeta, goresan: dari', 'localStorage/IndexedDB ke fetch /api/boards.'], 'hijau', rata='kiri')
G.kotak_baru('i2', 1320, 320, 320, 110, ['**Ganti BroadcastChannel', 'dengan WebSocket /ws/board', '(satu fungsi siaran, mudah diganti).'], 'hijau', rata='kiri')
G.kotak_baru('i3', 1320, 460, 320, 130, ['**Kartu di chat', 'Pesan memuat boardId, lawan chat melihat', 'kartu "Buka papan". Kartunya sudah ada di', 'papan-gambar.js: fungsi kartu(opsi).'], 'hijau', rata='kiri')
G.kotak_baru('i4', 1320, 620, 320, 90, ['**Grup', 'Sudah dipasang di tombol + grup', '(menu lingkaran ikon > Papan gambar).'], 'kuning', rata='kiri')
G.panah_baru('g2', 'h1', 'dipindah ke server', 'ungu', True)
G.panah_baru('g2', 'h2', 'goresan ke server', 'ungu', True)
G.panah_baru('g3', 'h3', 'diganti', 'ungu', True)
G.panah_baru('h1', 'i1', '', 'hijau')
G.panah_baru('h3', 'i2', '', 'hijau')
G.panah_baru('h4', 'i3', '', 'hijau')
G.teks('cat', 40, 860, 1600, 160, [
    '**Catatan untuk backend',
    '1. Simpan goresan apa adanya sebagai baris terurut (boardId, urutan, JSON). Bentuk data lengkap ada di docs/PAPAN_GAMBAR_API.md.',
    '2. Muat bertahap lewat parameter after kalau goresan ribuan.',
    '3. Contoh implementasi kerja ada di dev/api-tiruan.mjs, kira-kira 60 baris. Bisa ditiru langsung.',
    '4. Bisa dikerjakan terakhir. Fitur lain tidak bergantung pada papan.'], 12, '#3d3350')

# ============================================================== 5. DAFTAR KERJA
D = Halaman('4. Daftar kerja', 1700, 1180)
D.teks('jd', 40, 20, 1600, 30, ['**Daftar kerja dan urutan saran'], 24, '#3d3350')
D.teks('ket', 40, 56, 1620, 40, ['Tiga jalur: tim backend (endpoint), penyambung frontend (memanggil endpoint), dan semua orang (uji). Nomor = urutan saran.'], 13, '#5d5470')
D.kotak_baru('c1', 40, 120, 520, 900, ['**BACKEND (endpoint)'], 'kawasan', kawasan=True)
D.kotak_baru('c2', 590, 120, 520, 900, ['**PENYAMBUNG FRONTEND'], 'kawasan', kawasan=True)
D.kotak_baru('c3', 1140, 120, 520, 900, ['**UJI BERSAMA'], 'kawasan', kawasan=True)
bk = [
    ('B1', 'merah', ['**B1. Pastikan dasar jalan', 'SMTP aktif (OTP), LiveKit aktif, CORS memuat', 'http://localhost:5173, trustedOrigins sama.']),
    ('B2', 'ungu', ['**B2. Premium dan tema (dibahas di halaman 2)', 'GET/POST /api/premium, theme jadi string,', 'settings.tema JSON, penjagaan 403 dan 409.']),
    ('B3', 'merah', ['**B3. Foto grup', 'Endpoint unggah atau PATCH icon dari attachment.']),
    ('B4', 'merah', ['**B4. Putuskan: hapus akun, 2FA, tautkan Google', 'Kalau ya, beri endpoint. Kalau tidak, UI disembunyikan.']),
    ('B5', 'ungu', ['**B5. Papan gambar (halaman 3)', '/api/boards, goresan, /ws/board. Paling akhir.']),
    ('B6', 'abu', ['**B6. Opsional', 'Simpan nama panggilan kontak, bisukan chat, arsip,', 'berbintang di server supaya ikut antar perangkat.']),
]
for i, (id, w, t) in enumerate(bk):
    D.kotak_baru('b' + id, 60, 170 + i * 140, 480, 120, t, w, rata='kiri')
fk = [
    ('F1', 'kuning', ['**F1. Cek username saat mengetik', 'GET /api/profile/username-availability dari edit-profile.js.']),
    ('F2', 'hijau', ['**F2. Premium dari server', 'premium.js dan awal dasbor memanggil /api/premium.', 'theme.js tetap membaca ngumpul_premium_<id>.']),
    ('F3', 'hijau', ['**F3. Sinkron tema', 'setelan-api.js kirim semua id tema ke /api/preferences.']),
    ('F4', 'kuning', ['**F4. Tautkan Google dan ubah nama', 'auth/link-social dan update-user dipakai di account.js.']),
    ('F5', 'hijau', ['**F5. Papan gambar', 'Ganti penyimpanan lokal ke /api/boards.']),
    ('F6', 'abu', ['**F6. Rapikan', 'Hapus tombol yang endpointnya tidak jadi dibuat.']),
]
for i, (id, w, t) in enumerate(fk):
    D.kotak_baru('f' + id, 610, 170 + i * 140, 480, 120, t, w, rata='kiri')
uj = [
    ('U1', 'biru', ['**U1. Jalankan alur harian dengan server asli', 'Masuk, chat, grup, panggilan. Pakai tombol API di pojok layar', '(pilih Backend lokal atau Server asli).']),
    ('U2', 'biru', ['**U2. Tes cepat otomatis', 'dev/uji-navigasi.py dan dev/sapu-fitur.py', '(butuh Playwright, lihat dev/README.md).']),
    ('U3', 'biru', ['**U3. Catat hasil', 'Perbarui tabel di docs/BACKEND_ENDPOINT.md', 'dan kolom status di halaman 1.']),
]
for i, (id, w, t) in enumerate(uj):
    D.kotak_baru('u' + id, 1160, 170 + i * 160, 480, 140, t, w, rata='kiri')
D.panah_baru('bB2', 'fF2', '', 'ungu', True)
D.panah_baru('bB5', 'fF5', '', 'ungu', True)
D.panah_baru('bB1', 'uU1', '', 'abu')
tulis_drawio(os.path.join(KELUAR, 'peta-sambungan-backend.drawio'), [H, P, G, D])
tulis_png(os.path.join(KELUAR, 'peta-sambungan-backend'), [H, P, G, D])
print('selesai')
