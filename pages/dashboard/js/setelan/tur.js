/*
 * tur.js - tur singkat 7 langkah dengan sorotan elemen, plus undangan kecil sekali per akun.
 * NgumpulTur.mulai()    jalankan tur (dipakai tombol di Bantuan)
 * NgumpulTur.tawarkan() tampilkan undangan kalau akun ini belum pernah melihatnya
 */
(() => {
    const LANGKAH = [
        { judul: 'Selamat datang di Ngumpul', teks: 'Tur singkat ini menunjukkan 6 tempat penting. Kamu bisa berhenti kapan saja dengan Esc.' },
        { target: '#rail-nav', judul: 'Menu utama', teks: 'Pindah antara Chat, Grup, Telepon, dan Teman dari sini.' },
        { target: '#panel-sisi-kiri .header-kiri', judul: 'Daftar obrolan', teks: 'Cari pesan, mulai chat baru, atau buat papan gambar lewat tombol di bagian atas daftar.' },
        { target: '#tab-teman', judul: 'Teman', teks: 'Tambahkan teman lewat username, kode QR, atau tautan. Chat dimulai setelah kalian berteman.' },
        { target: '#tab-grup', judul: 'Grup', teks: 'Buat grup, gabung dengan kode undangan, lalu ngobrol dan telepon di channel.' },
        { target: '#btn-lampir', judul: 'Lampirkan sesuatu', teks: 'Di dalam chat, tombol + mengirim foto, dokumen, kamera, polling, lokasi, dan papan gambar.' },
        { target: '#rail-setelan', judul: 'Pengaturan', teks: 'Tema, privasi, notifikasi, Premium, dan Bantuan ada di sini. Tur ini bisa diulang dari Bantuan.' }
    ];
    const kunci = () => 'ngumpul_tur_' + (window.NgumpulAuth?.pengguna?.id || 'tamu');
    const tandai = () => { try { localStorage.setItem(kunci(), '1'); } catch (_) { /* penyimpanan diblokir */ } };
    const sudah = () => { try { return localStorage.getItem(kunci()) === '1'; } catch (_) { return false; } };
    const buat = (tag, kelas, teks) => { const n = document.createElement(tag); if (kelas) n.className = kelas; if (teks) n.textContent = teks; return n; };

    let jalan = null;

    function tampak(el) {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    }

    function mulai() {
        if (jalan) return;
        tandai();
        if (typeof tutupSetelan === 'function') tutupSetelan();
        if (typeof pilihTabDashboard === 'function') pilihTabDashboard('chat');

        const lapis = buat('div', 'tur-lapis');
        lapis.setAttribute('role', 'dialog');
        lapis.setAttribute('aria-modal', 'true');
        lapis.setAttribute('aria-label', 'Tur singkat');
        const sorot = buat('div', 'tur-sorot');
        const kartu = buat('div', 'tur-kartu');
        lapis.append(sorot, kartu);
        document.body.append(lapis);

        let i = 0;
        const sebelumFokus = document.activeElement;

        function tutup() {
            document.removeEventListener('keydown', tombol, true);
            window.removeEventListener('resize', susun);
            lapis.remove();
            jalan = null;
            if (sebelumFokus && sebelumFokus.focus) sebelumFokus.focus({ preventScroll: true });
        }

        function susun() {
            const l = LANGKAH[i];
            const el = l.target ? document.querySelector(l.target) : null;
            const ada = tampak(el);
            const lebarKartu = kartu.offsetWidth, tinggiKartu = kartu.offsetHeight;
            const W = innerWidth, H = innerHeight, jarak = 14;
            sorot.classList.toggle('tanpa', !ada);
            let kiri, atas;
            if (ada) {
                const r = el.getBoundingClientRect();
                const pad = 6;
                sorot.style.left = r.left - pad + 'px'; sorot.style.top = r.top - pad + 'px';
                sorot.style.width = r.width + pad * 2 + 'px'; sorot.style.height = r.height + pad * 2 + 'px';
                // taruh di kanan sorotan, kalau tidak muat di kiri, bawah, lalu atas
                if (r.right + jarak + lebarKartu <= W - 8) { kiri = r.right + jarak; atas = r.top; }
                else if (r.left - jarak - lebarKartu >= 8) { kiri = r.left - jarak - lebarKartu; atas = r.top; }
                else if (r.bottom + jarak + tinggiKartu <= H - 8) { kiri = r.left; atas = r.bottom + jarak; }
                else { kiri = r.left; atas = r.top - jarak - tinggiKartu; }
            } else {
                sorot.style.left = W / 2 + 'px'; sorot.style.top = H / 2 + 'px';
                kiri = (W - lebarKartu) / 2; atas = (H - tinggiKartu) / 2;
            }
            kartu.style.left = Math.min(Math.max(8, kiri), W - lebarKartu - 8) + 'px';
            kartu.style.top = Math.min(Math.max(8, atas), H - tinggiKartu - 8) + 'px';
        }

        function tampil() {
            const l = LANGKAH[i];
            const akhir = i === LANGKAH.length - 1;
            kartu.replaceChildren();
            kartu.append(buat('p', 'tur-langkah', 'Langkah ' + (i + 1) + ' dari ' + LANGKAH.length), buat('h3', '', l.judul), buat('p', '', l.teks));
            const titik = buat('div', 'tur-titik');
            titik.setAttribute('aria-hidden', 'true');
            LANGKAH.forEach((_, n) => titik.append(buat('i', n === i ? 'aktif' : '')));
            const aksi = buat('div', 'tur-aksi');
            const lewati = buat('button', 'tur-tombol polos', akhir ? '' : 'Lewati');
            lewati.type = 'button';
            if (!akhir) lewati.addEventListener('click', tutup);
            const mundur = buat('button', 'tur-tombol', 'Kembali');
            mundur.type = 'button'; mundur.hidden = i === 0;
            mundur.addEventListener('click', () => { i--; tampil(); });
            const maju = buat('button', 'tur-tombol utama', akhir ? 'Selesai' : (i === 0 ? 'Mulai' : 'Lanjut'));
            maju.type = 'button';
            maju.addEventListener('click', () => { if (akhir) tutup(); else { i++; tampil(); } });
            aksi.append(...(akhir ? [] : [lewati]), buat('span', 'jarak'), mundur, maju);
            kartu.append(titik, aksi);
            susun();
            maju.focus({ preventScroll: true });
        }

        const tombol = e => {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(); }
            else if (e.key === 'Tab') {   // fokus tetap di kartu
                const b = [...kartu.querySelectorAll('button:not([hidden])')];
                if (!b.length) return;
                const pertama = b[0], terakhir = b[b.length - 1];
                if (!kartu.contains(document.activeElement)) { e.preventDefault(); pertama.focus(); }
                else if (e.shiftKey && document.activeElement === pertama) { e.preventDefault(); terakhir.focus(); }
                else if (!e.shiftKey && document.activeElement === terakhir) { e.preventDefault(); pertama.focus(); }
            }
        };
        document.addEventListener('keydown', tombol, true);
        window.addEventListener('resize', susun);
        jalan = { tutup };
        tampil();
    }

    function tawarkan() {
        if (sudah() || document.querySelector('.tur-undangan')) return;
        const kotak = buat('div', 'tur-undangan');
        kotak.setAttribute('role', 'region');
        kotak.setAttribute('aria-label', 'Undangan tur');
        const nanti = buat('button', 'tur-tombol polos', 'Nanti saja');
        nanti.type = 'button';
        const ya = buat('button', 'tur-tombol utama', 'Mulai tur');
        ya.type = 'button';
        const aksi = buat('div', 'tur-aksi');
        aksi.append(nanti, ya);
        kotak.append(buat('b', '', 'Baru di Ngumpul?'), buat('p', '', 'Tur 7 langkah singkat menunjukkan fitur utamanya.'), aksi);
        nanti.addEventListener('click', () => { tandai(); kotak.remove(); });
        ya.addEventListener('click', () => { kotak.remove(); mulai(); });
        document.body.append(kotak);
    }

    window.NgumpulTur = { mulai, tawarkan };
    // Beri waktu aplikasi selesai dimuat; undangan hanya muncul sekali per akun.
    setTimeout(tawarkan, 2500);
})();
