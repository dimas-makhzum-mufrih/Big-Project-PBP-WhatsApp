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
 * Tombol kembali di header dan tombol Back peramban (lihat navigasi.js) sama-sama memakai kembali().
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

    return { buka, kembali, setel, tutupDari, kedalaman: () => tumpukan.length - 1, halamanAtas: () => tumpukan[tumpukan.length - 1] };
})();
