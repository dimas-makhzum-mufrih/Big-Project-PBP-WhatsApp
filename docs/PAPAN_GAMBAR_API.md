# Papan gambar: kontrak API untuk backend

Frontend sudah siap. Kalau server punya endpoint di bawah, papan otomatis disimpan di server dan disiarkan langsung. Kalau tidak ada (404 atau server mati), papan tetap berjalan lokal seperti sebelumnya. Jadi backend bisa dikerjakan kapan saja tanpa mengubah frontend.

Cara mencoba: jalankan di server yang sudah memuat endpoint papan gambar, lalu buka chat > tombol + > Papan gambar. Tanpa endpoint di server, papan tetap jalan lokal (hanya di perangkat itu).

## Bentuk data
Papan (`board`), semua bidang dipakai frontend apa adanya:
```json
{ "id": "pg_ab12cd34ef", "nama": "Papan gambar", "pembuat": "<userId>", "jenis": "pribadi",
  "peserta": ["<userId>", "<userId>"], "akses": { "mode": "berdua", "ids": [] },
  "latar": "putih", "dibuat": 1796168920852, "rev": 0, "thumb": "" }
```
- `jenis`: `pribadi` atau `grup`. `latar`: `putih`, `kotak`, `titik`, `gelap`.
- `akses.mode` untuk pribadi: `berdua` (dua-duanya boleh menggambar) atau `saya` (hanya pembuat). Untuk grup: `semua` atau `pilihan` (hanya userId di `akses.ids`). Pembuat selalu boleh menggambar.
- Boleh melihat = ada di `peserta`. `thumb` = gambar kecil (data URL JPEG), boleh kosong.

Goresan (`op`), disimpan berurutan dan dikembalikan apa adanya. Bidang umum: `id` (unik, dibuat klien), `papan`, `uid`, `ts`, `t`.
| `t` | Arti | Bidang tambahan |
|---|---|---|
| `s` | pena, sorot, hapus | `c` warna, `w` tebal, `h` sorot, `e` penghapus, `p` daftar titik `[[x,y],...]` |
| `l`, `a` | garis, panah | `c`, `w`, `x1,y1,x2,y2` |
| `r`, `o` | persegi, elips | `c`, `w`, `x1,y1,x2,y2`, `f` isi |
| `t` | teks | `c`, `s` ukuran, `x`, `y`, `txt` |
| `x` | batalkan goresan lain | `ref` = id goresan |
| `c` | bersihkan papan | - |
Kanvas 1600 x 1000. Satu papan bisa ribuan goresan.

## REST
| Metode dan alamat | Isi | Balasan |
|---|---|---|
| `POST /api/boards` | `{ id?, nama, jenis, peserta[], akses, latar }` | 201 `{ board }` (pembuat = akun yang login; id dibuat server jika `id` kosong atau tidak valid; id berawalan `pg_`) |
| `GET /api/boards/:id` | - | `{ board }`; 403 bukan peserta; 404 tidak ada |
| `PATCH /api/boards/:id` | `nama`, `latar`, `akses`, `thumb` | `{ board }` dengan `rev` naik |
| `DELETE /api/boards/:id` | - | 204, hanya pembuat |
| `GET /api/boards/:id/ops?after=<n>` | - | `{ ops: [...], next: <jumlah> }` urut simpan |
| `POST /api/boards/:id/ops` | `{ op }` | 201 (cadangan kalau WebSocket putus) |

## WebSocket `/ws/board?boardId=<id>&token=<token>`
Pola sama dengan `/ws/dm`. Setelah tersambung kirim `{ "type": "connected" }`. Setelah itu server hanya perlu meneruskan pesan JSON dari satu klien ke klien lain di papan yang sama (jangan kembalikan ke pengirim). Pesan sama persis dengan yang dipakai antar tab:
| `k` | Isi | Server |
|---|---|---|
| `op` | `{ k, papan, op }` | simpan ke daftar goresan, lalu teruskan |
| `live` | goresan yang sedang digambar (sebagian titik) | teruskan saja, tidak disimpan |
| `live-batal`, `kursor`, `hadir`, `pergi` | `{ k, papan, uid, ... }` | teruskan saja |
| `meta` | papan berubah | teruskan, klien akan mengambil ulang |
Penjagaan: tolak `op`, `live`, `live-batal` dari yang tidak boleh menggambar. Tutup koneksi untuk bukan peserta. Isi `uid` bisa diganti server dengan id akun dari token supaya tidak bisa dipalsukan.

## Kartu di chat
Setelah papan dibuat, frontend mengirim pesan teks biasa lewat `/api/direct-messages`: `Papan gambar: <nama> (papan:<id>)`. Di chat, pesan berpola itu otomatis tampil sebagai tombol "Buka papan". Tidak ada perubahan backend untuk ini. Kalau mau lebih rapi nanti, server bisa menyimpan `boardId` sebagai bidang pesan.

## Cakupan sekarang
Papan sudah bisa dibuat dari tombol + di chat pribadi dan di grup (menu lingkaran ikon, item "Papan gambar"). Di grup, pilihan akses `semua` atau `pilihan` memakai daftar anggota grup. Unduh PNG dan zoom jalan di sisi klien.

## Alat Pro (bidang tambahan goresan, tanpa perubahan server)
Server menyimpan goresan apa adanya, jadi alat Pro hanya menambah bidang di goresan `s` dan bentuk:
| Bidang | Arti |
|---|---|
| `br` | jenis kuas: `kaligrafi` atau `airbrush` (kosong = biasa) |
| `al` | opasitas 0.05 sampai 1 |
| `sm` | simetri cermin: `h` kiri-kanan, `v` atas-bawah, `hv` empat arah (berlaku untuk goresan bebas, garis, panah, persegi, elips) |
| `pr` | bernilai 1 kalau titik membawa tekanan: `p` berisi `[x, y, tekanan 0-1]` |

Klien lama mengabaikan bidang ini dan menggambar goresan biasa. Penggambarnya sama di semua klien, jadi peserta tanpa Premium tetap melihat goresan Pro persis sama.

Op izin Pro: `{ id, papan, uid, ts, t: "pro", fitur: ["stabilizer","tekanan","kuas","warna","simetri","unduhhd"] }`.
Dikirim oleh pembuat papan yang Premium lewat menu "Bagikan alat Pro ke peserta". Klien memakai op `pro` terbaru dari `uid` pembuat papan (server mengisi `uid` dari token, jadi tidak bisa dipalsukan) untuk membuka alat Pro bagi peserta di papan itu. Op ini bukan goresan: tidak digambar dan tidak ikut undo.

