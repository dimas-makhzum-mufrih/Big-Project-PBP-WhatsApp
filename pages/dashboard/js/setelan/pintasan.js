/*
 * pintasan.js - Pengaturan > Pintasan keyboard.
 * Hanya memuat tombol yang benar-benar ada di aplikasi (sumbernya: navigasi.js, chat-aksi.js,
 * format-teks.js, lightbox.js, papan-gambar.js). Kalau menambah pintasan baru di kode, tambahkan juga di sini.
 * NgumpulPintasan.buat() mengembalikan elemen untuk halamanSetelan().
 */
window.NgumpulPintasan = (() => {
    const buat = (tag, kelas, teks) => { const n = document.createElement(tag); if (kelas) n.className = kelas; if (teks !== undefined) n.textContent = teks; return n; };
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
    const CTRL = mac ? '⌘' : 'Ctrl';

    // tombol: urutan kombinasi, "+" disisipkan otomatis; "atau" tulis sebagai array di dalam array
    const BAGIAN = [
        ['Umum', [
            [['Esc'], 'Tutup dialog, menu, atau halaman pengaturan yang terbuka.'],
            [[CTRL, 'B'], 'Sembunyikan atau tampilkan daftar obrolan (saat tidak sedang mengetik pesan).']
        ]],
        ['Menulis pesan', [
            [['Enter'], 'Kirim pesan (bisa dimatikan di Pengaturan > Chat; lalu pakai ' + CTRL + ' + Enter).'],
            [['Shift', 'Enter'], 'Baris baru tanpa mengirim.'],
            [[CTRL, 'B'], 'Tebalkan teks terpilih.'],
            [[CTRL, 'I'], 'Miringkan teks terpilih.'],
            [[CTRL, 'U'], 'Garis bawah teks terpilih.'],
            [[CTRL, 'Shift', 'X'], 'Coret teks terpilih.'],
            [[CTRL, 'E'], 'Format kode.']
        ]],
        ['Melihat gambar', [
            [['←'], 'Gambar sebelumnya.'],
            [['→'], 'Gambar berikutnya.'],
            [['Esc'], 'Tutup tampilan gambar.']
        ]],
        ['Papan gambar', [
            [[CTRL, 'Z'], 'Urungkan goresan terakhir.'],
            [[CTRL, 'Y'], 'Ulangi goresan yang diurungkan (juga ' + CTRL + ' + Shift + Z).'],
            [['Spasi', '+ seret'], 'Geser kanvas.'],
            [['Enter'], 'Selesai mengetik teks di kanvas (Shift + Enter untuk baris baru).'],
            [['Klik kanan'], 'Buka menu radial (palet cepat). Putar roda mouse untuk mengubah ketebalan.'],
            [['Esc'], 'Tutup menu radial, atau keluar dari papan gambar.']
        ]]
    ];

    function baris(tombol, arti) {
        const b = buat('div', 'pintasan-baris');
        const t = buat('span', 'pintasan-tombol');
        tombol.forEach((k, i) => {
            if (i && !k.startsWith('+')) t.append(buat('i', '', '+'));
            if (k.startsWith('+')) t.append(buat('i', '', k)); else t.append(buat('kbd', '', k));
        });
        b.append(t, buat('span', 'pintasan-arti', arti));
        return b;
    }

    function bangun() {
        const akar = buat('div', 'pintasan');
        for (const [judul, daftar] of BAGIAN) {
            const bagian = buat('section', 'pintasan-bagian');
            bagian.append(buat('h4', '', judul));
            for (const [tombol, arti] of daftar) bagian.append(baris(tombol, arti));
            akar.append(bagian);
        }
        return akar;
    }

    return { buat: bangun };
})();
