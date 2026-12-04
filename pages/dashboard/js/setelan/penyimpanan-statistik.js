/* Statistik penyimpanan di Pengaturan > Penyimpanan & cadangan (seperti "Kelola penyimpanan" di WhatsApp).
   Semua dihitung di peramban dari endpoint yang sudah ada: GET /api/backup (jumlah pesan, daftar grup/channel)
   dan GET /api/attachments (ukuran lampiran per percakapan). Tidak butuh endpoint baru di server. */
window.NgumpulStatistikPenyimpanan = (() => {
    const BATAS_PESAN = 5000;      // batas ekspor server per jenis pesan
    const BATAS_PERCAKAPAN = 60;   // jumlah percakapan yang diperiksa lampirannya
    const BATAS_LAMPIRAN = 100;    // server mengembalikan maksimal 100 lampiran per percakapan
    const KATEGORI = [
        { id: 'foto', nama: 'Foto', cocok: m => m.startsWith('image/') },
        { id: 'video', nama: 'Video', cocok: m => m.startsWith('video/') },
        { id: 'suara', nama: 'Pesan suara', cocok: m => m.startsWith('audio/') },
        { id: 'dokumen', nama: 'Dokumen', cocok: () => true },
        { id: 'teks', nama: 'Pesan teks' },
    ];
    const enc = new TextEncoder();
    const angka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });

    function ukuran(byte) {
        if (!byte) return '0 KB';
        if (byte < 1024) return byte + ' B';
        if (byte < 1024 * 1024) return angka.format(byte / 1024) + ' KB';
        if (byte < 1024 ** 3) return angka.format(byte / 1024 ** 2) + ' MB';
        return angka.format(byte / 1024 ** 3) + ' GB';
    }
    const el = (tag, kelas, teks) => {
        const n = document.createElement(tag);
        if (kelas) n.className = kelas;
        if (teks !== undefined) n.textContent = teks;
        return n;
    };

    async function paralel(daftar, kerja, jumlah = 4) {
        const hasil = [];
        let i = 0;
        await Promise.all(Array.from({ length: Math.min(jumlah, daftar.length) }, async () => {
            while (i < daftar.length) {
                const ini = i++;
                hasil[ini] = await kerja(daftar[ini]).catch(() => null);
            }
        }));
        return hasil;
    }

    async function kumpulkan() {
        const { backup } = await NgumpulAuth.api('backup');
        const aku = typeof userAktif !== 'undefined' && userAktif ? userAktif.id : '';
        const dm = Array.isArray(backup.directMessages) ? backup.directMessages : [];
        const kanal = Array.isArray(backup.channelMessages) ? backup.channelMessages : [];
        const teks = { n: dm.length + kanal.length, b: 0 };
        const perChat = new Map(); // kunci -> { nama, byte, lampiran, pesan }
        const chat = (kunci, nama) => {
            if (!perChat.has(kunci)) perChat.set(kunci, { nama, byte: 0, lampiran: 0, pesan: 0 });
            return perChat.get(kunci);
        };
        const namaTeman = id => {
            const t = typeof NgumpulTeman !== 'undefined' ? NgumpulTeman.get(id) : null;
            return t ? NgumpulTeman.nama(t) : 'Pengguna Ngumpul';
        };
        const peers = new Set();
        for (const m of dm) {
            const b = enc.encode(m.text || '').length;
            const lawan = m.senderId === aku ? m.recipientId : m.senderId;
            if (!lawan) continue;
            peers.add(lawan);
            const c = chat('d:' + lawan, namaTeman(lawan));
            c.byte += b; c.pesan++; teks.b += b;
        }
        const namaKanal = new Map();
        const kanalTeks = [];
        for (const s of backup.servers || []) for (const k of s.channels || []) {
            namaKanal.set(k.id, s.name + ' · #' + k.name);
            if (k.kind === 'text') kanalTeks.push(k.id);
        }
        for (const m of kanal) {
            const b = enc.encode(m.text || '').length;
            const c = chat('c:' + m.channelId, namaKanal.get(m.channelId) || 'Channel grup');
            c.byte += b; c.pesan++; teks.b += b;
        }

        const sasaran = [
            ...[...peers].map(id => ({ kunci: 'd:' + id, jenis: 'direct', id })),
            ...kanalTeks.map(id => ({ kunci: 'c:' + id, jenis: 'channel', id })),
        ].slice(0, BATAS_PERCAKAPAN);
        const kat = Object.fromEntries(KATEGORI.map(k => [k.id, { n: 0, b: 0 }]));
        kat.teks = teks;
        let terpotong = (peers.size + kanalTeks.length) > BATAS_PERCAKAPAN;
        const hasil = await paralel(sasaran, s => NgumpulAuth.api('attachments?' + new URLSearchParams({ targetType: s.jenis, targetId: s.id })));
        hasil.forEach((r, i) => {
            if (!r || !Array.isArray(r.attachments)) return;
            if (r.attachments.length >= BATAS_LAMPIRAN) terpotong = true;
            const c = chat(sasaran[i].kunci, sasaran[i].jenis === 'direct' ? namaTeman(sasaran[i].id) : (namaKanal.get(sasaran[i].id) || 'Channel grup'));
            for (const a of r.attachments) {
                const mime = String(a.mimeType || '').toLowerCase();
                const k = KATEGORI.slice(0, 4).find(x => x.cocok(mime));
                const b = Number(a.sizeBytes) || 0;
                kat[k.id].n++; kat[k.id].b += b;
                c.byte += b; c.lampiran++;
            }
        });
        if (dm.length >= BATAS_PESAN || kanal.length >= BATAS_PESAN) terpotong = true;

        let perangkat = null;
        try {
            if (navigator.storage && navigator.storage.estimate) {
                const e = await navigator.storage.estimate();
                if (e && e.quota) perangkat = { usage: e.usage || 0, quota: e.quota };
            }
        } catch (_) { /* tidak didukung */ }

        const total = KATEGORI.reduce((j, k) => j + kat[k.id].b, 0);
        const chatUrut = [...perChat.values()].filter(c => c.byte > 0).sort((a, b) => b.byte - a.byte).slice(0, 5);
        return { kat, total, chatUrut, terpotong, perangkat, jumlahPesan: teks.n };
    }

    function gambar(wadah, d) {
        wadah.replaceChildren();
        const ringkas = el('div', 'stat-ringkas');
        ringkas.append(el('span', 'stat-total', ukuran(d.total)), el('span', 'stat-total-ket', 'dipakai di server oleh chat dan grupmu'));
        const bar = el('div', 'stat-bar');
        bar.setAttribute('role', 'img');
        bar.setAttribute('aria-label', 'Rincian penyimpanan: ' + KATEGORI.map(k => k.nama + ' ' + ukuran(d.kat[k.id].b)).join(', '));
        const legenda = el('ul', 'stat-legenda');
        for (const k of KATEGORI) {
            const isi = d.kat[k.id];
            const seg = el('span', 'stat-seg stat-' + k.id);
            seg.style.flexGrow = String(d.total ? Math.max(isi.b, 0) : 0);
            if (isi.b > 0) bar.append(seg);
            const li = el('li');
            const titik = el('i', 'stat-titik stat-' + k.id);
            const ket = k.id === 'teks' ? isi.n + ' pesan' : isi.n + ' berkas';
            const nama = el('span', 'stat-nama', k.nama);
            const nilai = el('span', 'stat-nilai', ukuran(isi.b));
            const sub = el('small', '', ket);
            li.append(titik, nama, sub, nilai);
            legenda.append(li);
        }
        if (!d.total) bar.append(el('span', 'stat-seg stat-kosong'));
        wadah.append(ringkas, bar, legenda);

        if (d.chatUrut.length) {
            const judul = el('h4', 'stat-judul', 'Percakapan terbesar');
            const daftar = el('ol', 'stat-chat');
            const puncak = d.chatUrut[0].byte || 1;
            for (const c of d.chatUrut) {
                const li = el('li');
                const atas = el('div', 'stat-chat-atas');
                atas.append(el('span', 'stat-chat-nama', c.nama), el('span', 'stat-nilai', ukuran(c.byte)));
                const garis = el('div', 'stat-chat-garis');
                const isi = el('span');
                isi.style.width = Math.max(4, Math.round(c.byte / puncak * 100)) + '%';
                garis.append(isi);
                const sub = el('small', '', c.pesan + ' pesan · ' + c.lampiran + ' lampiran');
                li.append(atas, garis, sub);
                daftar.append(li);
            }
            wadah.append(judul, daftar);
        }
        if (d.perangkat) {
            const p = d.perangkat;
            const judul = el('h4', 'stat-judul', 'Di perangkat ini');
            const garis = el('div', 'stat-chat-garis');
            const isi = el('span');
            isi.style.width = Math.max(2, Math.min(100, Math.round(p.usage / p.quota * 100))) + '%';
            garis.append(isi);
            wadah.append(judul, garis, el('small', 'stat-catatan', ukuran(p.usage) + ' dari ' + ukuran(p.quota) + ' yang boleh dipakai peramban (cache, papan gambar, preferensi).'));
        }
        if (d.terpotong) wadah.append(el('small', 'stat-catatan', 'Angka bisa lebih kecil dari aslinya: dihitung dari ekspor cadangan (maks. ' + BATAS_PESAN.toLocaleString('id-ID') + ' pesan) dan ' + BATAS_LAMPIRAN + ' lampiran terbaru per percakapan.'));
    }

    // Kartu statistik yang mengisi dirinya sendiri; dipasang di atas halaman Penyimpanan.
    function buat() {
        const kartu = el('section', 'stat-kartu');
        kartu.setAttribute('aria-label', 'Statistik penyimpanan');
        const kepala = el('div', 'stat-kepala');
        const ulang = el('button', 'stat-ulang', 'Hitung ulang');
        ulang.type = 'button';
        kepala.append(el('h3', '', 'Penggunaan penyimpanan'), ulang);
        const isi = el('div', 'stat-isi');
        kartu.append(kepala, isi);
        let nomor = 0;
        async function muat() {
            const saya = ++nomor;
            ulang.disabled = true;
            isi.replaceChildren(el('p', 'stat-muat', 'Menghitung…'));
            try {
                const d = await kumpulkan();
                if (saya === nomor && kartu.isConnected !== false) gambar(isi, d);
            } catch (e) {
                if (saya !== nomor) return;
                isi.replaceChildren(el('p', 'stat-muat', 'Belum bisa menghitung penyimpanan sekarang. Coba lagi sebentar.'));
            } finally { if (saya === nomor) ulang.disabled = false; }
        }
        ulang.addEventListener('click', muat);
        muat();
        return kartu;
    }

    return { buat, ukuran };
})();
