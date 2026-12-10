/*
 * edit-profile-username.js
 * Menampilkan status "tersedia / sudah dipakai" saat username diedit di halaman edit profil,
 * memakai GET /api/profile/username-availability?username=...
 *
 * Pasang di edit-profile.html, tepat setelah edit-profile.js:
 *   <script type="text/plain" data-setelah-login="edit-profile-username.js"></script>
 *
 * Tidak mengubah edit-profile.js. Editor username dibuat dinamis oleh file itu, jadi file ini
 * memakai event delegation. Kelas .social-status/.benar/.salah dipakai ulang dari edit-profile.css.
 */
(() => {
    const user = NgumpulAuth.pengguna;
    if (!user) return;

    const POLA = /^[a-z0-9_]{3,24}$/;
    const BARIS = '.info-row-item[data-field="username"]';
    const milikku = String(user.username || '').toLowerCase();
    let timer = null;
    let nomor = 0;

    function elemenStatus() {
        const wadah = document.querySelector(BARIS + ' .info-row-text');
        if (!wadah) return null;
        let el = wadah.querySelector('.cek-username');
        if (!el) {
            el = document.createElement('span');
            el.className = 'social-status cek-username';
            el.setAttribute('aria-live', 'polite');
            wadah.append(el);
        }
        return el;
    }

    function tampil(teks, jenis) {
        const el = elemenStatus();
        if (!el) return;
        el.textContent = teks;
        el.classList.toggle('benar', jenis === 'benar');
        el.classList.toggle('salah', jenis === 'salah');
    }

    function bersihkan(teks) {
        return String(teks || '').trim().replace(/^@/, '').toLowerCase();
    }

    async function periksa(nama) {
        const giliran = ++nomor;
        if (!nama) { tampil('', null); return; }
        if (!POLA.test(nama)) {
            tampil('Gunakan 3–24 huruf, angka, atau garis bawah.', 'salah');
            return;
        }
        if (nama === milikku) { tampil('Ini username kamu saat ini.', null); return; }
        tampil('Memeriksa…', null);
        try {
            const data = await NgumpulAuth.api('profile/username-availability?username=' + encodeURIComponent(nama));
            if (giliran !== nomor) return; // sudah ada ketikan yang lebih baru
            if (data.available) tampil('Username tersedia.', 'benar');
            else tampil('Username sudah dipakai.', 'salah');
        } catch (error) {
            if (giliran !== nomor) return;
            // Gagal cek (jaringan/429): jangan menghalangi, server tetap memvalidasi saat simpan.
            tampil('', null);
        }
    }

    // Saat mengetik: tunggu jeda singkat supaya tidak memanggil API di setiap huruf.
    document.addEventListener('input', event => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.closest(BARIS)) return;
        clearTimeout(timer);
        const nama = bersihkan(input.value);
        timer = setTimeout(() => periksa(nama), 400);
    });

    // Saat editor ditutup (Enter, klik di luar, atau Esc): periksa nilai yang tampil sekarang.
    document.addEventListener('focusout', event => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.closest(BARIS)) return;
        clearTimeout(timer);
        setTimeout(() => {
            const nilai = document.getElementById('val-username');
            const teks = nilai ? nilai.textContent : '';
            periksa(/^@/.test(teks) ? bersihkan(teks) : ''); // "Atur username" = belum diisi
        }, 0);
    });
})();
