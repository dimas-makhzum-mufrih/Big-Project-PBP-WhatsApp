# Laporan perubahan Ngumpul

Satu berkas berisi semua yang diubah, cara memakainya, dan hal yang masih perlu dikerjakan.

## 1. Tombol pindah API (uji lokal)
- Tombol **API** di pojok kiri bawah, hanya muncul di localhost. Pilihan: API tiruan, Backend lokal (:3000), Server asli, alamat lain. Ada Cek koneksi dan Masuk akun uji.
- File baru: `assets/js/inti/dev-api.js`, `assets/css/inti/dev-api.css`. `auth.js` mendukung `?api=tiruan|lokal|hapus`.
- API tiruan ditulis ulang (`dev/api-tiruan.mjs`): ada grup "Kelas PBP" dengan channel, anggota, pesan; permintaan teman; riwayat telepon; WebSocket sungguhan (error konsol hilang); teman membalas sendiri.

## 2. Kotak Arsip / Cari semua pesan / Daftar blokir
Dihapus dari daftar chat. Semuanya sekarang di menu titik tiga. Tombol QR di tab Teman pindah ke panel Tambah teman. Judul header daftar mengikuti tab (Obrolan, Grup, Telepon, Teman).

## 3. Navigasi seperti WhatsApp/Discord
- Rel samping di desktop, bilah bawah di HP. Daftar bisa disembunyikan (tombol rel atau Ctrl+B), lebar bisa diseret (klik dua kali = reset), tersimpan.
- Tombol Back peramban/HP menutup lapisan paling atas: ruang chat, Pengaturan, halaman di dalam Pengaturan.
- Geser di HP: dari tepi kiri = kembali; kiri/kanan di daftar = pindah tab.
- Pengaturan kini tumpukan halaman. Privasi, Chat, Penyimpanan, Bantuan, Jenis notifikasi, Riwayat notifikasi tampil sebagai halaman, bukan pop-up (`halamanSetelan`).
- File: `pages/dashboard/js/navigasi/navigasi.js`, `setelan-nav.js`, `css/navigasi/navigasi.css`.

## 4. Tema Pastel Party
Bergaya pop pastel (kotak-kotak, gelombang, stiker), sekarang tema premium di pack Single. Gaya di `assets/css/tema/pastel-party.css`, warna di `themes.css`. Gaya lama dibuang dari 8 berkas CSS. Teks berwarna aksen memakai `--aksen-teks` agar terbaca di tema pastel. Baris chip genre di halaman Tema jadi satu baris.

## 5. Nama tampilan tanpa "@"
Daftar chat, judul, dan daftar panggilan memakai nama tampilan. Username (@nama) hanya di panel info dan kartu teman.

## 6. Papan gambar
Dipindah dari `belum-aktif` dan dipasang ke tombol **+ > Papan gambar** di chat pribadi.
- Siap server: kalau `/api/boards` dan `/ws/board` ada, papan disimpan dan disiarkan lewat server; kalau tidak, otomatis lokal. Kontrak lengkap untuk temanmu: `docs/PAPAN_GAMBAR_API.md`.
- Pesan di chat tampil sebagai tombol "Buka papan" yang bisa dibuka lawan chat.
- API tiruan meniru `/api/boards` dan `/ws/board`; Lina ikut menggambar hati supaya waktu nyata bisa dicoba tanpa dua orang.
- Bug lama diperbaiki: goresan selesai dari orang lain selalu dibuang penerima karena `uid` tidak dibaca dari dalam pesan `op`.
- Teruji otomatis: buat papan, gambar, goresan Lina muncul langsung, hapus cache lokal lalu buka lagi dan semua goresan kembali dari server.

