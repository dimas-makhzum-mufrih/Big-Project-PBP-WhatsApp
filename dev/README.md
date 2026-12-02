# Uji lokal

```
python3 -m http.server 5173        # situs, buka http://localhost:5173
node dev/api-tiruan.mjs            # API tiruan (port 8787)
```
Di pojok kiri bawah layar (hanya di localhost) ada tombol **API**. Pilih: API tiruan, Backend lokal (localhost:3000), Server asli, atau alamat lain. Ada tombol Cek koneksi dan Masuk akun uji. Pindah API otomatis keluar dari sesi.
Alternatif lewat alamat: `?api=tiruan`, `?api=lokal`, `?api=hapus`.
API tiruan meniru: akun, teman, chat pribadi, grup Kelas PBP (channel + anggota), riwayat telepon, WebSocket, balasan otomatis teman (matikan: `BALAS_OTOMATIS=0`). Tidak meniru: LiveKit, S3, OTP email.
Tes otomatis (butuh `pip install playwright`, `playwright install chromium`): `python3 dev/uji-navigasi.py` dan `python3 dev/sapu-fitur.py`.
