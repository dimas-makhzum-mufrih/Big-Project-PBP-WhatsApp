/*
 * radial.js - menu radial (palet cepat) yang bisa dipakai komponen mana pun.
 *
 * NgumpulRadial.buka({
 *   x, y,            posisi pusat menu (koordinat layar / clientX, clientY)
 *   induk,           elemen tempat menu dipasang (harus mengisi area yang boleh dipakai)
 *   cincin: [[...], [...]],   daftar item per lingkaran; lingkaran pertama paling dalam
 *       item: { id, label, html?, warna?, aktif? }   html = ikon (HTML tepercaya), warna = '#rrggbb'
 *   tengah(tombol),  mengisi tombol di tengah (mis. pratinjau ketebalan)
 *   saatRoda(arah, tombolTengah)   arah +1 = roda naik, -1 = roda turun
 *   saatPilih(item), saatTutup()
 * })
 * NgumpulRadial.tutup(), NgumpulRadial.terbuka()
 * Esc, klik di luar, dan klik kanan di luar menutup menu.
 */
(function () {
    'use strict';
    if (window.NgumpulRadial) return;

    var JARI = [64, 114];      // jari-jari tiap cincin (px)
    var UKURAN = [44, 36];     // diameter item tiap cincin (px)
    var sekarang = null;

    function tutup() {
        var s = sekarang;
        if (!s) return;
        sekarang = null;
        document.removeEventListener('keydown', s.tombol, true);
        window.removeEventListener('resize', s.ukuran);
        s.lapis.remove();
        if (typeof s.opsi.saatTutup === 'function') s.opsi.saatTutup();
    }

    function jepit(n, kecil, besar) { return besar < kecil ? (kecil + besar) / 2 : Math.min(besar, Math.max(kecil, n)); }

    function buka(opsi) {
        tutup();
        var induk = opsi.induk || document.body;
        if (getComputedStyle(induk).position === 'static') induk.style.position = 'relative';
        var rc = induk.getBoundingClientRect();
        var cincin = (opsi.cincin || []).slice(0, 2);
        var tepi = (cincin.length > 1 ? JARI[1] + UKURAN[1] / 2 : JARI[0] + UKURAN[0] / 2) + 6;
        var cx = jepit(opsi.x - rc.left, tepi, rc.width - tepi);
        var cy = jepit(opsi.y - rc.top, tepi, rc.height - tepi);

        var lapis = document.createElement('div');
        lapis.className = 'radial-lapis';
        var menu = document.createElement('div');
        menu.className = 'radial';
        menu.setAttribute('role', 'menu');
        menu.style.left = cx + 'px';
        menu.style.top = cy + 'px';
        lapis.appendChild(menu);

        var tengah = document.createElement('div');
        tengah.className = 'radial-tengah';
        menu.appendChild(tengah);
        if (typeof opsi.tengah === 'function') opsi.tengah(tengah);

        var pertama = null, nomor = 0;
        cincin.forEach(function (daftar, ring) {
            var n = daftar.length;
            var awal = -90 + (ring ? 180 / Math.max(n, 1) : 0);
            daftar.forEach(function (item, i) {
                var sudut = (awal + (i * 360) / n) * Math.PI / 180;
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'radial-item' + (ring ? ' luar' : '') + (item.aktif ? ' aktif' : '');
                b.setAttribute('role', 'menuitem');
                b.setAttribute('aria-label', item.label || item.id);
                b.title = item.label || '';
                b.style.setProperty('--dx', Math.round(Math.cos(sudut) * JARI[ring]) + 'px');
                b.style.setProperty('--dy', Math.round(Math.sin(sudut) * JARI[ring]) + 'px');
                b.style.setProperty('--ukuran', UKURAN[ring] + 'px');
                b.style.setProperty('--n', nomor++);
                if (item.warna) {
                    var w = document.createElement('span');
                    w.className = 'radial-warna';
                    w.style.setProperty('--w', item.warna);
                    b.appendChild(w);
                } else if (item.html) {
                    b.innerHTML = item.html;
                }
                b.addEventListener('click', function (e) {
                    e.stopPropagation();
                    var s = sekarang;
                    if (!s) return;
                    sekarang = null;                    // cegah tutup() ganda
                    document.removeEventListener('keydown', s.tombol, true);
                    window.removeEventListener('resize', s.ukuran);
                    lapis.remove();
                    if (typeof opsi.saatPilih === 'function') opsi.saatPilih(item);
                    if (typeof opsi.saatTutup === 'function') opsi.saatTutup();
                });
                menu.appendChild(b);
                if (!pertama) pertama = b;
            });
        });

        // klik / klik kanan di luar item menutup; kanan tidak memunculkan menu bawaan browser
        lapis.addEventListener('pointerdown', function (e) { if (e.target === lapis) { e.preventDefault(); tutup(); } });
        lapis.addEventListener('contextmenu', function (e) { e.preventDefault(); tutup(); });
        lapis.addEventListener('wheel', function (e) {
            e.preventDefault();
            if (typeof opsi.saatRoda === 'function') opsi.saatRoda(e.deltaY < 0 ? 1 : -1, tengah);
        }, { passive: false });

        var tombol = function (e) {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(); }
        };
        var ukuran = function () { tutup(); };
        document.addEventListener('keydown', tombol, true);
        window.addEventListener('resize', ukuran);

        sekarang = { lapis: lapis, opsi: opsi, tombol: tombol, ukuran: ukuran };
        induk.appendChild(lapis);
        if (pertama) pertama.focus({ preventScroll: true });
    }

    window.NgumpulRadial = { buka: buka, tutup: tutup, terbuka: function () { return !!sekarang; } };
})();