## 7. Diagram dan dokumen
- `docs/diagram/arsitektur.drawio` dibuat ulang (rapi, satu kolom, panah lurus). `docs/diagram/peta-sambungan-backend.drawio`: 4 halaman (peta sambungan per kawasan dengan status warna, tema premium, papan gambar, daftar kerja). Ada `.png` dan generator di `docs/diagram/sumber/`.
- `docs/BACKEND_ENDPOINT.md` (tema premium dan endpoint yang diminta), `docs/ZONA_KERJA.md`, `.github/CODEOWNERS` (isi nama), `dev/README.md`.

## 8. Pengujian
`dev/uji-navigasi.py`: 24 pemeriksaan (Back, geser, lipat daftar, menu) lulus. `dev/sapu-fitur.py`: sapu fitur chat, grup, telepon, teman, Pengaturan, tema tanpa error konsol. Dicoba di Chromium dengan API tiruan, belum dengan server asli.

## 9. Belum dikerjakan
- Server asli papan gambar (`/api/boards`, `/ws/board`): dibuat tim backend mengikuti kontrak. Papan di grup sudah terpasang di frontend.
- `dashboard.html` masih satu file besar; saran dipecah per zona.
- Folder `gen/` sudah tidak sinkron dengan CSS tema; anggap file CSS sebagai sumber.
- Halaman Akun, Profil, dan login belum diperiksa visual di tema baru.


## Tambahan: penyelarasan tampilan
- Tombol + di grup memakai menu lingkaran ikon (sama seperti di chat pribadi), termasuk Papan gambar.
- Menu titik tiga: item tidak lagi berupa tombol abu-abu.
- Tema Pastel Party diganti ke versi bergaya pop: kotak-kotak, gelombang, stiker, warna ungu lembut.
- Tombol tutup panel Kelola channel memakai silang (X), konsisten dengan panel lain.
- Logo N di kiri atas rail dihapus.
- Ikon sematkan dan Keamanan akun memakai Font Awesome Free (lihat bagian Lisensi ikon di README).
- Dialog (polling, jadwal, dll.) dirapikan.

## Tambahan: ikon, tombol bulat, premium, dan pembuka tema
- Ikon utama (telepon, video, cari, titik tiga, mic, sematan, pengaturan, dan lain-lain) memakai Font Awesome Free. Ikon sematan tidak lagi berbentuk pin peta.
- Semua tombol aksi di header dan composer berbentuk bulat 40px yang sama di semua tema. Warna tetap ikut tema.
- Pastel Party dipindah ke pack Single sebagai tema premium. Tema bawaan gratis tinggal Terang dan Gelap. Bentuk chat dipoles: bubble, input, tombol, dan kartu chat.
- Bug panel emoji yang loncat saat dibuka sudah diperbaiki.
- Panel + di Kepler Azure: animasi masuk dan keluar dibuat mulus. Penutupan panel memakai animasi keluar di semua tema.
- Pembuka tema: tiap pack punya animasi singkat saat tema dipasang atau dashboard dibuka (Kepler Azure: garis pindai, Cosmos: warp bintang, Retro: kedip layar, Aurora dan Liquid Glass: tirai cahaya, Pastel Party: ombak dan gelembung). Berkas: `assets/css/tema/pembuka.css`.

## Tambahan: penyambungan endpoint
- Premium dibaca dan diubah lewat server bila ada (`/api/premium`), tanda lokal sebagai cadangan.
- Tema premium ikut tersimpan di akun (`PUT /api/preferences` dengan id tema).
- Cek ketersediaan username saat mengetik di onboarding.
- API tiruan mendukung premium, preferensi tema, dan cek username.

## Tambahan v3h: tanpa API tiruan
- Dihapus: `dev/` (API tiruan, tes otomatis, README-nya), `assets/js/inti/dev-api.js`, `assets/css/inti/dev-api.css`. Tombol "API" di pojok layar ikut hilang.
- `assets/js/inti/auth.js` tidak lagi punya pintasan API lokal (`?api=lokal` dan `?api=hapus` dihapus di v3i). Web selalu memakai server asli.
- Dokumen yang menyebut API tiruan sudah disesuaikan. Catatan di atas yang menyebut API tiruan menjelaskan versi sebelumnya.

