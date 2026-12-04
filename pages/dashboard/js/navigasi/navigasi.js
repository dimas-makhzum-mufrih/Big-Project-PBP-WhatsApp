/* Navigasi dashboard: rel samping, daftar yang bisa disembunyikan/diubah lebarnya, tombol Back, dan geser.
 *
 * Yang diurus berkas ini:
 *   1. Rel samping (Chat, Grup, Telepon, Teman, Pengaturan). Di layar sempit rel menjadi bilah bawah.
 *   2. Sembunyikan daftar (tombol di rel atau Ctrl+B) dan seret pemisah untuk ubah lebar. Tersimpan per perangkat.
 *   3. Lapisan + riwayat peramban. Ruang chat (layar sempit) dan halaman Pengaturan masing-masing adalah satu
 *      lapisan. Tombol Back peramban/HP menutup lapisan paling atas, bukan keluar dari aplikasi.
 *   4. Geser di layar sentuh: dari tepi kiri = kembali; kiri/kanan di daftar = pindah tab.
 *
 * Berkas ini tidak mengubah isi chat, grup, atau pengaturan. Ia hanya membaca keadaan (kelas CSS) dan memanggil
 * tombol yang sudah ada. Halaman di dalam Pengaturan diurus setelan-nav.js. */
(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const kontainer = document.querySelector('.dashboard-container');
    const kiri = $('panel-sisi-kiri');
    const kanan = $('panel-sisi-kanan');
    const panelSetelan = $('panel-layer-setelan');
    const pemisah = $('pemisah-panel');
    const btnLipat = $('rail-lipat');
    const btnSetelan = $('rail-setelan');
    if (!kontainer || !kiri || !kanan || !panelSetelan) return;

    const KUNCI_LIPAT = 'ngumpul_nav_daftar';
    const KUNCI_LEBAR = 'ngumpul_nav_lebar';
    const LEBAR_MIN = 280, LEBAR_MAX = 560;
    const sempit = window.matchMedia('(max-width: 700px)');
    const simpan = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) { /* penyimpanan diblokir */ } };
    const baca = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };

    // ------------------------------------------------------------ daftar: sembunyikan dan lebar
    function aturLipat(sembunyi, simpanPilihan = true) {
        kontainer.classList.toggle('daftar-tersembunyi', sembunyi);
        if (btnLipat) {
            btnLipat.setAttribute('aria-pressed', String(sembunyi));
            const label = sembunyi ? 'Tampilkan daftar' : 'Sembunyikan daftar';
            btnLipat.setAttribute('aria-label', label);
            btnLipat.title = label + ' (Ctrl+B)';
        }
        if (simpanPilihan) simpan(KUNCI_LIPAT, sembunyi ? '1' : null);
    }
    const terlipat = () => kontainer.classList.contains('daftar-tersembunyi');
    if (btnLipat) btnLipat.addEventListener('click', () => aturLipat(!terlipat()));
    if (baca(KUNCI_LIPAT) === '1') aturLipat(true, false);

    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b' && !sempit.matches) {
            e.preventDefault();
            aturLipat(!terlipat());
        }
    });

    function aturLebar(px, simpanPilihan = true) {
        if (px == null) {
            kontainer.style.removeProperty('--lebar-daftar');
            if (simpanPilihan) simpan(KUNCI_LEBAR, null);
            return;
        }
        const nilai = Math.max(LEBAR_MIN, Math.min(LEBAR_MAX, Math.round(px)));
        kontainer.style.setProperty('--lebar-daftar', nilai + 'px');
        if (simpanPilihan) simpan(KUNCI_LEBAR, String(nilai));
        if (pemisah) pemisah.setAttribute('aria-valuenow', String(nilai));
    }
    const lebarTersimpan = Number(baca(KUNCI_LEBAR));
    if (lebarTersimpan) aturLebar(lebarTersimpan, false);

    if (pemisah) {
        pemisah.setAttribute('aria-valuemin', String(LEBAR_MIN));
        pemisah.setAttribute('aria-valuemax', String(LEBAR_MAX));
        let seret = false;
        pemisah.addEventListener('pointerdown', e => {
            if (sempit.matches || terlipat()) return;
            seret = true;
            pemisah.setPointerCapture(e.pointerId);
            kontainer.classList.add('sedang-ubah-lebar');
        });
        pemisah.addEventListener('pointermove', e => {
            if (!seret) return;
            aturLebar(e.clientX - kiri.getBoundingClientRect().left, false);
        });
        const lepas = e => {
            if (!seret) return;
            seret = false;
            kontainer.classList.remove('sedang-ubah-lebar');
            try { pemisah.releasePointerCapture(e.pointerId); } catch (_) { /* sudah dilepas */ }
            aturLebar(kiri.getBoundingClientRect().width);
        };
        pemisah.addEventListener('pointerup', lepas);
        pemisah.addEventListener('pointercancel', lepas);
        pemisah.addEventListener('dblclick', () => aturLebar(null));
        pemisah.addEventListener('keydown', e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            aturLebar(kiri.getBoundingClientRect().width + (e.key === 'ArrowRight' ? 16 : -16));
        });
    }

    // ------------------------------------------------------------ judul header daftar mengikuti tab
    const JUDUL_TAB = { chat: 'Obrolan', grup: 'Grup', telepon: 'Telepon', teman: 'Teman' };
    const judulDaftar = document.querySelector('.header-kiri h2');
    document.addEventListener('ngumpul:tab-dashboard', e => {
        const nama = JUDUL_TAB[e.detail && e.detail.tabAktif];
        if (judulDaftar && nama) judulDaftar.textContent = nama;
    });

    // ------------------------------------------------------------ rel: tab dan Pengaturan
    // Memilih tab saat daftar tersembunyi akan menampilkannya lagi, seperti WhatsApp Web.
    const setelanTerbuka = () => getComputedStyle(panelSetelan).display !== 'none';
    // Memilih tab (Chat, Grup, Telepon, Teman) saat Pengaturan terbuka menutup Pengaturan, jadi tab itu langsung terlihat.
    document.querySelectorAll('.rail-nav .tab').forEach(tab => tab.addEventListener('click', () => {
        if (setelanTerbuka()) tutupSetelan();
        if (terlipat() && !sempit.matches) aturLipat(false);
    }));
    if (btnSetelan) btnSetelan.addEventListener('click', () => {
        if (setelanTerbuka()) tutupSetelan(); else bukaSetelan();
    });

    // ------------------------------------------------------------ lapisan dan riwayat peramban
    const ruangTerbuka = () => sempit.matches &&
        (kanan.classList.contains('room-open') || kontainer.classList.contains('ruang-room-open'));

    function lapisan() {
        const hasil = [];
        if (setelanTerbuka()) {
            hasil.push('setelan');
            for (let i = 1; i <= NgumpulSetelanNav.kedalaman(); i++) hasil.push('setelan-' + i);
        } else if (ruangTerbuka()) {
            hasil.push('ruang');
        }
        return hasil;
    }

    function tutupLapisan(id) {
        if (id === 'ruang') {
            const grup = kontainer.classList.contains('ruang-room-open');
            const tombol = $(grup ? 'btn-kembali-chat-grup' : 'btn-kembali-chat-pribadi');
            if (tombol) tombol.click();
        } else if (id === 'setelan') {
            tutupSetelan();
        } else if (id.startsWith('setelan-')) {
            NgumpulSetelanNav.kembali();
        }
    }

    let riwayat = [];   // lapisan yang sudah punya entri di riwayat peramban
    let abaikan = 0;    // popstate akibat history.go() milik kita sendiri
    let antre = [];     // lapisan yang harus didorong setelah mundur selesai
    let sibuk = false;
    let terjadwal = false;

    function dorong(daftar) {
        daftar.forEach(id => { history.pushState({ ngumpul: id }, ''); riwayat.push(id); });
    }

    function sinkron() {
        terjadwal = false;
        if (sibuk) return;
        const baru = lapisan();
        let sama = 0;
        while (sama < riwayat.length && sama < baru.length && riwayat[sama] === baru[sama]) sama++;
        const mundur = riwayat.length - sama;
        const tambah = baru.slice(sama);
        if (mundur === 0) { dorong(tambah); }
        else if (mundur === 1 && tambah.length === 1) {
            history.replaceState({ ngumpul: tambah[0] }, '');
            riwayat[riwayat.length - 1] = tambah[0];
        } else {
            sibuk = true; abaikan++; antre = tambah;
            riwayat = riwayat.slice(0, sama);
            history.go(-mundur);
        }
        pasangPenanda();
    }
    function jadwalkan() {
        if (terjadwal) return;
        terjadwal = true;
        requestAnimationFrame(sinkron);
    }

    function pasangPenanda() {
        const l = lapisan();
        kontainer.dataset.lapisan = l.length ? (l[0] === 'ruang' ? 'ruang' : 'setelan') : '';
        if (btnSetelan) btnSetelan.setAttribute('aria-pressed', String(l[0] === 'setelan'));
    }

    window.addEventListener('popstate', () => {
        if (abaikan > 0) {
            abaikan--;
            if (abaikan === 0) { sibuk = false; dorong(antre); antre = []; jadwalkan(); }
            return;
        }
        const atas = riwayat.pop();
        if (!atas) return;
        tutupLapisan(atas);
        jadwalkan();
    });

    new MutationObserver(jadwalkan).observe(kanan, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(jadwalkan).observe(kontainer, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(jadwalkan).observe(panelSetelan, { attributes: true, attributeFilter: ['style', 'class'] });
    document.addEventListener('ngumpul:setelan-halaman', jadwalkan);
    document.addEventListener('ngumpul:setelan-tutup', jadwalkan);
    sempit.addEventListener('change', jadwalkan);
    jadwalkan();

    // ------------------------------------------------------------ geser (layar sentuh, layar sempit)
    const URUTAN_TAB = ['chat', 'grup', 'telepon', 'teman'];
    let sentuh = null;

    function bisaGulirMendatar(el) {
        for (let n = el; n && n !== kiri; n = n.parentElement) {
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName)) return true;
            if (n.scrollWidth > n.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true;
        }
        return false;
    }
    function tabAktif() {
        const aktif = document.querySelector('.rail-nav .tab.aktif');
        return aktif ? aktif.id.replace('tab-', '') : 'chat';
    }
    function pindahTab(arah) {
        const i = URUTAN_TAB.indexOf(tabAktif()) + arah;
        if (i < 0 || i >= URUTAN_TAB.length) return;
        const kelas = arah > 0 ? 'geser-dari-kanan' : 'geser-dari-kiri';
        kiri.classList.remove('geser-dari-kanan', 'geser-dari-kiri');
        void kiri.offsetWidth;
        kiri.classList.add(kelas);
        $('tab-' + URUTAN_TAB[i]).click();
    }

    document.addEventListener('touchstart', e => {
        if (e.touches.length !== 1 || !sempit.matches) { sentuh = null; return; }
        const t = e.touches[0];
        sentuh = { x: t.clientX, y: t.clientY, waktu: Date.now(), el: e.target };
    }, { passive: true });

    document.addEventListener('touchend', e => {
        const awal = sentuh;
        sentuh = null;
        if (!awal || !sempit.matches) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - awal.x, dy = t.clientY - awal.y;
        if (Math.abs(dx) < 64 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - awal.waktu > 700) return;
        if (awal.x < 28 && dx > 0 && riwayat.length) { history.back(); return; }
        if (!riwayat.length && kiri.contains(awal.el) && !bisaGulirMendatar(awal.el)) pindahTab(dx < 0 ? 1 : -1);
    }, { passive: true });

    window.NgumpulNav = { lapisan, kembali: () => { if (riwayat.length) history.back(); }, lipatDaftar: aturLipat, aturLebar, pindahTab };
})();
