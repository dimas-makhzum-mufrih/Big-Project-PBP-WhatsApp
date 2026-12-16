/* Navigasi di dalam Pengaturan: satu tumpukan halaman, seperti WhatsApp.
 *
 *   daftar  ->  tema | notifikasi | premium | halaman buatan (halamanSetelan)
 *
 * - NgumpulSetelanNav.buka(id)      pindah ke halaman (daftar, tema, notifikasi, premium)
 * - NgumpulSetelanNav.kembali()     mundur satu halaman; false kalau sudah di daftar
 * - NgumpulSetelanNav.setel()       kembali ke daftar dan buang halaman buatan
 * - halamanSetelan(judul, isi, labelSimpan, jalankan)
 *       pengganti dialogDM untuk isi Pengaturan: tampil sebagai halaman, bukan jendela pop-up.
 *       Tanda tangannya sama dengan dialogDM. Mengembalikan { close, element }.
 *
 * - NgumpulSetelanNav.pindahKe(fitur)  lompat langsung ke bagian lain lewat bilah chip (tanpa Back dulu)
 *
 * Tombol kembali di header dan tombol Back peramban (lihat navigasi.js) sama-sama memakai kembali().
 * Bilah chip di bawah header (Premium, Akun, Tema, Chat, ...) dibangun dari baris daftar Pengaturan, jadi
 * selalu sama dengan isi daftar. Esc menutup halaman teratas.
 * Berkas ini hanya mengurus halaman di dalam Pengaturan. Rel samping, geser, dan riwayat ada di navigasi.js. */