## Tambahan v3i: Pengaturan, tema, profil
- Pengaturan: bilah chip di bawah header (Premium, Akun, Tema & tampilan, Chat, Notifikasi, Privasi, Penyimpanan, Bantuan, dan seterusnya) untuk pindah bagian tanpa kembali ke daftar. Chip bergaris putus-putus membuka halaman lain (Akun, Panggilan, Grup & server). Esc menutup halaman teratas, lalu Pengaturan. Setiap halaman dibuka dari posisi paling atas.
- Perbaikan bug: saat Pengaturan terbuka, menekan tab Chat atau Grup di rel tidak menutup Pengaturan. Sekarang semua tab menutupnya.
- Tema & tampilan: kartu "Tema aktif" (pratinjau, nama, pack, pintasan Terang/Gelap), dua tab (Tema dan Tampilan), dan kolom cari tema atau pack. Tab Tampilan memuat preferensi perangkat dan tingkat hiasan.
- Transisi ganti tema pack Andromeda: lompatan hiperspace (garis bintang, pusaran galaksi berwarna tema, gelombang kejut). Event Horizon kebalikannya, tersedot ke tengah. Isi aplikasi tiba dengan efek cahaya dan fokus.
- Pastel Party: ombak pembuka sekarang menutupi seluruh layar sampai tepi bawah, bertahan sebentar, lalu keluar lewat atas dengan tepi bawah bergelombang.
- Banner profil: tampil dengan rasio sekitar 2,13:1 (tinggi 140 sampai 230 px), bingkai potong 16:9 (1280 x 720) dengan panduan area aman dan tempat foto profil. Kualitas JPEG diturunkan bertahap agar muat batas 512 KB server.
- Edit profil: header, tombol "Ganti banner", petunjuk ukuran, penghitung huruf nama, baris informasi dengan ikon.

## Tambahan v3j
- Perbaikan Pengaturan yang tidak mau tertutup: tautan `#settings` (dipakai Edit profil dan Akun untuk kembali ke dashboard) sekarang hanya jadi pintu masuk sekali pakai dan hash langsung dibuang dari alamat (`setelan.js`). Sebelumnya entri riwayat lama tetap membawa `#settings`, sehingga setiap kali riwayat mundur Pengaturan terbuka lagi dan tab Chat/Grup/Telepon seolah tidak berfungsi. Tombol kembali di Edit profil dan Akun memakai `location.replace` supaya riwayat tidak menumpuk.
- Transisi ganti tema tidak lagi telat: `pembuka.css` dimuat lebih awal di dashboard dan lapisan animasi dipasang seketika (sebelumnya menunggu jeda 70 ms dan unduhan CSS saat pertama kali).
- Penyimpanan & data: kartu statistik penggunaan (total, rincian foto/video/pesan suara/dokumen/pesan teks, percakapan terbesar, pemakaian peramban). Dihitung di peramban dari `GET /api/backup` dan `GET /api/attachments`, tanpa endpoint baru (`js/setelan/penyimpanan-statistik.js`).
- Halaman Chat: pilihan "Tema dasar" dihapus karena menimpa tema premium saat menyimpan; tema diatur di Tema & tampilan.
- Bantuan: berisi topik lipat yang lebih lengkap.

## Tambahan v3k
- Chat: setelah mengirim pesan (teks, gambar, polling, lokasi, dll) layar selalu turun ke pesan terbaru, walau tadi sedang membaca pesan lama.
- Menu + > Kamera: di komputer sekarang membuka kamera sungguhan (dialog ambil foto), bukan pemilih berkas. Di HP tetap memakai kamera bawaan.
- Teks spoiler (`||teks||`) bisa dibuka dan ditutup: handler klik dipasang di fase capture karena handler gelembung pesan menghentikan perambatan event.
- Teman: baris judul ganda diganti satu tombol besar "Tambah teman"; panel tambah teman berupa kartu bertepi dengan judul dan petunjuk; kolom saring daftar teman diberi ikon dan placeholder "Saring daftar temanmu"; tombol Hapus dibuat samar.
- Grup: tombol "Buat grup" dan "Gabung grup" terlihat langsung di tab Grup.

