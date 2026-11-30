# Uji lokal tanpa server asli

Untuk melihat dan mengetes tampilan tanpa login ke server sungguhan.

1. Jalankan API tiruan (butuh Node 18+, tanpa instal apa pun):
   `node dev/api-tiruan.mjs`
2. Sajikan folder proyek ini lewat server statis (mis. Live Server di VS Code, port 5173 di `.vscode/settings.json`).
3. Buka `http://localhost:5173/pages/auth/login.html?api=tiruan`, lalu masuk dengan email dan sandi apa saja.
4. Untuk kembali ke server asli: buka halaman apa pun lewat localhost dengan `?api=hapus`.

Yang tersedia: akun, profil, pengaturan, 3 teman, pesan pribadi (kirim, edit, hapus, reaksi, sematan). Server, channel, telepon, dan WebSocket tidak ditiru, jadi pesan baru dari orang lain tidak datang sendiri. Data hilang saat server dimatikan.

Fitur `?api=` hanya aktif di `localhost`/`127.0.0.1` dan hanya menerima alamat `http://localhost...`, jadi tidak berpengaruh di produksi.