const NgumpulSetelanNav = (() => {
    const $ = id => document.getElementById(id);
    const panel = $('panel-layer-setelan');
    const daftar = document.querySelector('.settings-list-flow');
    const judul = $('judul-panel-setelan');
    if (!panel || !daftar || !judul) return null;

    const STATIS = {
        daftar: { el: () => daftar, judul: 'Pengaturan' },
        tema: { el: () => $('panel-setelan-tema'), judul: 'Tema & tampilan' },
        notifikasi: { el: () => $('panel-setelan-notifikasi'), judul: 'Notifikasi' },
        premium: { el: () => $('panel-setelan-premium'), judul: 'Premium' }
    };
    const dinamis = new Map(); // id -> { el, judul }
    let tumpukan = ['daftar'];
    let urut = 0;

    const dataHalaman = id => STATIS[id]
        ? { el: STATIS[id].el(), judul: STATIS[id].judul }
        : dinamis.get(id);

    // ---- bilah chip: pindah antar bagian tanpa kembali ke daftar ----
    const nav = document.createElement('nav');
    nav.className = 'setelan-chip-nav';
    nav.id = 'setelan-chip-nav';
    nav.hidden = true;
    nav.setAttribute('aria-label', 'Bagian Pengaturan');
    const kepala = panel.querySelector('.settings-panel-header');
    if (kepala) kepala.after(nav); else panel.prepend(nav);
    let fiturAktif = null;
    // baris yang tidak membuka halaman di dalam Pengaturan (pindah ke tab lain atau halaman lain)
    const KELUAR = ['akun', 'panggilan', 'grup-server'];

    function bangunChip() {
        nav.textContent = '';
        daftar.querySelectorAll('.settings-row-item[data-fitur]').forEach(baris => {
            const label = baris.querySelector('b');
            if (!label) return;
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'setelan-chip';
            chip.dataset.bagian = baris.dataset.fitur;
            if (KELUAR.includes(baris.dataset.fitur)) {
                chip.classList.add('keluar');
                chip.title = 'Membuka halaman lain';
            }
            const ikon = baris.querySelector('.settings-item-icon svg');
            if (ikon) chip.append(ikon.cloneNode(true));
            const teks = document.createElement('span');
            teks.textContent = label.textContent;
            chip.append(teks);
            chip.addEventListener('click', () => pindahKe(chip.dataset.bagian));
            nav.append(chip);
        });
    }

    function segarkanChip() {
        nav.hidden = tumpukan.length <= 1;
        nav.querySelectorAll('.setelan-chip').forEach(chip => {
            const aktif = chip.dataset.bagian === fiturAktif;
            chip.classList.toggle('aktif', aktif);
            if (aktif) chip.setAttribute('aria-current', 'page'); else chip.removeAttribute('aria-current');
        });
        const aktif = nav.querySelector('.setelan-chip.aktif');
        if (aktif && !nav.hidden) {
            const tengah = aktif.offsetLeft - (nav.clientWidth - aktif.offsetWidth) / 2;
            nav.scrollTo({ left: Math.max(0, tengah), behavior: 'smooth' });
        }
    }

    // bagian terakhir yang dibuka lewat baris daftar (halaman di dalamnya tetap dianggap bagian itu)
    daftar.addEventListener('click', e => {
        const baris = e.target.closest && e.target.closest('.settings-row-item[data-fitur]');
        if (baris) fiturAktif = baris.dataset.fitur;
    }, true);

    function pindahKe(fitur) {
        if (fitur === fiturAktif && tumpukan.length > 1) return;
        const baris = daftar.querySelector('.settings-row-item[data-fitur="' + fitur + '"]');
        if (!baris) return;
        setel();
        fiturAktif = fitur;
        baris.click();
        segarkanChip();
    }

    function tampil() {
        const atas = tumpukan[tumpukan.length - 1];
        const data = dataHalaman(atas);
        const semua = [...Object.keys(STATIS), ...dinamis.keys()].map(id => dataHalaman(id)?.el).filter(Boolean);
        semua.forEach(el => {
            const aktif = el === data.el;
            if (el === daftar) el.style.display = aktif ? 'block' : 'none';
            else el.hidden = !aktif;
        });
        judul.textContent = data.judul;
        panel.dataset.halaman = atas;
        panel.dataset.kedalaman = String(tumpukan.length - 1);
        panel.scrollTop = 0;
        data.el.scrollTop = 0;
        if (atas === 'daftar') fiturAktif = null;
        segarkanChip();
        document.dispatchEvent(new CustomEvent('ngumpul:setelan-halaman', { detail: { id: atas, kedalaman: tumpukan.length - 1 } }));
    }

    function buang(id) {
        const d = dinamis.get(id);
        if (!d) return;
        d.el.remove();
        dinamis.delete(id);
    }

    function buka(id) {
        if (!STATIS[id] || tumpukan[tumpukan.length - 1] === id) return;
        tumpukan.push(id);
        tampil();
    }

    function kembali() {
        if (tumpukan.length <= 1) return false;
        const id = tumpukan.pop();
        buang(id);
        tampil();
        return true;
    }

    function setel() {
        [...dinamis.keys()].forEach(buang);
        tumpukan = ['daftar'];
        tampil();
    }

    function tutupHalaman(id) {
        const i = tumpukan.indexOf(id);
        if (i < 1) return;
        tumpukan.slice(i).forEach(buang);
        tumpukan = tumpukan.slice(0, i);
        tampil();
    }

    function tutupDari(node) {
        const sec = node && node.closest && node.closest('.settings-subhalaman');
        if (sec) tutupHalaman(sec.dataset.id);
    }

    window.halamanSetelan = function halamanSetelan(judulHalaman, isi, labelSimpan, jalankan) {
        const id = 'dinamis-' + (++urut);
        const sec = document.createElement('section');
        sec.className = 'settings-subhalaman';
        sec.dataset.id = id;
        sec.hidden = true;
        const form = document.createElement('form');
        form.className = 'subhalaman-form';
        const isiWadah = document.createElement('div');
        isiWadah.className = 'subhalaman-isi';
        if (isi) isiWadah.append(isi);
        const galat = document.createElement('p');
        galat.setAttribute('role', 'alert');
        const aksi = document.createElement('div');
        aksi.className = 'subhalaman-aksi';
        form.append(isiWadah, galat, aksi);
        if (jalankan) {
            const simpan = document.createElement('button');
            simpan.type = 'submit';
            simpan.className = 'dm-button dm-primary';
            simpan.textContent = labelSimpan;
            aksi.append(simpan);
            form.addEventListener('submit', async event => {
                event.preventDefault();
                if (simpan.disabled) return;
                simpan.disabled = true;
                galat.textContent = '';
                simpan.textContent = 'Memproses…';
                try {
                    if (await jalankan(form, api) !== false) tutupHalaman(id);
                } catch (cause) {
                    galat.textContent = cause instanceof TypeError || cause.status ? NgumpulDM.label(cause) : cause.message;
                } finally {
                    simpan.disabled = false;
                    simpan.textContent = labelSimpan;
                }
            });
        }
        sec.append(form);
        panel.append(sec);
        dinamis.set(id, { el: sec, judul: judulHalaman });
        // buka panel Pengaturan kalau halaman ini dipanggil dari luar (mis. pintasan)
        if (getComputedStyle(panel).display === 'none' && typeof bukaSetelan === 'function') bukaSetelan();
        tumpukan.push(id);
        tampil();
        const api = { close: () => tutupHalaman(id), element: sec, querySelector: sel => sec.querySelector(sel) };
        const fokus = sec.querySelector('input, select, textarea, button');
        if (fokus) fokus.focus({ preventScroll: true });
        return api;
    };

    bangunChip();

    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        if (getComputedStyle(panel).display === 'none') return;
        if (document.querySelector('dialog[open], .plus-overlay, .crop-overlay:not([hidden])')) return;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') && e.target.value) return;
        e.preventDefault();
        if (!kembali() && typeof tutupSetelan === 'function') tutupSetelan();
    });

    return { buka, kembali, setel, pindahKe, tutupDari, kedalaman: () => tumpukan.length - 1, halamanAtas: () => tumpukan[tumpukan.length - 1] };
})();