## Tambahan v3l
- Papan gambar: menu radial (palet cepat). Klik kanan di kanvas, atau tombol bulat di pojok kiri bawah. Lingkaran dalam berisi pena, sorot, hapus, teks, persegi, panah, dan urungkan. Lingkaran luar berisi 8 warna terakhir yang dipakai (tersimpan di perangkat). Roda mouse saat menu terbuka mengubah ketebalan. Esc atau klik di luar menutup. Komponen umum: `assets/js/pesan/radial.js` dan `assets/css/pesan/radial.css`.
- Bantuan ditulis ulang: kartu ikon per kategori (Teman, Chat, Grup, Papan gambar, Tampilan & Premium, Akun & keamanan, Panggilan, Penyimpanan), kolom cari, langkah bernomor, dan tombol "Tunjukkan caranya" yang membuka tab terkait dan menyorot tombol aslinya. File: `pages/dashboard/js/setelan/bantuan.js`.
- Tur singkat 7 langkah dengan sorotan elemen (`tur.js`, `tur.css`). Dimulai dari tombol di Bantuan. Undangan kecil muncul sekali per akun ("Nanti saja" atau "Mulai tur").
- Pengaturan > Pintasan keyboard (`pintasan.js`): daftar tombol yang benar-benar ada di aplikasi (Esc, Ctrl+B, Enter, Shift+Enter, dan tombol papan gambar).
- Tema Kepler Azure: garis LED putih di tepi bawah header dan tepi atas kolom pesan, dengan kilau yang berjalan. Mati otomatis pada mode hiasan polos dan saat pengguna memilih kurangi gerakan.
- Chat: tombol bulat "lompat ke pesan terbaru" saat pesan digulir jauh ke atas (`lompat-bawah.js`).
- Daftar chat: kerangka (skeleton) saat memuat dan tampilan kosong yang lebih ramah.
- Pesan galat 409 saat sematan penuh: "Sematan penuh. Lepas satu pesan yang disematkan dulu, atau buka Premium untuk 5 sematan." (`dm-data.js`).
- Tidak ada perubahan backend atau endpoint.

## Tambahan v3m
- Menu aksi pesan grup: item "Info pesan" (hanya di pesan milik sendiri) memanggil `GET /api/channels/:channelId/messages/:messageId/readers` dan menampilkan daftar Sudah membaca / Belum membaca.
- Papan gambar Pro (assets/js/pesan/papan-gambar.js): penstabil garis (halus dan tali dengan garis tali di kanvas), tekanan stylus, kuas kaligrafi dan airbrush, opasitas, simetri cermin, roda warna, pipet, riwayat warna, unduh HD transparan.
- Izin Pro per papan: pemilik Premium membagikan alat Pro ke peserta lewat op `pro` (lihat docs/PAPAN_GAMBAR_API.md). Peserta tanpa Premium tetap melihat semua goresan Pro; hanya tombol alatnya yang terkunci.
- Pratinjau tema premium: klik tema terkunci membuka lembar pratinjau (iframe pages/dashboard/tema-pratinjau.html) yang menampilkan contoh daftar chat dan percakapan dengan tema itu. Hanya melihat; tema akun dan tampilan aplikasi tidak berubah (js/setelan/tema-coba.js, css/setelan/tema-coba.css).
- Pembatasan alat Pro dicek di sisi tampilan; penegakan penuh di server menyusul.


- Papan gambar gratis: palet tetap 24 warna bergradasi, tanpa pemilih warna bebas. Roda warna, pipet, dan riwayat tetap Pro.
