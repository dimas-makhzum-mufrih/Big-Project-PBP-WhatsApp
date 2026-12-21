/**
 * NGUMPUL - Papan Gambar (drawboard bersama)
 * Dimuat dari dashboard.html. Dibuka lewat tombol + > Papan gambar di chat pribadi.
 * Saat ini berjalan lokal tanpa backend (lihat docs/BACKEND_ENDPOINT.md bagian Papan gambar untuk rencana server):
 *  - data papan: meta di localStorage (ngumpul_papan_<id>), goresan di IndexedDB (ngumpul_papan_db)
 *  - sinkron langsung antar tab/akun lewat BroadcastChannel (goresan live, kursor, kehadiran)
 *  - izin menggambar dicek di sisi klien (pembuat, berdua/hanya aku, semua anggota/pilih anggota)
 * Dipakai chat pribadi (kartu pesan di chat-tampil.js) dan grup (lampiran mime papan).
 */
(function () {
    'use strict';
    if (window.NgumpulPapan) return;

    var skrip = document.currentScript && document.currentScript.src;
    if (skrip && !document.getElementById('papan-gambar-css')) {
        var lk = document.createElement('link');
        lk.rel = 'stylesheet';
        lk.id = 'papan-gambar-css';
        lk.href = skrip.replace(/js\/pesan\/papan-gambar\.js.*$/, 'css/pesan/papan-gambar.css');
        document.head.appendChild(lk);
    }

    var MIME = 'application/x-ngumpul-papan';
    var KEY = 'ngumpul_papan_';
    var DB_NAMA = 'ngumpul_papan_db';
    var BW = 1600, BH = 1000, Q = 2;
    var WARNA = ['#111827', '#6b7280', '#d1d5db', '#ffffff', '#7f1d1d', '#ef4444', '#c2410c', '#fb923c', '#ca8a04', '#facc15', '#166534', '#4ade80', '#0e7490', '#22d3ee', '#1d4ed8', '#60a5fa', '#5b21b6', '#a78bfa', '#be185d', '#f472b6', '#78350f', '#d6a77a', '#14b8a6', '#bef264'];
    var WARNA_ORANG = ['#ef4444', '#3b82f6', '#22c55e', '#f97316', '#8b5cf6', '#ec4899', '#06b6d4', '#ca8a04'];
    var LATAR = [
        { id: 'putih', label: 'Putih' },
        { id: 'kotak', label: 'Kotak-kotak' },
        { id: 'titik', label: 'Titik' },
        { id: 'gelap', label: 'Gelap' }
    ];
    var ALAT = [
        ['geser', 'Geser', '<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6"/><path d="M11 11V3.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 11V5a1.5 1.5 0 0 1 3 0v8"/><path d="M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.4-2.6L3 14.5a1.6 1.6 0 0 1 2.4-2L8 15"/>'],
        ['pena', 'Pena', '<path d="m16 3 5 5L8 21l-5 1 1-5L16 3z"/><path d="m14 5 5 5"/>'],
        ['sorot', 'Sorot', '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'],
        ['hapus', 'Hapus', '<path d="m7 21-4-4a2 2 0 0 1 0-2.8l10-10a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8L12 21H7z"/><path d="m8 9 7 7"/>'],
        ['garis', 'Garis lurus', '<path d="M5 19 19 5"/>'],
        ['panah', 'Panah', '<path d="M5 19 19 5"/><path d="M9 5h10v10"/>'],
        ['persegi', 'Persegi', '<rect x="4" y="5" width="16" height="14" rx="2"/>'],
        ['elips', 'Elips', '<ellipse cx="12" cy="12" rx="9" ry="7"/>'],
        ['teks', 'Teks', '<path d="M5 6V4h14v2"/><path d="M12 4v16"/><path d="M9 20h6"/>'],
        ['pipet', 'Pipet warna (Pro)', '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3z"/>']
    ];
    var IK = {
        tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
        undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
        redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        minus: '<path d="M5 12h14"/>',
        fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
        unduh: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/>',
        kunci: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        sampah: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
        papan: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
        cek: '<path d="m5 12 4 4L19 6"/>',
        dot: '<path d="M12 6v.01M12 12v.01M12 18v.01"/>',
        bintang: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
        bagi: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
        hd: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15V9M7 12h3M10 15V9M13 15V9h2a3 3 0 0 1 0 6z"/>'
    };
    function ik(n, u) {
        u = u || 20;
        return '<svg class="pgm-ik" viewBox="0 0 24 24" width="' + u + '" height="' + u + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[n] + '</svg>';
    }
    function ikAlat(d, u) {
        u = u || 20;
        return '<svg class="pgm-ik" viewBox="0 0 24 24" width="' + u + '" height="' + u + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    }

    // ---------- util ----------
    function sayaId() { try { return userAktif && String(userAktif.id); } catch (e) { return null; } }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function acak() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
    function namaDari(id) {
        id = String(id);
        if (id === sayaId()) return 'Kamu';
        try { if (window.NgumpulGrupDasar && NgumpulGrupDasar.nama) { var n = NgumpulGrupDasar.nama(id); if (n) return n; } } catch (e) { }
        try { var p = getProfilChat(id); if (p && p.nama) return p.nama; } catch (e) { }
        try { if (window.NgumpulTeman) { var a = NgumpulTeman.alias(id); if (a) return a; NgumpulTeman.muatProfilRingan(id); var r = NgumpulTeman.profilDari(id); if (r && (r.displayName || r.username)) return r.displayName || r.username; } } catch (e) { }
        return 'Anggota';
    }
    function warnaOrang(id) {
        var h = 0, s = String(id);
        for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return WARNA_ORANG[h % WARNA_ORANG.length];
    }
    function isiAvatar(node, id) {
        node.replaceChildren();
        var foto = '';
        try { foto = ambilFotoProfilChat(id) || ''; } catch (e) { }
        if (foto) { var im = document.createElement('img'); im.src = foto; im.alt = ''; node.appendChild(im); return; }
        var n = namaDari(id);
        node.textContent = (n.trim().charAt(0) || '?').toUpperCase();
    }
    function toast(t) {
        var d = document.createElement('div');
        d.className = 'pgm-toast';
        d.textContent = t;
        d.setAttribute('role', 'status');
        document.body.appendChild(d);
        setTimeout(function () { d.classList.add('hilang'); }, 2400);
        setTimeout(function () { d.remove(); }, 2900);
    }

    // ---------- meta ----------
    function bacaMeta(id) {
        try { var m = JSON.parse(localStorage.getItem(KEY + id)); return m && m.id === id ? m : null; } catch (e) { return null; }
    }
    function tulisMeta(m) {
        try { localStorage.setItem(KEY + m.id, JSON.stringify(m)); return true; } catch (e) {
            if (m.thumb) { var c = Object.assign({}, m, { thumb: '' }); try { localStorage.setItem(KEY + m.id, JSON.stringify(c)); return true; } catch (e2) { } }
            return false;
        }
    }
    function bolehLihat(m, uid) { return !!m && m.peserta.indexOf(String(uid)) >= 0; }
    function bolehGambar(m, uid) {
        if (!m || !bolehLihat(m, uid)) return false;
        uid = String(uid);
        if (uid === String(m.pembuat)) return true;
        var a = m.akses || {};
        if (m.jenis === 'pribadi') return a.mode === 'berdua';
        return a.mode === 'semua' ? true : (a.ids || []).indexOf(uid) >= 0;
    }
    function labelAkses(m) {
        var a = m.akses || {};
        if (m.jenis === 'pribadi') return a.mode === 'berdua' ? 'Kalian berdua bisa menggambar' : 'Hanya pembuat yang menggambar';
        if (a.mode === 'semua') return 'Semua anggota bisa menggambar';
        return (a.ids || []).length + ' anggota terpilih bisa menggambar';
    }

    // ---------- IndexedDB ----------
    var dbJanji = null;
    function db() {
        if (dbJanji) return dbJanji;
        dbJanji = new Promise(function (ok, gagal) {
            var r = indexedDB.open(DB_NAMA, 1);
            r.onupgradeneeded = function () {
                var s = r.result.createObjectStore('ops', { keyPath: 'id' });
                s.createIndex('papan', 'papan');
            };
            r.onsuccess = function () { ok(r.result); };
            r.onerror = function () { gagal(r.error); };
        });
        return dbJanji;
    }
    function idbSemua(papanId) {
        return db().then(function (d) {
            return new Promise(function (ok, gagal) {
                var q = d.transaction('ops').objectStore('ops').index('papan').getAll(papanId);
                q.onsuccess = function () { ok(q.result || []); };
                q.onerror = function () { gagal(q.error); };
            });
        });
    }
    function idbTambah(op) {
        return db().then(function (d) {
            return new Promise(function (ok, gagal) {
                var t = d.transaction('ops', 'readwrite');
                t.objectStore('ops').put(op);
                t.oncomplete = function () { ok(); };
                t.onerror = function () { gagal(t.error); };
            });
        });
    }

    // ---------- BroadcastChannel ----------
    var bc = null;
    try { bc = new BroadcastChannel('ngumpul-papan'); } catch (e) { }
    function siar(pesan) {
        if (bc) try { bc.postMessage(pesan); } catch (e) { }
        netKirim(pesan);
    }

    // ---------- sambungan server (opsional) ----------
    // Kalau server punya /api/boards dan /ws/board, papan disimpan di server dan disiarkan lewat WebSocket.
    // Kalau tidak (404 atau server mati), semuanya tetap lokal seperti sebelumnya. Kontrak: docs/PAPAN_GAMBAR_API.md.
    // Pesan WebSocket sama persis dengan pesan BroadcastChannel (k: op, live, kursor, hadir, pergi, meta).
    var net = { ws: null, id: null, siap: false };
    var KIRIM_WS = { op: 1, live: 1, 'live-batal': 1, kursor: 1, hadir: 1, pergi: 1, meta: 1 };
    function auth() { return typeof NgumpulAuth !== 'undefined' ? NgumpulAuth : null; }
    function pakaiApi() { var a = auth(); return a && a.api ? a.api : null; }
    function apiPapan(path, opsi) {
        var f = pakaiApi();
        return f ? f(path, opsi) : Promise.reject(new Error('api tidak tersedia'));
    }
    function netKirim(pesan) {
        if (!net.ws || net.ws.readyState !== 1 || pesan.papan !== net.id || !KIRIM_WS[pesan.k]) return;
        try { net.ws.send(JSON.stringify(pesan)); } catch (e) { }
    }
    function netSambung(id) {
        netPutus();
        if (!auth() || !auth().bukaSocket) return;
        try {
            net.id = id;
            net.ws = auth().bukaSocket('board', id);
            net.ws.onmessage = function (ev) { try { terima(JSON.parse(ev.data)); } catch (e) { } };
            net.ws.onopen = function () { net.siap = true; };
            net.ws.onclose = function () { net.siap = false; };
        } catch (e) { net.ws = null; }
    }
    function netPutus() {
        if (net.ws) { try { net.ws.onclose = null; net.ws.close(); } catch (e) { } }
        net.ws = null; net.id = null; net.siap = false;
    }
    // Ambil meta dari server dan simpan ke cache lokal. Resolve ke meta, atau null kalau server tidak punya papan ini.
    function metaServer(id) {
        return apiPapan('boards/' + encodeURIComponent(id)).then(function (r) {
            var m = r && r.board;
            if (!m || !m.id) return null;
            var lama = bacaMeta(m.id);
            if (lama && lama.thumb && !m.thumb) m.thumb = lama.thumb;
            tulisMeta(m);
            return m;
        }).catch(function () { return null; });
    }
    function opsServer(id) {
        return apiPapan('boards/' + encodeURIComponent(id) + '/ops').then(function (r) { return (r && r.ops) || []; }).catch(function () { return []; });
    }

    // ---------- keadaan papan terbuka ----------
    var P = null; // papan aktif
    var el = {};
    var tsTerakhir = 0;
    function tsBaru() { tsTerakhir = Math.max(Date.now(), tsTerakhir + 1); return tsTerakhir; }

    // ---------- Alat Pro: izin, pengaturan, dan penggambar tambahan ----------
    // Goresan Pro hanyalah goresan biasa dengan bidang tambahan (br kuas, al opasitas, sm simetri, pr tekanan).
    // Penggambarnya sama untuk semua peserta, jadi teman yang gratis tetap melihat hasilnya persis;
    // yang dikunci hanya tombol alatnya.
    var FITUR_PRO = [
        ['stabilizer', 'Penstabil garis', 'Halus atau tali ala Krita, garis jadi mulus.'],
        ['tekanan', 'Tekanan stylus', 'Tebal garis mengikuti tekanan pena tablet.'],
        ['kuas', 'Jenis kuas dan opasitas', 'Kaligrafi, airbrush, dan opasitas bebas.'],
        ['warna', 'Roda warna dan pipet', 'Warna bebas, pipet dari kanvas, riwayat warna.'],
        ['simetri', 'Simetri cermin', 'Gambar otomatis terpantul (kiri-kanan, atas-bawah).'],
        ['unduhhd', 'Unduh HD transparan', 'PNG 3x lebih tajam tanpa latar.']
    ];
    var KUNCI_PRO = 'ngumpul_papan_pro_pref';
    var PRO_AWAL = { stab: 'mati', kuat: 50, tali: 40, kuas: 'biasa', opasitas: 100, simetri: 'mati', tekanan: true };
    function prefPro() {
        var o = {};
        try { o = JSON.parse(localStorage.getItem(KUNCI_PRO) || '{}') || {}; } catch (e) { }
        return Object.assign({}, PRO_AWAL, o);
    }
    function simpanPrefPro() { try { localStorage.setItem(KUNCI_PRO, JSON.stringify(P.pro)); } catch (e) { } }
    function premiumAku() { try { return !!(window.NgumpulPremium && NgumpulPremium.aktif()); } catch (e) { return false; } }
    // izin yang dibagikan pemilik papan: op terakhir bertipe 'pro' dari pembuat papan (uid dicap server dari token)
    function izinPro() {
        if (!P) return [];
        var terbaik = null;
        P.ops.forEach(function (o) {
            if (o.t === 'pro' && String(o.uid) === String(P.meta.pembuat) && (!terbaik || o.ts >= terbaik.ts)) terbaik = o;
        });
        return terbaik && Array.isArray(terbaik.fitur) ? terbaik.fitur : [];
    }
    function bolehPro(f) { return premiumAku() || izinPro().indexOf(f) >= 0; }
    function kunciPro() {
        toast(String(P && P.meta.pembuat) === sayaId()
            ? 'Alat Pro. Buka Premium di Pengaturan untuk memakainya.'
            : 'Alat Pro. Buka Premium, atau minta pemilik papan membagikannya.');
    }
    function hexRgb(h) { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    function rgbHex(r, g, b) { return '#' + [r, g, b].map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
    function hsvRgb(h, s, v) {
        var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
        return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
    }
    var spritAir = {};
    function spritAirbrush(warna, r) {
        var k = warna + '|' + Math.round(r), s = spritAir[k];
        if (s) return s;
        var uk = Math.max(4, Math.ceil(r * 2 * Q));
        s = document.createElement('canvas'); s.width = s.height = uk;
        var c = s.getContext('2d'), rgb = hexRgb(warna), g = c.createRadialGradient(uk / 2, uk / 2, 0, uk / 2, uk / 2, uk / 2);
        g.addColorStop(0, 'rgba(' + rgb.join(',') + ',0.24)');
        g.addColorStop(1, 'rgba(' + rgb.join(',') + ',0)');
        c.fillStyle = g; c.fillRect(0, 0, uk, uk);
        var n = Object.keys(spritAir); if (n.length > 40) delete spritAir[n[0]];
        return (spritAir[k] = s);
    }
    var SIM_OK = { s: 1, l: 1, a: 1, r: 1, o: 1 };

    // ---------- gambar op ----------
    function gambarOp(c, o) {
        gambarOp1(c, o);
        if (!o.sm || !SIM_OK[o.t]) return;
        if (o.sm === 'h' || o.sm === 'hv') { c.save(); c.translate(BW, 0); c.scale(-1, 1); gambarOp1(c, o); c.restore(); }
        if (o.sm === 'v' || o.sm === 'hv') { c.save(); c.translate(0, BH); c.scale(1, -1); gambarOp1(c, o); c.restore(); }
        if (o.sm === 'hv') { c.save(); c.translate(BW, BH); c.scale(-1, -1); gambarOp1(c, o); c.restore(); }
    }
    function gambarOp1(c, o) {
        c.save();
        c.lineCap = 'round';
        c.lineJoin = 'round';
        if (o.t === 's') {
            var p = o.p;
            if (!p || !p.length) { c.restore(); return; }
            if (o.al && !o.e) c.globalAlpha = Math.max(0.05, Math.min(1, o.al));
            if (o.br === 'kaligrafi' && !o.e && !o.h) {
                var hx = Math.cos(-Math.PI / 4) * o.w * 0.6, hy = Math.sin(-Math.PI / 4) * o.w * 0.6;
                c.fillStyle = o.c; c.strokeStyle = o.c; c.lineWidth = 1;
                var ruas = function (x0, y0, x1, y1) {
                    c.beginPath(); c.moveTo(x0 - hx, y0 - hy); c.lineTo(x1 - hx, y1 - hy); c.lineTo(x1 + hx, y1 + hy); c.lineTo(x0 + hx, y0 + hy); c.closePath(); c.fill(); c.stroke();
                };
                if (p.length === 1) ruas(p[0][0], p[0][1], p[0][0] + 0.01, p[0][1]);
                for (var k = 1; k < p.length; k++) ruas(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1]);
                c.restore(); return;
            }
            if (o.br === 'airbrush' && !o.e && !o.h) {
                var rr = Math.max(3, o.w * 1.3), sp = spritAirbrush(o.c, rr), langkah = Math.max(1.2, rr * 0.2);
                var cap = c.globalAlpha;
                c.globalAlpha = cap;
                var stempel = function (x, y) { c.drawImage(sp, x - rr, y - rr, rr * 2, rr * 2); };
                stempel(p[0][0], p[0][1]);
                for (var m = 1; m < p.length; m++) {
                    var ax = p[m - 1][0], ay = p[m - 1][1], bx = p[m][0], by = p[m][1], dd = Math.hypot(bx - ax, by - ay), nn = Math.min(400, Math.ceil(dd / langkah));
                    for (var q = 1; q <= nn; q++) stempel(ax + (bx - ax) * q / nn, ay + (by - ay) * q / nn);
                }
                c.restore(); return;
            }
            c.lineWidth = o.w;
            if (o.e) { c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; }
            else { c.strokeStyle = o.c; if (o.h) { c.globalAlpha = 0.4; c.lineCap = 'butt'; } }
            if (o.pr && p.length > 1) {
                var n = p.length;
                var tengah = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
                for (var j = 0; j < n; j++) {
                    var dari = j === 0 ? p[0] : tengah(p[j - 1], p[j]), ke = j === n - 1 ? p[n - 1] : tengah(p[j], p[j + 1]);
                    c.lineWidth = Math.max(0.5, o.w * (0.25 + 0.75 * (p[j][2] == null ? 0.5 : p[j][2])));
                    c.beginPath(); c.moveTo(dari[0], dari[1]); c.quadraticCurveTo(p[j][0], p[j][1], ke[0], ke[1]); c.stroke();
                }
                c.restore(); return;
            }
            c.beginPath();
            c.moveTo(p[0][0], p[0][1]);
            if (p.length === 1) c.lineTo(p[0][0] + 0.01, p[0][1]);
            else {
                for (var i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
                c.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
            }
            c.stroke();
        } else if (o.t === 'l' || o.t === 'a') {
            c.lineWidth = o.w; c.strokeStyle = o.c; c.fillStyle = o.c;
            c.beginPath(); c.moveTo(o.x1, o.y1); c.lineTo(o.x2, o.y2); c.stroke();
            if (o.t === 'a') {
                var ang = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), kp = Math.max(14, o.w * 3.4);
                c.beginPath();
                c.moveTo(o.x2, o.y2);
                c.lineTo(o.x2 - kp * Math.cos(ang - 0.45), o.y2 - kp * Math.sin(ang - 0.45));
                c.lineTo(o.x2 - kp * Math.cos(ang + 0.45), o.y2 - kp * Math.sin(ang + 0.45));
                c.closePath(); c.fill();
            }
        } else if (o.t === 'r' || o.t === 'o') {
            c.lineWidth = o.w; c.strokeStyle = o.c; c.fillStyle = o.c;
            var x = Math.min(o.x1, o.x2), y = Math.min(o.y1, o.y2), w = Math.abs(o.x2 - o.x1), h = Math.abs(o.y2 - o.y1);
            c.beginPath();
            if (o.t === 'r') { if (c.roundRect) c.roundRect(x, y, w, h, Math.min(10, w / 4, h / 4)); else c.rect(x, y, w, h); }
            else c.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
            if (o.f) { c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1; }
            c.stroke();
        } else if (o.t === 't') {
            c.fillStyle = o.c;
            c.font = '600 ' + o.s + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
            c.textBaseline = 'top';
            String(o.txt || '').split('\n').forEach(function (b, i) { c.fillText(b, o.x, o.y + i * o.s * 1.25); });
        }
        c.restore();
    }

    // ---------- turunan dari daftar op ----------
    function hitungTampil() {
        var ops = P.ops, m = P.meta;
        var urut = ops.slice().sort(function (a, b) { return a.ts - b.ts || (a.id < b.id ? -1 : 1); });
        var byId = {};
        urut.forEach(function (o) { byId[o.id] = o; });
        var tomb = {}, lastClear = 0;
        urut.forEach(function (o) {
            if (o.t === 'x') {
                var t = byId[o.ref];
                if (t && (String(o.uid) === String(t.uid) || String(o.uid) === String(m.pembuat)) && bolehLihat(m, o.uid)) tomb[o.ref] = true;
            } else if (o.t === 'c') {
                if (String(o.uid) === String(m.pembuat)) lastClear = Math.max(lastClear, o.ts);
            }
        });
        return urut.filter(function (o) {
            return o.t !== 'x' && o.t !== 'c' && o.t !== 'pro' && !tomb[o.id] && o.ts > lastClear && bolehLihat(m, o.uid);
        });
    }
    function bangunLayer() {
        P.lc.setTransform(1, 0, 0, 1, 0, 0);
        P.lc.clearRect(0, 0, P.layer.width, P.layer.height);
        P.lc.setTransform(Q, 0, 0, Q, 0, 0);
        P.tampil = hitungTampil();
        P.tampil.forEach(function (o) { gambarOp(P.lc, o); });
        P.kotor = false;
    }

    function gambarLatar(c, latar) {
        c.save();
        if (latar === 'gelap') c.fillStyle = '#1f242c'; else c.fillStyle = '#ffffff';
        c.fillRect(0, 0, BW, BH);
        if (latar === 'kotak') {
            c.strokeStyle = 'rgba(100,116,139,.22)'; c.lineWidth = 1; c.beginPath();
            for (var x = 0; x <= BW; x += 40) { c.moveTo(x + .5, 0); c.lineTo(x + .5, BH); }
            for (var y = 0; y <= BH; y += 40) { c.moveTo(0, y + .5); c.lineTo(BW, y + .5); }
            c.stroke();
        } else if (latar === 'titik' || latar === 'gelap') {
            c.fillStyle = latar === 'gelap' ? 'rgba(255,255,255,.12)' : 'rgba(100,116,139,.35)';
            for (var xx = 20; xx < BW; xx += 40) for (var yy = 20; yy < BH; yy += 40) { c.beginPath(); c.arc(xx, yy, 1.8, 0, 6.3); c.fill(); }
        }
        c.restore();
    }

    function jadwal() {
        if (!P || P.raf) return;
        P.raf = requestAnimationFrame(function () { if (P) { P.raf = 0; render(); } });
    }
    function render() {
        if (!P) return;
        if (P.kotor) bangunLayer();
        var c = el.kvs.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, el.kvs.width, el.kvs.height);
        var d = P.dpr, v = P.view;
        c.setTransform(v.s * d, 0, 0, v.s * d, v.tx * d, v.ty * d);
        c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 18 / v.s;
        c.fillStyle = '#fff'; c.fillRect(0, 0, BW, BH);
        c.shadowColor = 'transparent';
        gambarLatar(c, P.meta.latar);
        var layerPakai = P.layer;
        var a = P.aktif;
        if (a && a.e) {
            if (!P.tmp) { P.tmp = document.createElement('canvas'); P.tmp.width = P.layer.width; P.tmp.height = P.layer.height; P.tc = P.tmp.getContext('2d'); }
            P.tc.setTransform(1, 0, 0, 1, 0, 0); P.tc.clearRect(0, 0, P.tmp.width, P.tmp.height);
            P.tc.drawImage(P.layer, 0, 0);
            P.tc.setTransform(Q, 0, 0, Q, 0, 0);
            gambarOp(P.tc, a);
            layerPakai = P.tmp;
        }
        c.drawImage(layerPakai, 0, 0, BW, BH);
        if (a && !a.e) gambarOp(c, a);
        if (a && a.t === 's' && P.pro.stab === 'tali' && P.stabPos && P.stabRaw && bolehPro('stabilizer')) {
            c.save();
            c.strokeStyle = 'rgba(8,145,178,.85)'; c.fillStyle = 'rgba(8,145,178,.85)'; c.lineWidth = 1.5 / v.s; c.setLineDash([5 / v.s, 4 / v.s]);
            c.beginPath(); c.moveTo(P.stabPos.x, P.stabPos.y); c.lineTo(P.stabRaw.x, P.stabRaw.y); c.stroke();
            c.setLineDash([]); c.beginPath(); c.arc(P.stabRaw.x, P.stabRaw.y, 3.5 / v.s, 0, 6.3); c.fill();
            c.restore();
        }
        P.remote.forEach(function (r) { if (r.op && !r.op.e) gambarOp(c, r.op); });
        el.zoomLabel.textContent = Math.round(v.s * 100) + '%';
        posisiKursor();
    }

    // ---------- tampilan ----------
    function bangunDom() {
        if (el.root) return;
        var r = document.createElement('div');
        r.className = 'pgm';
        r.id = 'papan-gambar';
        r.hidden = true;
        r.setAttribute('role', 'dialog');
        r.setAttribute('aria-modal', 'true');
        r.innerHTML =
            '<header class="pgm-atas">' +
            '<button type="button" class="pgm-tbl" data-p="tutup" title="Tutup (Esc)" aria-label="Tutup papan">' + ik('tutup') + '</button>' +
            '<div class="pgm-judul"><strong class="pgm-nama"></strong><small class="pgm-sub"></small></div>' +
            '<div class="pgm-hadir" aria-label="Peserta"></div>' +
            '<div class="pgm-aksi">' +
            '<button type="button" class="pgm-tbl" data-p="undo" title="Urungkan (Ctrl+Z)" aria-label="Urungkan">' + ik('undo') + '</button>' +
            '<button type="button" class="pgm-tbl" data-p="redo" title="Ulangi (Ctrl+Y)" aria-label="Ulangi">' + ik('redo') + '</button>' +
            '<button type="button" class="pgm-tbl" data-p="menu" title="Lainnya" aria-label="Menu papan" aria-haspopup="menu">' + ik('dot') + '</button>' +
            '</div>' +
            '<div class="pgm-menu" hidden role="menu">' +
            '<button type="button" role="menuitem" data-p="unduh">' + ik('unduh', 18) + 'Unduh sebagai gambar</button>' +
            '<button type="button" role="menuitem" data-p="unduhhd">' + ik('hd', 18) + 'Unduh HD transparan (Pro)</button>' +
            '<button type="button" role="menuitem" data-p="akses" data-pemilik>' + ik('kunci', 18) + 'Atur siapa yang boleh menggambar</button>' +
            '<button type="button" role="menuitem" data-p="bagipro" data-pemilik>' + ik('bagi', 18) + 'Bagikan alat Pro ke peserta</button>' +
            '<button type="button" role="menuitem" data-p="bersih" data-pemilik class="bahaya">' + ik('sampah', 18) + 'Bersihkan papan</button>' +
            '</div>' +
            '</header>' +
            '<div class="pgm-badan">' +
            '<nav class="pgm-alat" aria-label="Alat papan">' +
            ALAT.map(function (a) { return '<button type="button" class="pgm-alat-tbl" data-alat="' + a[0] + '" title="' + a[1] + '" aria-label="' + a[1] + '">' + ikAlat(a[2], 22) + '</button>'; }).join('') +
            '</nav>' +
            '<div class="pgm-stage"><canvas class="pgm-kvs"></canvas><div class="pgm-kursor-lapis"></div><div class="pgm-lihat" hidden>' + ik('kunci', 16) + '<span>Hanya lihat · kamu tidak punya izin menggambar</span></div>' +
            '<button type="button" class="pgm-radial-pemicu" title="Palet cepat (klik kanan)" aria-label="Buka palet cepat" aria-haspopup="menu">' + ik('papan', 22) + '</button>' +
            '<div class="pgm-zoom"><button type="button" data-p="zoom-" aria-label="Perkecil">' + ik('minus', 16) + '</button><span class="pgm-zoom-label">100%</span><button type="button" data-p="zoom+" aria-label="Perbesar">' + ik('plus', 16) + '</button><button type="button" data-p="fit" aria-label="Pas layar" title="Pas layar">' + ik('fit', 16) + '</button></div>' +
            '</div></div>' +
            '<div class="pgm-opsi"></div>';
        document.body.appendChild(r);
        el.root = r;
        el.kvs = r.querySelector('.pgm-kvs');
        el.stage = r.querySelector('.pgm-stage');
        el.kursor = r.querySelector('.pgm-kursor-lapis');
        el.lihat = r.querySelector('.pgm-lihat');
        el.zoomLabel = r.querySelector('.pgm-zoom-label');
        el.opsi = r.querySelector('.pgm-opsi');
        el.hadir = r.querySelector('.pgm-hadir');
        el.menu = r.querySelector('.pgm-menu');
        el.undo = r.querySelector('[data-p="undo"]');
        el.redo = r.querySelector('[data-p="redo"]');

        r.addEventListener('click', function (e) {
            var b = e.target.closest('[data-p]');
            if (b) { aksi(b.getAttribute('data-p')); return; }
            var a = e.target.closest('[data-alat]');
            if (a) { pilihAlat(a.getAttribute('data-alat')); return; }
            if (!e.target.closest('.pgm-menu')) el.menu.hidden = true;
        });
        el.kvs.addEventListener('contextmenu', function (e) { e.preventDefault(); bukaRadial(e.clientX, e.clientY); });
        el.radialTbl = r.querySelector('.pgm-radial-pemicu');
        el.radialTbl.addEventListener('click', function () {
            var rc = el.radialTbl.getBoundingClientRect();
            bukaRadial(rc.left + rc.width / 2, rc.top + rc.height / 2);
        });
        el.kvs.addEventListener('pointerdown', tekan);
        el.kvs.addEventListener('pointermove', geser);
        el.kvs.addEventListener('pointerup', lepas);
        el.kvs.addEventListener('pointercancel', lepas);
        el.kvs.addEventListener('pointerleave', function () { siarKursor(null); });
        el.kvs.addEventListener('wheel', function (e) {
            if (!P) return;
            e.preventDefault();
            var rc = el.kvs.getBoundingClientRect();
            zoomDi(e.clientX - rc.left, e.clientY - rc.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
        }, { passive: false });
        if (window.ResizeObserver) new ResizeObserver(function () { if (P) ukuranKanvas(); }).observe(el.stage);
        window.addEventListener('resize', function () { if (P) ukuranKanvas(); });
        document.addEventListener('keydown', function (e) {
            if (!P) return;
            var ketik = /^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '');
            if (e.key === 'Escape') {
                if (window.NgumpulRadial && NgumpulRadial.terbuka()) return;
                e.preventDefault(); e.stopPropagation();
                if (P.roda) { tutupRoda(); return; }
                if (!el.menu.hidden) { el.menu.hidden = true; return; }
                if (ketik) { e.target.blur(); return; }
                tutup(); return;
            }
            if (ketik) return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
            else if (e.key === ' ') { P.spasi = true; e.preventDefault(); }
        }, true);
        document.addEventListener('keyup', function (e) { if (P && e.key === ' ') P.spasi = false; });
        window.addEventListener('pagehide', function () { if (P) siar({ k: 'pergi', papan: P.meta.id, uid: sayaId() }); });
    }

    function ukuranKanvas() {
        var rc = el.stage.getBoundingClientRect();
        P.dpr = Math.min(window.devicePixelRatio || 1, 2);
        el.kvs.style.width = rc.width + 'px';
        el.kvs.style.height = rc.height + 'px';
        el.kvs.width = Math.max(1, Math.round(rc.width * P.dpr));
        el.kvs.height = Math.max(1, Math.round(rc.height * P.dpr));
        if (!P.sudahFit) { fit(); P.sudahFit = true; }
        jadwal();
    }
    function fit() {
        var rc = el.stage.getBoundingClientRect();
        var s = Math.min((rc.width - 32) / BW, (rc.height - 32) / BH);
        s = Math.max(0.05, s);
        P.view = { s: s, tx: (rc.width - BW * s) / 2, ty: (rc.height - BH * s) / 2 };
        jadwal();
    }
    function zoomDi(cx, cy, f) {
        var v = P.view, ns = Math.max(0.1, Math.min(6, v.s * f));
        f = ns / v.s;
        v.tx = cx - (cx - v.tx) * f; v.ty = cy - (cy - v.ty) * f; v.s = ns;
        jadwal();
    }
    function titikBoard(e) {
        var rc = el.kvs.getBoundingClientRect();
        var x = e.clientX - rc.left, y = e.clientY - rc.top;
        return { x: (x - P.view.tx) / P.view.s, y: (y - P.view.ty) / P.view.s, cx: x, cy: y };
    }

    // ---------- opsi (palet, ukuran) ----------
    function bisa() { return P && bolehGambar(P.meta, sayaId()); }

    // ---------- panel Alat Pro ----------
    function chipPro(fitur, atribut, label, aktif) {
        var kunci = !bolehPro(fitur);
        return '<button type="button" class="pgm-chip pgm-chip-kecil' + (aktif && !kunci ? ' aktif' : '') + (kunci ? ' terkunci' : '') + '" ' + atribut +
            (kunci ? ' data-kunci="' + fitur + '" aria-disabled="true" title="Alat Pro"' : '') + '>' + (kunci ? ik('kunci', 13) : '') + label + '</button>';
    }
    // warna yang pernah dipakai di luar palet bawaan (dari roda warna, pipet, atau pemilih warna)
    function riwayatKustom() {
        var a = [];
        try { a = JSON.parse(localStorage.getItem(KUNCI_WARNA) || '[]'); } catch (e) { }
        if (!Array.isArray(a)) return [];
        return a.filter(function (w) { return typeof w === 'string' && /^#[0-9a-f]{6}$/i.test(w) && WARNA.indexOf(w.toLowerCase()) < 0; }).slice(0, 8);
    }
    function htmlPro(t) {
        var pr = P.pro, bebas = t === 'pena' || t === 'sorot' || t === 'hapus';
        var buka = P.proBuka;
        var h = '<div class="pgm-pro-kepala"><button type="button" class="pgm-chip pgm-chip-kecil' + (buka ? ' aktif' : '') + '" data-pro-buka aria-expanded="' + buka + '">' + ik('bintang', 14) + 'Alat Pro' + (premiumAku() ? '' : (izinPro().length ? ' · dibagikan' : '')) + '</button></div>';
        if (!buka) return h;
        h += '<div class="pgm-pro">';
        if (bebas) {
            h += '<div class="pgm-pro-grup"><b>Penstabil</b><div class="pgm-pro-isi">' +
                chipPro('stabilizer', 'data-stab="mati"', 'Mati', pr.stab === 'mati') + chipPro('stabilizer', 'data-stab="halus"', 'Halus', pr.stab === 'halus') + chipPro('stabilizer', 'data-stab="tali"', 'Tali', pr.stab === 'tali') + '</div>';
            if (pr.stab !== 'mati' && bolehPro('stabilizer'))
                h += '<div class="pgm-pro-isi"><span>' + (pr.stab === 'halus' ? 'Kekuatan' : 'Panjang tali') + '</span><input type="range" ' + (pr.stab === 'halus' ? 'min="0" max="100" value="' + pr.kuat + '" data-stab-nilai="kuat"' : 'min="10" max="160" value="' + pr.tali + '" data-stab-nilai="tali"') + ' aria-label="Pengaturan penstabil"></div>';
            h += '</div>';
        }
        if (t === 'pena') {
            h += '<div class="pgm-pro-grup"><b>Kuas</b><div class="pgm-pro-isi">' +
                chipPro('kuas', 'data-kuas="biasa"', 'Biasa', pr.kuas === 'biasa') + chipPro('kuas', 'data-kuas="kaligrafi"', 'Kaligrafi', pr.kuas === 'kaligrafi') + chipPro('kuas', 'data-kuas="airbrush"', 'Airbrush', pr.kuas === 'airbrush') + '</div>' +
                '<div class="pgm-pro-isi"><span>Opasitas</span><input type="range" min="10" max="100" value="' + pr.opasitas + '" data-opasitas aria-label="Opasitas"' + (bolehPro('kuas') ? '' : ' disabled') + '></div></div>';
            h += '<div class="pgm-pro-grup"><b>Stylus</b><div class="pgm-pro-isi">' + chipPro('tekanan', 'data-tekan', 'Tekanan pena ' + (pr.tekanan ? 'aktif' : 'mati'), pr.tekanan) + '</div></div>';
        }
        h += '<div class="pgm-pro-grup"><b>Simetri</b><div class="pgm-pro-isi">' +
            [['mati', 'Mati'], ['h', 'Kiri-kanan'], ['v', 'Atas-bawah'], ['hv', 'Empat arah']].map(function (x) { return chipPro('simetri', 'data-sim="' + x[0] + '"', x[1], pr.simetri === x[0]); }).join('') + '</div></div>';
        h += '<div class="pgm-pro-grup"><b>Warna</b><div class="pgm-pro-isi">' + chipPro('warna', 'data-roda', 'Roda warna', false) + chipPro('warna', 'data-pipet', 'Pipet', false) + '</div>' +
            (riwayatKustom().length ? '<div class="pgm-pro-isi"><span>Riwayat</span></div>' : '') + '<div class="pgm-palet pgm-riwayat">' + riwayatKustom().map(function (w) { return '<button type="button" class="pgm-warna' + (w.toLowerCase() === String(P.warna).toLowerCase() ? ' aktif' : '') + '" data-warna="' + w + '" style="--w:' + w + '" aria-label="Warna ' + w + '"></button>'; }).join('') + '</div></div>';
        return h + '</div>';
    }
    function pasangPro() {
        var o = el.opsi, pr = P.pro;
        var ulang = function () { simpanPrefPro(); gambarOpsi(); };
        var b = o.querySelector('[data-pro-buka]');
        if (b) b.onclick = function () { P.proBuka = !P.proBuka; gambarOpsi(); };
        o.querySelectorAll('[data-kunci]').forEach(function (x) { x.onclick = function (e) { e.preventDefault(); e.stopPropagation(); kunciPro(); }; });
        o.querySelectorAll('[data-stab]:not([data-kunci])').forEach(function (x) { x.onclick = function () { pr.stab = x.getAttribute('data-stab'); ulang(); }; });
        var sn = o.querySelector('[data-stab-nilai]');
        if (sn) sn.oninput = function () { pr[sn.getAttribute('data-stab-nilai')] = Number(sn.value); simpanPrefPro(); };
        o.querySelectorAll('[data-kuas]:not([data-kunci])').forEach(function (x) { x.onclick = function () { pr.kuas = x.getAttribute('data-kuas'); ulang(); }; });
        var op = o.querySelector('[data-opasitas]');
        if (op) op.oninput = function () { pr.opasitas = Number(op.value); simpanPrefPro(); };
        var tk = o.querySelector('[data-tekan]:not([data-kunci])');
        if (tk) tk.onclick = function () { pr.tekanan = !pr.tekanan; ulang(); };
        o.querySelectorAll('[data-sim]:not([data-kunci])').forEach(function (x) { x.onclick = function () { pr.simetri = x.getAttribute('data-sim'); ulang(); }; });
        var ro = o.querySelector('[data-roda]:not([data-kunci])');
        if (ro) ro.onclick = function () { P.roda ? tutupRoda() : bukaRoda(); };
        var pp = o.querySelector('[data-pipet]:not([data-kunci])');
        if (pp) pp.onclick = function () { pilihAlat('pipet'); };
    }
    function tutupRoda() { if (P && P.roda) { P.roda.remove(); P.roda = null; } }
    function bukaRoda() {
        tutupRoda();
        var d = document.createElement('div');
        d.className = 'pgm-roda';
        d.innerHTML = '<canvas width="160" height="160" aria-label="Roda warna"></canvas><label class="pgm-roda-terang"><span>Terang</span><input type="range" min="8" max="100" value="100" aria-label="Kecerahan"></label>' +
            '<div class="pgm-roda-pra"><i></i><span></span><button type="button" class="pgm-chip pgm-chip-kecil" data-roda-tutup>Selesai</button></div>';
        el.root.appendChild(d);
        P.roda = d;
        var cv = d.querySelector('canvas'), cx = cv.getContext('2d'), rg = d.querySelector('input'), pra = d.querySelector('.pgm-roda-pra i'), tk = d.querySelector('.pgm-roda-pra span');
        var rgbAwal = hexRgb(P.warna), mx = Math.max.apply(null, rgbAwal) / 255, mn = Math.min.apply(null, rgbAwal) / 255;
        var h = 0, sat = mx ? (mx - mn) / mx : 0, v = Math.max(0.08, mx || 1);
        (function () {
            var r = rgbAwal[0] / 255, g = rgbAwal[1] / 255, b = rgbAwal[2] / 255, dl = mx - mn;
            if (dl) h = mx === r ? 60 * (((g - b) / dl) % 6) : mx === g ? 60 * ((b - r) / dl + 2) : 60 * ((r - g) / dl + 4);
            if (h < 0) h += 360;
        })();
        rg.value = Math.round(v * 100);
        function warnaSkrg() { var c = hsvRgb(h, sat, v); return rgbHex(c[0], c[1], c[2]); }
        function lukis() {
            var im = cx.createImageData(160, 160);
            for (var y = 0; y < 160; y++) for (var x = 0; x < 160; x++) {
                var dx = x - 80, dy = y - 80, r = Math.hypot(dx, dy), i = (y * 160 + x) * 4;
                if (r > 78) { im.data[i + 3] = 0; continue; }
                var hh = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, c = hsvRgb(hh, r / 78, v);
                im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
            }
            cx.putImageData(im, 0, 0);
            var mr = sat * 78, ma = h * Math.PI / 180;
            cx.beginPath(); cx.arc(80 + Math.cos(ma) * mr, 80 + Math.sin(ma) * mr, 6, 0, 6.3);
            cx.lineWidth = 2; cx.strokeStyle = '#fff'; cx.stroke(); cx.lineWidth = 1; cx.strokeStyle = '#000'; cx.stroke();
        }
        function terapkan() { var w = warnaSkrg(); P.warna = w; pra.style.background = w; tk.textContent = w; var ct = el.opsi.querySelector('.pgm-contoh'); if (ct) ct.style.setProperty('--w', w); lukis(); }
        function dari(e) {
            var rc = cv.getBoundingClientRect(), dx = (e.clientX - rc.left) * 160 / rc.width - 80, dy = (e.clientY - rc.top) * 160 / rc.height - 80;
            h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360; sat = Math.min(1, Math.hypot(dx, dy) / 78); terapkan();
        }
        var tarik = false;
        cv.onpointerdown = function (e) { tarik = true; cv.setPointerCapture(e.pointerId); dari(e); };
        cv.onpointermove = function (e) { if (tarik) dari(e); };
        cv.onpointerup = function () { if (tarik) { tarik = false; ingatWarna(warnaSkrg()); } };
        rg.oninput = function () { v = Number(rg.value) / 100; terapkan(); };
        rg.onchange = function () { ingatWarna(warnaSkrg()); };
        d.querySelector('[data-roda-tutup]').onclick = function () { tutupRoda(); gambarOpsi(); };
        terapkan();
    }

    function gambarOpsi() {
        var t = P.alat;
        var h = '';
        if (!bisa()) { el.opsi.innerHTML = '<div class="pgm-baris pgm-redup">Kamu bisa melihat dan menggeser/zoom papan. Pemilik papan bisa memberimu izin menggambar.</div>'; return; }
        if (t === 'geser') {
            h = '<div class="pgm-baris pgm-redup">Seret papan untuk menggeser · roda mouse / cubit untuk zoom · tahan Spasi untuk menggeser sementara</div>';
        } else if (t === 'pipet') {
            h = '<div class="pgm-baris pgm-redup">Klik bagian papan untuk mengambil warnanya.</div>';
        } else {
            var pakaiWarna = t !== 'hapus';
            if (pakaiWarna) h += '<div class="pgm-palet">' + WARNA.map(function (w) {
                return '<button type="button" class="pgm-warna' + (w === P.warna ? ' aktif' : '') + '" data-warna="' + w + '" style="--w:' + w + '" aria-label="Warna ' + w + '"></button>';
            }).join('') + '</div>';
            h += '<div class="pgm-baris"><span>' + (t === 'teks' ? 'Ukuran' : 'Tebal') + '</span><input type="range" min="1" max="40" value="' + P.ukuran + '" data-ukuran aria-label="Ukuran">' +
                '<i class="pgm-contoh" style="--u:' + Math.max(3, P.ukuran) + 'px;--w:' + (pakaiWarna ? P.warna : '#94a3b8') + '"></i>' +
                ((t === 'persegi' || t === 'elips') ? '<button type="button" class="pgm-chip' + (P.isi ? ' aktif' : '') + '" data-isi>Isi warna</button>' : '') +
                '</div>';
        }
        if (t !== 'geser' && t !== 'teks' && t !== 'pipet') h += htmlPro(t);
        el.opsi.innerHTML = h;
        el.root.querySelectorAll('[data-alat="pipet"]').forEach(function (b) { b.classList.toggle('terkunci', !bolehPro('warna')); });
        pasangPro();
        el.opsi.querySelectorAll('[data-warna]').forEach(function (b) {
            b.onclick = function () { P.warna = b.getAttribute('data-warna'); gambarOpsi(); };
        });
        var bebas = el.opsi.querySelector('[data-warna-bebas]');
        if (bebas) {
            bebas.oninput = function () { P.warna = bebas.value; var c = el.opsi.querySelector('.pgm-contoh'); if (c) c.style.setProperty('--w', bebas.value); };
            bebas.onchange = function () { P.warna = bebas.value; gambarOpsi(); };
        }
        var ur = el.opsi.querySelector('[data-ukuran]');
        if (ur) ur.oninput = function () { P.ukuran = Number(ur.value); var c = el.opsi.querySelector('.pgm-contoh'); if (c) c.style.setProperty('--u', Math.max(3, P.ukuran) + 'px'); };
        var isi = el.opsi.querySelector('[data-isi]');
        if (isi) isi.onclick = function () { P.isi = !P.isi; gambarOpsi(); };
    }

    // ---------- menu radial (klik kanan atau tombol bulat di kanvas) ----------
    var KUNCI_WARNA = 'ngumpul_papan_warna_terakhir';
    function warnaTerakhir() {
        var a = [];
        try { a = JSON.parse(localStorage.getItem(KUNCI_WARNA) || '[]'); } catch (e) { }
        if (!Array.isArray(a)) a = [];
        a = a.filter(function (w) { return typeof w === 'string' && /^#[0-9a-f]{6}$/i.test(w); });
        WARNA.forEach(function (w) { if (a.length < 8 && a.indexOf(w) < 0) a.push(w); });
        return a.slice(0, 8);
    }
    function ingatWarna(w) {
        var a = warnaTerakhir().filter(function (x) { return x.toLowerCase() !== String(w).toLowerCase(); });
        a.unshift(w);
        try { localStorage.setItem(KUNCI_WARNA, JSON.stringify(a.slice(0, 8))); } catch (e) { }
    }
    var ALAT_RADIAL = ['pena', 'sorot', 'hapus', 'teks', 'persegi', 'panah'];
    function bukaRadial(x, y) {
        if (!P || !window.NgumpulRadial || !bisa()) return;
        if (P.editTeks) selesaiTeks(true);
        var dalam = ALAT_RADIAL.map(function (id) {
            var a = ALAT.filter(function (t) { return t[0] === id; })[0];
            return { id: id, label: a[1], html: ikAlat(a[2], 22), aktif: P.alat === id };
        });
        dalam.push({ id: '_undo', label: 'Urungkan', html: ik('undo', 22) });
        var luar = warnaTerakhir().map(function (w) { return { id: '_w' + w, label: w, warna: w, aktif: w.toLowerCase() === String(P.warna).toLowerCase() }; });
        var segarkanPusat = function (b) {
            b.innerHTML = '<i></i>';
            var i = b.firstChild;
            i.style.setProperty('--u', Math.min(44, Math.max(4, P.ukuran)) + 'px');
            i.style.setProperty('--w', P.warna);
            b.title = 'Tebal ' + P.ukuran + ' · putar roda mouse untuk mengubah';
        };
        NgumpulRadial.buka({
            x: x, y: y, wadah: el.stage, induk: el.root,
            cincin: [dalam, luar],
            tengah: segarkanPusat,
            saatRoda: function (arah, tgh) {
                P.ukuran = Math.min(40, Math.max(1, P.ukuran + arah * 2));
                segarkanPusat(tgh);
            },
            saatTutup: function () { if (P) gambarOpsi(); },
            saatPilih: function (it) {
                if (it.id === '_undo') { undo(); return; }
                if (it.id.indexOf('_w') === 0) {
                    P.warna = it.warna;
                    if (P.alat === 'geser' || P.alat === 'hapus') pilihAlat('pena'); else gambarOpsi();
                    return;
                }
                pilihAlat(it.id);
            }
        });
    }
    function pilihAlat(a) {
        if (P.editTeks) selesaiTeks(true);
        if (a === 'pipet' && !bolehPro('warna')) { kunciPro(); a = P.alat === 'pipet' ? 'pena' : P.alat; }
        P.alat = a;
        el.root.querySelectorAll('[data-alat]').forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-alat') === a); });
        el.kvs.style.cursor = a === 'geser' ? 'grab' : (a === 'teks' ? 'text' : 'crosshair');
        gambarOpsi();
    }
    function segarkanIzin() {
        var boleh = bisa();
        el.root.classList.toggle('pgm-lihat-saja', !boleh);
        el.lihat.hidden = boleh;
        if (el.radialTbl) el.radialTbl.hidden = !boleh;
        el.root.querySelectorAll('[data-alat]').forEach(function (b) {
            b.disabled = !boleh && b.getAttribute('data-alat') !== 'geser';
        });
        el.root.querySelectorAll('[data-pemilik]').forEach(function (b) { b.hidden = String(P.meta.pembuat) !== sayaId(); });
        if (!boleh && P.alat !== 'geser') P.alat = 'geser';
        pilihAlat(P.alat);
        segarkanTombolUndo();
        el.root.querySelector('.pgm-nama').textContent = P.meta.nama;
        el.root.querySelector('.pgm-sub').textContent = labelAkses(P.meta);
        segarkanHadir();
    }
    function segarkanTombolUndo() {
        var uid = sayaId();
        var adaMilik = P.tampil && P.tampil.some(function (o) { return String(o.uid) === uid; });
        el.undo.disabled = !bisa() || !adaMilik;
        el.redo.disabled = !bisa() || !P.redoTumpuk.length;
    }

    // ---------- kehadiran & kursor ----------
    function segarkanHadir() {
        var m = P.meta, nu = Date.now();
        var urut = m.peserta.slice().sort(function (a, b) {
            var aa = (a === sayaId() ? 2 : P.hadir[a] && nu - P.hadir[a] < 9000 ? 1 : 0);
            var bb = (b === sayaId() ? 2 : P.hadir[b] && nu - P.hadir[b] < 9000 ? 1 : 0);
            return bb - aa;
        });
        var tampil = urut.slice(0, 6), sisa = urut.length - tampil.length;
        el.hadir.replaceChildren();
        tampil.forEach(function (id) {
            var d = document.createElement('span');
            var aktif = id === sayaId() || (P.hadir[id] && nu - P.hadir[id] < 9000);
            d.className = 'pgm-av' + (aktif ? ' aktif' : '') + (bolehGambar(m, id) ? ' penulis' : '');
            d.style.setProperty('--o', warnaOrang(id));
            d.title = namaDari(id) + (aktif ? ' · di papan' : ' · tidak aktif') + (bolehGambar(m, id) ? ' · bisa menggambar' : ' · hanya lihat');
            isiAvatar(d, id);
            el.hadir.appendChild(d);
        });
        if (sisa > 0) { var s = document.createElement('span'); s.className = 'pgm-av pgm-av-sisa'; s.textContent = '+' + sisa; el.hadir.appendChild(s); }
    }
    function posisiKursor() {
        if (!P) return;
        var nu = Date.now();
        P.kursor.forEach(function (k, uid) {
            if (nu - k.ts > 4000) { k.node.hidden = true; return; }
            k.node.hidden = false;
            k.node.style.transform = 'translate(' + (k.x * P.view.s + P.view.tx) + 'px,' + (k.y * P.view.s + P.view.ty) + 'px)';
        });
    }
    function tampilKursor(uid, x, y) {
        var k = P.kursor.get(uid);
        if (!k) {
            var n = document.createElement('div');
            n.className = 'pgm-kursor';
            n.style.setProperty('--o', warnaOrang(uid));
            n.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 2l16 9-7 2-3 7z" fill="currentColor" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span></span>';
            n.querySelector('span').textContent = namaDari(uid);
            el.kursor.appendChild(n);
            k = { node: n, x: 0, y: 0, ts: 0 };
            P.kursor.set(uid, k);
        }
        k.x = x; k.y = y; k.ts = Date.now();
        jadwal();
    }
    var tKursor = 0;
    function siarKursor(p) {
        if (!P) return;
        if (!p) { siar({ k: 'kursor', papan: P.meta.id, uid: sayaId(), x: null }); return; }
        var n = Date.now();
        if (n - tKursor < 45) return;
        tKursor = n;
        siar({ k: 'kursor', papan: P.meta.id, uid: sayaId(), x: Math.round(p.x), y: Math.round(p.y) });
    }

    // ---------- pointer ----------
    function tekan(e) {
        if (!P) return;
        e.preventDefault();
        el.kvs.setPointerCapture && el.kvs.setPointerCapture(e.pointerId);
        P.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (P.editTeks) selesaiTeks(true);
        if (P.ptr.size === 2) {
            P.aktif = null;
            var ps = Array.from(P.ptr.values());
            P.cubit = { d: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) || 1, mx: (ps[0].x + ps[1].x) / 2, my: (ps[0].y + ps[1].y) / 2 };
            P.geser = null;
            return;
        }
        if (P.ptr.size > 1) return;
        var p = titikBoard(e);
        var alat = P.alat;
        if (alat === 'geser' || P.spasi || e.button === 1 || !bisa()) {
            P.geser = { x: e.clientX, y: e.clientY, tx: P.view.tx, ty: P.view.ty };
            el.kvs.style.cursor = 'grabbing';
            return;
        }
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (alat === 'teks') { mulaiTeks(p); return; }
        if (alat === 'pipet') { ambilWarna(p); return; }
        var base = { id: acak(), papan: P.meta.id, uid: sayaId() };
        var w = Math.max(1, P.ukuran) * (alat === 'sorot' ? 2.6 : alat === 'hapus' ? 2 : 0.7);
        var tambahan = ekstraPro(alat, e);
        if (alat === 'pena' || alat === 'sorot' || alat === 'hapus') {
            P.aktif = Object.assign(base, tambahan, { t: 's', c: P.warna, w: w, h: alat === 'sorot', e: alat === 'hapus' });
            P.aktif.p = [titikOp(p, e, P.aktif)];
            P.stabPos = { x: p.x, y: p.y }; P.stabRaw = { x: p.x, y: p.y }; P.tekananAkhir = e.pressure;
            P.kirimDari = 0;
        } else {
            var tipe = { garis: 'l', panah: 'a', persegi: 'r', elips: 'o' }[alat];
            if (tambahan.sm) base.sm = tambahan.sm;
            P.aktif = Object.assign(base, { t: tipe, c: P.warna, w: Math.max(1.5, P.ukuran * 0.7), x1: r1(p.x), y1: r1(p.y), x2: r1(p.x), y2: r1(p.y), f: P.isi && (tipe === 'r' || tipe === 'o') });
        }
        P.lurusShift = false;
        siarLive(true);
        jadwal();
    }
    function r1(n) { return Math.round(n * 10) / 10; }
    // bidang tambahan goresan Pro; hanya terisi bila pengguna berhak memakainya
    function ekstraPro(alat, e) {
        var o = {}, pr = P.pro;
        if (pr.simetri !== 'mati' && bolehPro('simetri')) o.sm = pr.simetri;
        if (alat === 'pena') {
            if (bolehPro('kuas')) {
                if (pr.kuas !== 'biasa') o.br = pr.kuas;
                if (pr.opasitas < 100) o.al = Math.round(pr.opasitas) / 100;
            }
            if (e && e.pointerType === 'pen' && pr.tekanan && bolehPro('tekanan')) o.pr = 1;
        }
        return o;
    }
    function titikOp(q, e, a) {
        if (a && a.pr) {
            var t = e && e.pressure ? e.pressure : (P.tekananAkhir || 0.5);
            return [r1(q.x), r1(q.y), Math.round(Math.min(1, Math.max(0.05, t)) * 100) / 100];
        }
        return [r1(q.x), r1(q.y)];
    }
    // penstabil: 'halus' = rata-rata bergerak; 'tali' = kuas ditarik tali (lazy brush)
    function stabil(p) {
        var m = P.pro.stab, s = P.stabPos;
        P.stabRaw = { x: p.x, y: p.y };
        if (m === 'mati' || !s || !bolehPro('stabilizer')) return p;
        if (m === 'halus') {
            var f = 1 - 0.93 * Math.min(0.95, Math.max(0, P.pro.kuat / 100));
            s.x += (p.x - s.x) * f; s.y += (p.y - s.y) * f;
        } else {
            var dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy), R = P.pro.tali;
            if (d > R) { var g = (d - R) / d; s.x += dx * g; s.y += dy * g; }
        }
        return { x: s.x, y: s.y };
    }
    function ambilWarna(p) {
        if (!bolehPro('warna')) { kunciPro(); return; }
        if (P.kotor) bangunLayer();
        var x = Math.floor(p.x * Q), y = Math.floor(p.y * Q);
        if (x < 0 || y < 0 || x >= P.layer.width || y >= P.layer.height) return;
        var d = P.lc.getImageData(x, y, 1, 1).data, a = d[3] / 255, dasar = P.meta.latar === 'gelap' ? [31, 36, 44] : [255, 255, 255];
        var hex = rgbHex(d[0] * a + dasar[0] * (1 - a), d[1] * a + dasar[1] * (1 - a), d[2] * a + dasar[2] * (1 - a));
        P.warna = hex; ingatWarna(hex);
        pilihAlat('pena');
    }
    function geser(e) {
        if (!P) return;
        var p0 = P.ptr.get(e.pointerId);
        var p = titikBoard(e);
        if (!p0) { if (P.meta && bisa()) siarKursor(p); return; }
        P.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (P.cubit && P.ptr.size === 2) {
            var ps = Array.from(P.ptr.values());
            var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) || 1;
            var mx = (ps[0].x + ps[1].x) / 2, my = (ps[0].y + ps[1].y) / 2;
            var rc = el.kvs.getBoundingClientRect();
            P.view.tx += mx - P.cubit.mx; P.view.ty += my - P.cubit.my;
            zoomDi(mx - rc.left, my - rc.top, d / P.cubit.d);
            P.cubit = { d: d, mx: mx, my: my };
            return;
        }
        if (P.geser) {
            P.view.tx = P.geser.tx + (e.clientX - P.geser.x);
            P.view.ty = P.geser.ty + (e.clientY - P.geser.y);
            jadwal();
            return;
        }
        siarKursor(p);
        var a = P.aktif;
        if (!a) return;
        if (a.t === 's') {
            var last = a.p[a.p.length - 1], q = stabil(p);
            if (e.pressure) P.tekananAkhir = e.pressure;
            if (Math.hypot(q.x - last[0], q.y - last[1]) * P.view.s >= 1.5) {
                a.p.push(titikOp(q, e, a));
                siarLive(false);
            } else if (P.pro.stab === 'tali') jadwal();
        } else {
            var x2 = p.x, y2 = p.y;
            if (e.shiftKey && a.t !== 'r' && a.t !== 'o') {
                var ang = Math.round(Math.atan2(y2 - a.y1, x2 - a.x1) / (Math.PI / 4)) * (Math.PI / 4), dd = Math.hypot(x2 - a.x1, y2 - a.y1);
                x2 = a.x1 + Math.cos(ang) * dd; y2 = a.y1 + Math.sin(ang) * dd;
            } else if (e.shiftKey) {
                var sz = Math.max(Math.abs(x2 - a.x1), Math.abs(y2 - a.y1));
                x2 = a.x1 + Math.sign(x2 - a.x1 || 1) * sz; y2 = a.y1 + Math.sign(y2 - a.y1 || 1) * sz;
            }
            a.x2 = r1(x2); a.y2 = r1(y2);
            siarLive(false);
        }
        jadwal();
    }
    function lepas(e) {
        if (!P || !P.ptr.has(e.pointerId)) return;
        P.ptr.delete(e.pointerId);
        if (P.ptr.size < 2) P.cubit = null;
        if (P.geser) { P.geser = null; el.kvs.style.cursor = P.alat === 'geser' ? 'grab' : 'crosshair'; return; }
        var a = P.aktif;
        if (a) {
            P.aktif = null;
            if (a.t === 's' && P.pro.stab === 'halus' && P.stabPos && P.stabRaw && bolehPro('stabilizer')) {
                for (var k = 0; k < 12; k++) {
                    var ss = P.stabPos, lp = a.p[a.p.length - 1];
                    ss.x += (P.stabRaw.x - ss.x) * 0.35; ss.y += (P.stabRaw.y - ss.y) * 0.35;
                    if (Math.hypot(ss.x - lp[0], ss.y - lp[1]) >= 0.8) a.p.push(titikOp(ss, null, a));
                }
            }
            P.stabPos = null;
            if (a.t !== 's' && Math.hypot((a.x2 || 0) - (a.x1 || 0), (a.y2 || 0) - (a.y1 || 0)) < 2) { siar({ k: 'live-batal', papan: P.meta.id, uid: sayaId(), id: a.id }); jadwal(); return; }
            a.ts = tsBaru();
            komitOp(a, true);
        }
    }

    var tLive = 0;
    function siarLive(awal) {
        var a = P.aktif;
        if (!a) return;
        var n = Date.now();
        if (!awal && n - tLive < 40) return;
        tLive = n;
        if (a.t === 's') {
            var pts = a.p.slice(P.kirimDari || 0);
            var hdr = { id: a.id, t: a.t, c: a.c, w: a.w, h: a.h, e: a.e, br: a.br, al: a.al, sm: a.sm, pr: a.pr };
            siar({ k: 'live', papan: P.meta.id, uid: sayaId(), hdr: hdr, dari: P.kirimDari || 0, p: pts });
            P.kirimDari = a.p.length;
        } else {
            siar({ k: 'live', papan: P.meta.id, uid: sayaId(), hdr: a });
        }
    }

    function komitOp(op, siarkan) {
        if (op.t === 'pro') {
            P.ops.push(op); P.idSet.add(op.id);
            if (siarkan) siar({ k: 'op', papan: P.meta.id, op: op });
            idbTambah(op).catch(function () { toast('Gagal menyimpan ke penyimpanan lokal.'); });
            segarkanIzinPro();
            return;
        }
        if (siarkan && op.c && String(op.uid) === sayaId() && !op.e) ingatWarna(op.c);
        P.ops.push(op);
        P.idSet.add(op.id);
        if (op.t !== 'x' && op.t !== 'c' && !op.e) { gambarOp(P.lc, op); if (!P.tampil) P.tampil = []; P.tampil.push(op); }
        else P.kotor = true;
        if (op.t === 'x' || op.t === 'c') P.kotor = true;
        if (siarkan) siar({ k: 'op', papan: P.meta.id, op: op });
        idbTambah(op).catch(function () { toast('Gagal menyimpan ke penyimpanan lokal.'); });
        if (op.t !== 'x' && op.t !== 'c' && String(op.uid) === sayaId() && siarkan && !op.__redo) P.redoTumpuk = [];
        if (op.t === 'x' || op.t === 'c' || op.e) P.kotor = true;
        if (P.kotor) bangunLayer();
        jadwalThumb();
        segarkanTombolUndo();
        jadwal();
    }

    // ---------- teks ----------
    function mulaiTeks(p) {
        var ta = document.createElement('textarea');
        ta.className = 'pgm-teks-edit';
        ta.rows = 1;
        ta.placeholder = 'Ketik...';
        var s = Math.max(24, P.ukuran * 3 + 16);
        var px = p.x * P.view.s + P.view.tx, py = p.y * P.view.s + P.view.ty;
        ta.style.left = px + 'px'; ta.style.top = py + 'px';
        ta.style.fontSize = (s * P.view.s) + 'px';
        ta.style.color = P.warna;
        el.stage.appendChild(ta);
        P.editTeks = { ta: ta, x: p.x, y: p.y, s: s, c: P.warna };
        var tinggi = function () { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; ta.style.width = Math.max(60, Math.min(500, ta.value.length * s * P.view.s * 0.6 + 30)) + 'px'; };
        ta.addEventListener('input', tinggi);
        ta.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); selesaiTeks(true); } if (e.key === 'Escape') { e.preventDefault(); selesaiTeks(false); } });
        ta.addEventListener('blur', function () { setTimeout(function () { if (P && P.editTeks && P.editTeks.ta === ta) selesaiTeks(true); }, 120); });
        tinggi();
        setTimeout(function () { ta.focus(); }, 30);
    }
    function selesaiTeks(simpan) {
        var t = P.editTeks;
        if (!t) return;
        P.editTeks = null;
        var v = t.ta.value;
        t.ta.remove();
        if (!simpan || !v.trim()) return;
        komitOp({ id: acak(), papan: P.meta.id, uid: sayaId(), t: 't', x: r1(t.x), y: r1(t.y), s: t.s, c: t.c, txt: v, ts: tsBaru() }, true);
    }

    // ---------- undo / redo ----------
    function undo() {
        if (!bisa()) return;
        var uid = sayaId();
        var daftar = (P.tampil || []).filter(function (o) { return String(o.uid) === uid; });
        var o = daftar[daftar.length - 1];
        if (!o) return;
        P.redoTumpuk.push(o);
        komitOp({ id: acak(), papan: P.meta.id, uid: uid, t: 'x', ref: o.id, ts: tsBaru() }, true);
    }
    function redo() {
        if (!bisa() || !P.redoTumpuk.length) return;
        var o = P.redoTumpuk.pop();
        var salin = JSON.parse(JSON.stringify(o));
        salin.id = acak(); salin.ts = tsBaru(); salin.__redo = true;
        var sisa = P.redoTumpuk.slice();
        komitOp(salin, true);
        delete salin.__redo;
        P.redoTumpuk = sisa;
        segarkanTombolUndo();
    }

    // ---------- thumbnail ----------
    var timerThumb = 0;
    function jadwalThumb() { clearTimeout(timerThumb); timerThumb = setTimeout(simpanThumb, 700); }
    function bikinThumb() {
        if (P.kotor) bangunLayer();
        var tw = 520, th = Math.round(tw * BH / BW);
        var cv = document.createElement('canvas');
        cv.width = tw; cv.height = th;
        var c = cv.getContext('2d');
        c.scale(tw / BW, tw / BW);
        gambarLatar(c, P.meta.latar);
        c.drawImage(P.layer, 0, 0, BW, BH);
        return cv;
    }
    function simpanThumb() {
        if (!P) return;
        var m = bacaMeta(P.meta.id) || P.meta;
        try { m.thumb = bikinThumb().toDataURL('image/jpeg', 0.72); } catch (e) { return; }
        m.rev = (m.rev || 0) + 1;
        P.meta = Object.assign(P.meta, { thumb: m.thumb, rev: m.rev });
        tulisMeta(m);
        siar({ k: 'meta', papan: m.id });
        perbaruiKartu(m.id);
    }

    // ---------- aksi menu ----------
    function aksi(a) {
        if (a === 'tutup') tutup();
        else if (a === 'undo') undo();
        else if (a === 'redo') redo();
        else if (a === 'menu') { el.menu.hidden = !el.menu.hidden; }
        else if (a === 'fit') fit();
        else if (a === 'zoom+' || a === 'zoom-') { var rc = el.kvs.getBoundingClientRect(); zoomDi(rc.width / 2, rc.height / 2, a === 'zoom+' ? 1.25 : 0.8); }
        else if (a === 'unduh') { el.menu.hidden = true; unduh(); }
        else if (a === 'akses') { el.menu.hidden = true; dialogAkses(); }
        else if (a === 'unduhhd') { el.menu.hidden = true; if (bolehPro('unduhhd')) unduhHD(); else kunciPro(); }
        else if (a === 'bagipro') {
            el.menu.hidden = true;
            if (String(P.meta.pembuat) !== sayaId()) return;
            if (!premiumAku()) { toast('Membagikan alat Pro butuh Premium.'); return; }
            dialogBagiPro();
        }
        else if (a === 'bersih') {
            el.menu.hidden = true;
            if (String(P.meta.pembuat) !== sayaId()) return;
            if (!window.confirm('Bersihkan semua gambar di papan ini untuk semua orang?')) return;
            komitOp({ id: acak(), papan: P.meta.id, uid: sayaId(), t: 'c', ts: tsBaru() }, true);
        }
    }
    function unduh() {
        if (P.kotor) bangunLayer();
        var cv = document.createElement('canvas');
        cv.width = BW * Q; cv.height = BH * Q;
        var c = cv.getContext('2d');
        c.scale(Q, Q);
        gambarLatar(c, P.meta.latar);
        c.drawImage(P.layer, 0, 0, BW, BH);
        cv.toBlob(function (b) {
            if (!b) return;
            var u = URL.createObjectURL(b), a = document.createElement('a');
            a.href = u; a.download = (P.meta.nama || 'papan').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.png';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(u); }, 3000);
        }, 'image/png');
    }

    function unduhHD() {
        var f = 3, cv = document.createElement('canvas');
        cv.width = BW * f; cv.height = BH * f;
        var c = cv.getContext('2d');
        c.scale(f, f);
        (P.tampil || []).forEach(function (o) { gambarOp(c, o); });
        cv.toBlob(function (b) {
            if (!b) return;
            var u = URL.createObjectURL(b), a = document.createElement('a');
            a.href = u; a.download = (P.meta.nama || 'papan').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '-hd.png';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(u); }, 3000);
        }, 'image/png');
    }
    function dialogBagiPro() {
        var terpilih = new Set(izinPro());
        var d = document.createElement('div');
        d.className = 'pgm-dlg-latar';
        d.innerHTML = '<form class="pgm-dlg" role="dialog" aria-modal="true" aria-label="Bagikan alat Pro"><h2>Bagikan alat Pro</h2>' +
            '<p class="pgm-ket">Pilih alat Pro yang boleh dipakai semua peserta di papan ini. Berlaku hanya di papan ini dan berhenti kalau Premium-mu berakhir.</p>' +
            '<div class="pgm-pilihan">' + FITUR_PRO.map(function (f) {
                return '<label class="pgm-radio"><input type="checkbox" value="' + f[0] + '"' + (terpilih.has(f[0]) ? ' checked' : '') + '><b>' + esc(f[1]) + '</b><small>' + esc(f[2]) + '</small></label>';
            }).join('') + '</div>' +
            '<div class="pgm-dlg-aksi"><button type="button" class="pgm-chip" data-batal>Batal</button><button type="submit" class="pgm-chip aktif pgm-utama">Simpan</button></div></form>';
        document.body.appendChild(d);
        function tutupDlg() { d.remove(); document.removeEventListener('keydown', esc2, true); }
        function esc2(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutupDlg(); } }
        document.addEventListener('keydown', esc2, true);
        d.addEventListener('mousedown', function (e) { if (e.target === d) tutupDlg(); });
        d.querySelector('[data-batal]').onclick = tutupDlg;
        d.querySelector('form').onsubmit = function (e) {
            e.preventDefault();
            var fitur = Array.from(d.querySelectorAll('input:checked')).map(function (i) { return i.value; });
            tutupDlg();
            if (!P) return;
            komitOp({ id: acak(), papan: P.meta.id, uid: sayaId(), t: 'pro', fitur: fitur, ts: tsBaru() }, true);
            toast(fitur.length ? 'Alat Pro dibagikan ke peserta papan ini.' : 'Alat Pro tidak lagi dibagikan.');
        };
    }
    function segarkanIzinPro() { if (!P) return; gambarOpsi(); }

    // ---------- buka / tutup ----------
    function buka(id) {
        return metaServer(id).then(function () { return bukaLokal(id); });
    }
    function bukaLokal(id) {
        var m = bacaMeta(id);
        if (!m) { toast('Papan ini tidak tersedia di perangkat ini.'); return Promise.resolve(); }
        var uid = sayaId();
        if (!uid || !bolehLihat(m, uid)) { toast('Kamu bukan peserta papan ini.'); return Promise.resolve(); }
        if (P) tutup();
        bangunDom();
        el.kursor.replaceChildren();
        var layer = document.createElement('canvas');
        layer.width = BW * Q; layer.height = BH * Q;
        P = {
            meta: m, ops: [], idSet: new Set(), tampil: [], layer: layer, lc: layer.getContext('2d'), kotor: true,
            pro: prefPro(), stabPos: null, stabRaw: null, view: { s: 1, tx: 0, ty: 0 }, dpr: 1, alat: bolehGambar(m, uid) ? 'pena' : 'geser', warna: m.latar === 'gelap' ? '#ffffff' : '#111827', ukuran: 6, isi: false,
            ptr: new Map(), aktif: null, remote: new Map(), kursor: new Map(), hadir: {}, redoTumpuk: [], raf: 0, sudahFit: false
        };
        P.hadir[uid] = Date.now();
        el.root.hidden = false;
        document.documentElement.classList.add('pgm-terbuka');
        segarkanIzin();
        ukuranKanvas();
        return Promise.all([idbSemua(m.id), opsServer(m.id)]).then(function (hasil) {
            var ops = hasil[0].concat(hasil[1]);
            if (!P || P.meta.id !== m.id) return;
            netSambung(m.id);
            ops.forEach(function (o) { if (!P.idSet.has(o.id)) { P.ops.push(o); P.idSet.add(o.id); } });
            P.kotor = true;
            segarkanTombolUndo();
            jadwal();
            siar({ k: 'hadir', papan: m.id, uid: uid });
            P.hb = setInterval(function () {
                if (!P) return;
                siar({ k: 'hadir', papan: P.meta.id, uid: sayaId() });
                P.hadir[sayaId()] = Date.now();
                segarkanHadir(); posisiKursor();
            }, 3500);
        });
    }
    function tutup() {
        if (!P) return;
        if (P.editTeks) selesaiTeks(true);
        tutupRoda();
        clearTimeout(timerThumb);
        if (P.ops.length) { try { simpanThumb(); } catch (e) { } }
        siar({ k: 'pergi', papan: P.meta.id, uid: sayaId() });
        netPutus();
        clearInterval(P.hb);
        el.root.hidden = true;
        el.menu.hidden = true;
        document.documentElement.classList.remove('pgm-terbuka');
        P = null;
    }

    // ---------- pesan masuk dari tab lain ----------
    if (bc) bc.onmessage = function (ev) { terima(ev.data || {}); };
    function terima(d) {
        if (d.k === 'meta') { perbaruiKartu(d.papan); if (P && P.meta.id === d.papan) muatUlangMeta(); return; }
        if (!P || d.papan !== P.meta.id) return;
        var uid = String(d.uid || (d.op && d.op.uid) || ''); // pesan op membawa uid di dalam op
        if (uid === sayaId()) return;
        if (d.k === 'hadir') { P.hadir[uid] = Date.now(); segarkanHadir(); return; }
        if (d.k === 'pergi') { delete P.hadir[uid]; var kk = P.kursor.get(uid); if (kk) kk.node.hidden = true; segarkanHadir(); return; }
        if (!bolehLihat(P.meta, uid)) return;
        P.hadir[uid] = Date.now();
        if (d.k === 'kursor') { if (d.x == null) { var k2 = P.kursor.get(uid); if (k2) k2.node.hidden = true; } else tampilKursor(uid, d.x, d.y); return; }
        if (d.k === 'live') {
            if (!bolehGambar(P.meta, uid)) return;
            var r = P.remote.get(uid);
            var h = d.hdr || {};
            if (!r || r.id !== h.id) { r = { id: h.id, op: null }; P.remote.set(uid, r); }
            if (h.t === 's') {
                if (!r.op || d.dari === 0) r.op = Object.assign({}, h, { p: [] });
                if (r.op.p.length === d.dari) r.op.p = r.op.p.concat(d.p || []);
            } else r.op = h;
            jadwal();
            return;
        }
        if (d.k === 'live-batal') { P.remote.delete(uid); jadwal(); return; }
        if (d.k === 'op') {
            var o = d.op;
            if (!o || P.idSet.has(o.id) || !bolehGambar(P.meta, uid) || String(o.uid) !== uid) return;
            P.remote.delete(uid);
            P.ops.push(o); P.idSet.add(o.id);
            if (o.t === 'pro') { segarkanIzinPro(); return; }
            if (o.t === 'x' || o.t === 'c' || o.e) P.kotor = true;
            else { gambarOp(P.lc, o); P.tampil.push(o); }
            if (P.kotor) bangunLayer();
            segarkanTombolUndo();
            jadwal();
        }
    }
    function muatUlangMeta() {
        var m = bacaMeta(P.meta.id);
        if (!m) return;
        var thumb = m.thumb;
        P.meta = m; P.meta.thumb = thumb;
        P.kotor = true;
        segarkanIzin();
        jadwal();
    }
    window.addEventListener('storage', function (e) {
        if (!e.key || e.key.indexOf(KEY) !== 0) return;
        var id = e.key.slice(KEY.length);
        perbaruiKartu(id);
        if (P && P.meta.id === id) {
            var m = bacaMeta(id);
            if (m && (JSON.stringify(m.akses) !== JSON.stringify(P.meta.akses) || m.nama !== P.meta.nama)) muatUlangMeta();
        }
    });

    // ---------- kartu di pesan ----------
    function perbaruiKartu(id) {
        var m = bacaMeta(id);
        document.querySelectorAll('.pgm-kartu[data-papan="' + id + '"]').forEach(function (k) { isiKartu(k, m); });
    }
    function isiKartu(k, m) {
        var thumb = k.querySelector('.pgm-kartu-thumb');
        var judul = k.querySelector('.pgm-kartu-judul');
        var sub = k.querySelector('.pgm-kartu-sub');
        if (!m) { thumb.innerHTML = '<span class="pgm-kartu-kosong">' + ik('papan', 30) + '</span>'; sub.textContent = 'Papan tidak tersedia di perangkat ini'; k.classList.add('pgm-kartu-mati'); return; }
        k.classList.remove('pgm-kartu-mati');
        judul.textContent = m.nama;
        if (m.thumb) {
            var im = thumb.querySelector('img');
            if (!im) { thumb.replaceChildren(); im = document.createElement('img'); im.alt = 'Pratinjau papan ' + m.nama; thumb.appendChild(im); }
            if (im.src !== m.thumb) im.src = m.thumb;
        } else if (!thumb.querySelector('.pgm-kartu-kosong')) {
            thumb.innerHTML = '<span class="pgm-kartu-kosong">' + ik('papan', 30) + '</span>';
        }
        sub.textContent = labelAkses(m);
        thumb.classList.toggle('gelap', m.latar === 'gelap');
    }
    function kartu(opsi) {
        var k = document.createElement('div');
        k.className = 'pgm-kartu';
        k.setAttribute('role', 'button');
        k.tabIndex = 0;
        k.setAttribute('data-papan', opsi.id);
        k.innerHTML = '<div class="pgm-kartu-thumb"></div><div class="pgm-kartu-info"><strong class="pgm-kartu-judul"></strong><span class="pgm-kartu-sub"></span></div>' +
            '<span class="pgm-kartu-buka">' + ik('papan', 16) + 'Buka papan</span>';
        k.querySelector('.pgm-kartu-judul').textContent = opsi.nama || 'Papan gambar';
        isiKartu(k, bacaMeta(opsi.id));
        var buka2 = function (e) { e.stopPropagation(); buka(opsi.id); };
        k.addEventListener('click', buka2);
        k.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka2(e); } });
        return k;
    }

    // ---------- dialog buat / akses ----------
    function anggotaLain(konteks) { return (konteks.peserta || []).filter(function (x) { return x !== sayaId(); }); }
    function bangunDialog(judul, tombol, konteks, awal, untukBuat) {
        return new Promise(function (ok) {
            var uid = sayaId();
            var d = document.createElement('div');
            d.className = 'pgm-dlg-latar';
            var pribadi = konteks.jenis === 'pribadi';
            var mode = awal.akses.mode;
            var terpilih = new Set((awal.akses.ids || []).filter(function (x) { return x !== uid; }));
            var latar = awal.latar;
            var html = '<form class="pgm-dlg" role="dialog" aria-modal="true" aria-label="' + esc(judul) + '">' +
                '<h2>' + esc(judul) + '</h2>';
            if (untukBuat) html += '<label class="pgm-f"><span>Nama papan</span><input type="text" class="pgm-in-nama" maxlength="60" value="' + esc(awal.nama) + '" autocomplete="off"></label>' +
                '<div class="pgm-f"><span>Latar</span><div class="pgm-latar">' + LATAR.map(function (l) { return '<button type="button" class="pgm-chip' + (l.id === latar ? ' aktif' : '') + '" data-latar="' + l.id + '">' + l.label + '</button>'; }).join('') + '</div></div>';
            html += '<div class="pgm-f"><span>Siapa yang boleh menggambar?</span><div class="pgm-pilihan">';
            if (pribadi) {
                html += '<label class="pgm-radio"><input type="radio" name="pgm-mode" value="berdua"' + (mode === 'berdua' ? ' checked' : '') + '><b>Kami berdua</b><small>Kalian bisa menggambar bersama secara langsung.</small></label>' +
                    '<label class="pgm-radio"><input type="radio" name="pgm-mode" value="saya"' + (mode !== 'berdua' ? ' checked' : '') + '><b>Hanya aku</b><small>Lawan chat hanya bisa melihat.</small></label>';
            } else {
                html += '<label class="pgm-radio"><input type="radio" name="pgm-mode" value="semua"' + (mode === 'semua' ? ' checked' : '') + '><b>Semua anggota</b><small>Setiap anggota grup boleh menggambar.</small></label>' +
                    '<label class="pgm-radio"><input type="radio" name="pgm-mode" value="pilih"' + (mode !== 'semua' ? ' checked' : '') + '><b>Pilih anggota</b><small>Hanya anggota yang kamu pilih; yang lain melihat saja.</small></label>' +
                    '<div class="pgm-anggota"' + (mode === 'semua' ? ' hidden' : '') + '></div>';
            }
            html += '</div></div><div class="pgm-dlg-aksi"><button type="button" class="pgm-chip" data-batal>Batal</button><button type="submit" class="pgm-chip aktif pgm-utama">' + esc(tombol) + '</button></div></form>';
            d.innerHTML = html;
            document.body.appendChild(d);
            var daftar = d.querySelector('.pgm-anggota');
            function gambarAnggota() {
                if (!daftar) return;
                daftar.replaceChildren();
                anggotaLain(konteks).forEach(function (id) {
                    var b = document.createElement('label');
                    b.className = 'pgm-ang';
                    b.innerHTML = '<input type="checkbox"><span class="pgm-av"></span><span class="pgm-ang-nama"></span>';
                    var cb = b.querySelector('input');
                    cb.checked = terpilih.has(id);
                    cb.onchange = function () { cb.checked ? terpilih.add(id) : terpilih.delete(id); };
                    b.querySelector('.pgm-ang-nama').textContent = namaDari(id);
                    var av = b.querySelector('.pgm-av'); av.style.setProperty('--o', warnaOrang(id)); isiAvatar(av, id);
                    daftar.appendChild(b);
                });
            }
            gambarAnggota();
            d.querySelectorAll('input[name="pgm-mode"]').forEach(function (r) {
                r.onchange = function () { mode = r.value; if (daftar) daftar.hidden = mode === 'semua'; };
            });
            d.querySelectorAll('[data-latar]').forEach(function (b) {
                b.onclick = function () { latar = b.getAttribute('data-latar'); d.querySelectorAll('[data-latar]').forEach(function (x) { x.classList.toggle('aktif', x === b); }); };
            });
            function tutupDlg(hasil) { d.remove(); document.removeEventListener('keydown', esc2, true); ok(hasil); }
            function esc2(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutupDlg(null); } }
            document.addEventListener('keydown', esc2, true);
            d.addEventListener('mousedown', function (e) { if (e.target === d) tutupDlg(null); });
            d.querySelector('[data-batal]').onclick = function () { tutupDlg(null); };
            d.querySelector('form').onsubmit = function (e) {
                e.preventDefault();
                var nm = untukBuat ? (d.querySelector('.pgm-in-nama').value.trim() || 'Papan gambar') : awal.nama;
                tutupDlg({ nama: nm, latar: latar, akses: { mode: mode, ids: Array.from(terpilih) } });
            };
            setTimeout(function () { var f = d.querySelector('.pgm-in-nama') || d.querySelector('input'); if (f) { f.focus(); if (f.select && f.type === 'text') f.select(); } }, 30);
        });
    }
    function dialogAkses() {
        var m = P.meta;
        bangunDialog('Siapa yang boleh menggambar?', 'Simpan', m, { nama: m.nama, latar: m.latar, akses: m.akses }, false).then(function (h) {
            if (!h || !P) return;
            var baru = bacaMeta(m.id) || m;
            baru.akses = h.akses;
            tulisMeta(baru);
            P.meta = Object.assign(P.meta, { akses: baru.akses });
            P.kotor = true;
            segarkanIzin();
            siar({ k: 'meta', papan: m.id });
            jadwal();
            toast('Izin menggambar diperbarui.');
        });
    }

    function mulaiBuat(konteks) {
        var uid = sayaId();
        if (!uid) return Promise.resolve(null);
        var pribadi = konteks.jenis === 'pribadi';
        var awal = { nama: 'Papan gambar', latar: 'putih', akses: pribadi ? { mode: 'berdua', ids: [] } : { mode: 'semua', ids: [] } };
        return bangunDialog('Papan gambar baru', 'Buat & kirim', konteks, awal, true).then(function (h) {
            if (!h) return null;
            var peserta = konteks.peserta.map(String);
            if (peserta.indexOf(uid) < 0) peserta.push(uid);
            var ids = (h.akses.ids || []).filter(function (x) { return peserta.indexOf(x) >= 0; });
            var m = {
                id: 'pg_' + acak(), nama: h.nama, pembuat: uid, jenis: konteks.jenis, peserta: peserta,
                akses: { mode: h.akses.mode, ids: ids }, latar: h.latar, dibuat: Date.now(), rev: 0, thumb: ''
            };
            if (!tulisMeta(m)) { toast('Penyimpanan penuh, papan gagal dibuat.'); return null; }
            // coba simpan di server; gagal (belum ada endpoint) = tetap lokal
            return apiPapan('boards', { method: 'POST', body: { id: m.id, nama: m.nama, jenis: m.jenis, peserta: m.peserta, akses: m.akses, latar: m.latar, serverId: konteks.serverId || undefined } })
                .then(function (r) { if (r && r.board && r.board.id) { var b = r.board; if (b.id !== m.id) { try { localStorage.removeItem(KEY + m.id); } catch (e) { } } tulisMeta(b); return b; } return m; })
                .catch(function () { return m; });
        });
    }

    // ---------- kartu papan di chat ----------
    // Pesan teks berbentuk: Papan gambar: <nama> (papan:<id>). Di chat, pesan itu diganti tombol "Buka papan".
    var POLA_PENANDA = /^Papan gambar: (.*) \(papan:(pg_[A-Za-z0-9_-]+)\)$/;
    function penandaPesan(m) { return 'Papan gambar: ' + String(m.nama).replace(/[\r\n]+/g, ' ') + ' (papan:' + m.id + ')'; }
    function ubahJadiKartu(akar) {
        akar.querySelectorAll('.chat-bubble p, .chat-bubble span, .chat-bubble div').forEach(function (n) {
            if (n.children.length || n.dataset.papanKartu) return;
            var h = POLA_PENANDA.exec((n.textContent || '').trim());
            if (!h) return;
            n.dataset.papanKartu = '1';
            n.textContent = '';
            var k = kartu({ id: h[2], nama: h[1] });
            n.appendChild(k);
            if (!bacaMeta(h[2])) {
                // belum ada di perangkat ini (mis. papan dibuat lawan chat): ambil dari server kalau ada
                metaServer(h[2]).then(function (m) { if (m) isiKartu(k, m); });
            }
        });
    }
    function pantauChat() {
        ['#panel-chat-aktif .messages-container', '#ruang-messages'].forEach(function (sel) {
            var wadah = document.querySelector(sel);
            if (!wadah) return;
            if (wadah.dataset.papanPantau) return;
            wadah.dataset.papanPantau = '1';
            new MutationObserver(function () { ubahJadiKartu(wadah); }).observe(wadah, { childList: true, subtree: true, characterData: true });
            ubahJadiKartu(wadah);
        });
    }
    function segarkanKartu() {
        document.querySelectorAll('#panel-chat-aktif .pgm-kartu[data-papan], #ruang-messages .pgm-kartu[data-papan]').forEach(function (k) {
            var m = bacaMeta(k.getAttribute('data-papan'));
            if (m) isiKartu(k, m);
        });
    }
    pantauChat();
    setInterval(function () { pantauChat(); segarkanKartu(); }, 1000); // ruang grup dibuat ulang saat pindah channel

    // ---------- sambungan chat pribadi ----------
    function kirimPribadi() {
        if (typeof chatAktifId === 'undefined' || !chatAktifId || !userAktif) return;
        var tujuan = chatAktifId;
        mulaiBuat({ jenis: 'pribadi', peserta: [String(userAktif.id), String(tujuan)] }).then(function (m) {
            if (!m) return;
            // Papan disimpan lokal di perangkat ini. Lawan chat hanya menerima pesan teks sebagai penanda
            // sampai backend papan tersedia (lihat docs/BACKEND_ENDPOINT.md).
            NgumpulDM.send(tujuan, { text: penandaPesan(m) }).catch(function () { });
            buka(m.id);
        });
    }

    // ---------- sambungan grup ----------
    function menuGrup(tombol, bukaBerkas) {
        var lama = document.querySelector('.pgm-pop');
        if (lama) { lama.remove(); return; }
        var p = document.createElement('div');
        p.className = 'pgm-pop';
        p.setAttribute('role', 'menu');
        p.innerHTML = '<button type="button" role="menuitem" data-a="berkas">' + ik('unduh', 18).replace('M12 3v12', 'M12 15V3') + 'Foto &amp; berkas</button><button type="button" role="menuitem" data-a="papan">' + ik('papan', 18) + 'Papan gambar</button>';
        document.body.appendChild(p);
        var rc = tombol.getBoundingClientRect();
        p.style.left = Math.max(8, rc.left) + 'px';
        p.style.top = Math.max(8, rc.top - p.offsetHeight - 8) + 'px';
        function bersih() { p.remove(); document.removeEventListener('mousedown', luar, true); document.removeEventListener('keydown', kunci, true); }
        function luar(e) { if (!p.contains(e.target) && e.target !== tombol) bersih(); }
        function kunci(e) { if (e.key === 'Escape') bersih(); }
        document.addEventListener('mousedown', luar, true);
        document.addEventListener('keydown', kunci, true);
        p.addEventListener('click', function (e) {
            var b = e.target.closest('[data-a]');
            if (!b) return;
            bersih();
            if (b.getAttribute('data-a') === 'berkas') bukaBerkas();
            else buatGrup();
        });
        var pertama = p.querySelector('button'); if (pertama) pertama.focus();
    }
    // Dipanggil dari menu + di ruang grup: k = { anggotaIds, kirimTeks(teks) }
    function buatDiGrup(k) {
        if (!k || !k.kirimTeks) return Promise.resolve();
        return mulaiBuat({ jenis: 'grup', serverId: k.serverId ? String(k.serverId) : '', peserta: (k.anggotaIds || []).map(String) }).then(function (m) {
            if (!m) return;
            return Promise.resolve(k.kirimTeks(penandaPesan(m))).catch(function () { }).then(function () { buka(m.id); });
        });
    }
    function buatGrup() { return Promise.resolve(); }

    // ---------- pasang item di panel lampiran ----------
    function pasangLampiran() {
        var grid = document.querySelector('#panel-lampiran .lampiran-grid');
        if (!grid || grid.querySelector('[data-fitur="lampir-papan"]')) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lampiran-item';
        b.setAttribute('data-fitur', 'lampir-papan');
        b.innerHTML = '<span class="lampiran-ikon" style="background:#8b5cf6">' + ik('papan', 22).replace('class="pgm-ik"', 'class="ikon pgm-ik"') + '</span>Papan gambar';
        b.addEventListener('click', function () {
            try { tutupPanelLampiran(); } catch (e) { }
            kirimPribadi();
        });
        var kamera = grid.querySelector('[data-fitur="lampir-kamera"]');
        if (kamera && kamera.nextSibling) grid.insertBefore(b, kamera.nextSibling); else grid.appendChild(b);
    }
    function init() { pasangLampiran(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

    window.NgumpulPapan = {
        MIME: MIME, kartu: kartu, buka: buka, tutup: tutup, menuGrup: menuGrup, buatGrup: buatGrup, buatDiGrup: buatDiGrup, mulaiBuat: mulaiBuat,
        ringkas: function (id, nama) { return 'Papan gambar: ' + (nama || (bacaMeta(id) || {}).nama || ''); },
        meta: bacaMeta,
        _jumlahTampil: function () { return P ? (P.kotor && bangunLayer(), P.tampil.length) : 0; }
    };
})();
