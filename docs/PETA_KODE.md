# Peta Kode Ngumpul

Diagram visualnya ada di [`arsitektur.drawio`](arsitektur.drawio) (buka di app.diagrams.net atau ekstensi draw.io di VS Code). Isinya 7 halaman: Gambaran, Frontend, Alur, Tema, Backend, Rapi-rapi, Struktur folder. Dokumen ini versi teksnya.

Semua skrip frontend adalah `<script>` biasa (tanpa module), jadi **urutan muat penting** dan variabel top-level dibagi antar file. Server ada di repo terpisah (`ngumpul-server`); daftar endpoint ada di [`../ENDPOINT.md`](../ENDPOINT.md).

## Cara aplikasi dimuat
1. Halaman memuat `assets/js/theme.js`, lalu `auth.js` dan `auth-page.js`.
2. `auth-page.js` memeriksa sesi (`GET /api/auth/get-session`). Kalau sah, semua `<script type="text/plain" data-setelah-login="...">` dijalankan **berurutan** seperti tertulis di `dashboard.html`.
3. Token sesi disimpan di `sessionStorage` (kunci `ngumpul_auth`). Semua panggilan server lewat `NgumpulAuth.api()`.

## Struktur folder
Satu folder = satu fungsi. Nama berkas tidak berubah, hanya dikelompokkan. Pasangan JS dan CSS memakai nama folder yang sama (mis. `js/pesan/aksi-pesan.js` dan `css/pesan/aksi-pesan.css`).

```
assets/js/    inti/ tema/ pesan/ panggilan/ halaman-awal/ notifikasi/ belum-aktif/
assets/css/   inti/ tema/ pesan/ belum-aktif/
pages/dashboard/js/   chat/ teman/ grup/ panggilan/ setelan/
pages/dashboard/css/  dashboard.css  chat/ teman/ grup/ setelan/
```

## Lapisan frontend
| Lapisan | File | Objek global |
|---|---|---|
| Inti | `assets/js/inti/` (auth, auth-page, auth-form, storage, kompat) dan `assets/js/tema/theme.js` | `NgumpulAuth`, `NgumpulTheme` |
| Data (bicara ke server) | `dm-data.js`, `teman-data.js`, `grup-data.js`, `setelan-api.js`, `assets/js/livekit.js` | `NgumpulDM`, `NgumpulTeman`, `NgumpulGrupData`, `NgumpulPreferensi`, `NgumpulLiveKit` |
| Lokal saja | `premium.js`, `setelan-lanjut.js` | `NgumpulPremium`, `NgumpulSet` |
| Tampilan chat | `chat-data`, `chat-tampil`, `chat-footer`, `chat-aksi`, `chat-edit`, `chat-teruskan`, `chat-gambar`, `lightbox`, `dm-ui`, `assets/js/aksi-pesan`, `balas-pesan`, `format-teks`, `emoji-ui` | |
| Tampilan teman | `teman.js`, `info-kontak.js`, `profil-avatar.js` | |
| Tampilan server/channel | `grup-dasar.js`, `grup.js`, `grup-media.js`, `grup-panggilan.js` | `NgumpulGrupDasar`, `NgumpulRuang` |
| Panggilan | `dm-call.js`, `grup-panggilan.js` | |
| Pengaturan | `setelan.js`, `setelan-api.js`, `setelan-lanjut.js`, `premium.js` | |
| Notifikasi | `assets/js/notifikasi.js` | `NgumpulNotifikasi` |
| Tema | `theme.js`, `tema-efek.js`, CSS tema | |

## Tema
Berkas CSS tema bukan duplikat, masing-masing satu lapisan:
`inti/variables.css` (token) → `tema/themes.css` (palet) → `tema-premium.css` → `tema-gaya.css` (bentuk UI) → `tema-grup.css` (gaya ruang grup) → `tema-baru.css`.
`tema-baru.css` adalah **hasil build** dari `gen/baru.in`; ubah sumbernya lalu jalankan `python gen/build_baru.py` (menulis ke `assets/css/tema/tema-baru.css`). `theme.js` memuat berkas tambahan sesuai penanda tiap tema (`premium`, `gaya`, `baru`).

## Kalau memindah atau menambah file
- `Dockerfile` menghitung hash beberapa berkas JS/CSS dengan jalur tertulis. Ubah daftarnya kalau file itu dipindah.
- Pemuat dinamis ikut jalur folder: `theme.js` (tabel `FOLDER_CSS`), serta `aksi-pesan.js`, `balas-pesan.js`, `emoji-ui.js`, `papan-gambar.js`, `editor-gambar.js` (mencari `css/<folder>/` dari jalur skripnya). `livekit.js` mencari `assets/vendor/`.
- Daftar `data-setelah-login` di `dashboard.html` menentukan urutan muat.
- `muatCss(...)` di `theme.js` memuat CSS tema berdasarkan nama.

## Peta isi `pages/dashboard/js/grup/grup.js`
File ini satu IIFE besar yang berbagi variabel (`gid`, `cid`, `drawerMode`, dst.), jadi belum dipecah. Setiap bagian diberi penanda `// ==== N. ... ====` yang bisa dicari:
1 elemen UI, 2 animasi panel dan daftar channel, 3 pesan (refresh, menu, edit), 4 cari/sematan, 5 kirim dan rekam, 6 lobi suara, 7 modal dan manajemen channel, 8 info grup, undangan, galeri, 9 panggilan, 10 pemasangan event, 11 API publik.
`grup.css` juga belum dipecah karena aturannya berselang-seling dan urutan cascade bisa berubah.

## Belum terhubung
- `assets/js/papan-gambar.js`, `editor-gambar.js` (+ css): ada kodenya, tidak dimuat dasbor.
- `pages/arsip-berbintang/*`, `arsip-pesan.js`, `pesan-berbintang.js`: halaman terpisah, belum dipanggil dari dasbor.

## Riwayat rapi-rapi
Dihapus karena terbukti tidak dimuat dan tidak dirujuk berkas lain: `pages/dashboard/js/dashboard.js`, `pages/dashboard/js/notifikasi.js`, `pages/dashboard/css/chat-edit.css`, `assets/js/foto.js`, `assets/js/negara-data.js`, `assets/img/flags/`, `test.md`, dan `docs/PETA_KODE V1.md` (diganti file ini).

## Rombak struktur folder
Berkas dipindah ke folder per fungsi (lihat bagian Struktur folder). Semua rujukan di HTML, `Dockerfile`, pemuat dinamis, dan `url()` CSS sudah disesuaikan.

## Uji lokal dengan backend sendiri
Jalankan backend di laptop (`pnpm dev`, port 3000), lalu buka halaman lewat localhost dengan `?api=lokal`. Kembali ke server asli dengan `?api=hapus`. Hanya aktif di localhost (lihat awal `assets/js/inti/auth.js`).
