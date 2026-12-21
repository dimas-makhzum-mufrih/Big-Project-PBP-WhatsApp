/*
 * bantuan.js - Pengaturan > Bantuan: kartu ikon per kategori, kolom cari, langkah bernomor,
 * dan tombol "Tunjukkan caranya" yang membuka tab terkait lalu menyorot tombol aslinya.
 * NgumpulBantuan.buat() mengembalikan elemen untuk halamanSetelan().
 */
window.NgumpulBantuan = (() => {
    const buat = (tag, kelas, teks) => { const n = document.createElement(tag); if (kelas) n.className = kelas; if (teks !== undefined) n.textContent = teks; return n; };
    const ikon = id => {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('class', 'ikon'); s.setAttribute('aria-hidden', 'true');
        const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        u.setAttribute('href', '#' + id);
        s.append(u);
        return s;
    };

    // tunjuk: { tab: nama tab dashboard, target: selector tombol yang disorot, label }
    const KATEGORI = [
        { id: 'teman', nama: 'Teman', ket: 'Tambah dan atur teman', ikon: 'i-kontak', topik: [
            { judul: 'Menambah teman', langkah: [
                'Buka tab Teman.', 'Tekan "Tambah teman".',
                'Masukkan username temanmu, atau bagikan kode QR / tautan milikmu.', 'Setelah diterima, kalian bisa saling chat.'
            ], tunjuk: { tab: 'teman', target: '#btn-tambah-teman', label: 'Tunjukkan tombol Tambah teman' } },
            { judul: 'Mengatur username', langkah: [
                'Buka Pengaturan, lalu kartu profil di bagian atas.', 'Pilih Username dan isi nama yang kamu mau.',
                'Tanda "tersedia" atau "sudah dipakai" muncul saat kamu mengetik.'
            ] },
            { judul: 'Memblokir seseorang', langkah: [
                'Buka chat dengan orang itu, lalu menu di bagian atas chat.', 'Pilih Blokir.',
                'Daftar blokir dibuka dari menu titik tiga di atas daftar obrolan; dari sana blokir bisa dibuka lagi.'
            ] }
        ] },
        { id: 'chat', nama: 'Chat', ket: 'Kirim dan kelola pesan', ikon: 'i-chat', topik: [
            { judul: 'Mengirim foto, dokumen, polling, atau lokasi', langkah: [
                'Buka sebuah chat.', 'Tekan tombol + di sebelah kotak pesan.', 'Pilih jenis lampiran, lalu kirim.'
            ], tunjuk: { tab: 'chat', target: '#btn-lampir', label: 'Tunjukkan tombol +' } },
            { judul: 'Memakai kamera', langkah: [
                'Tekan + lalu pilih Kamera.', 'Di komputer, dialog kamera terbuka; izinkan akses kamera di browser.',
                'Tekan "Ambil foto", lalu kirim. Di HP, kamera bawaan yang terbuka.'
            ] },
            { judul: 'Membalas, mengedit, meneruskan, atau menyematkan pesan', langkah: [
                'Klik kanan (atau tekan lama di HP) pada pesan.', 'Pilih Balas, Edit, Teruskan, atau Sematkan.',
                'Sematan gratis terbatas; Premium menambah sampai 5 sematan.'
            ] },
            { judul: 'Memformat teks', langkah: [
                'Pilih teks di kotak pesan.', 'Pakai Ctrl+B (tebal), Ctrl+I (miring), Ctrl+U (garis bawah), atau panel format.',
                'Teks ||beku|| tertutup es sampai pembaca mengkliknya, lalu esnya retak dan pecah.'
            ] },
            { judul: 'Mencari pesan', langkah: [
                'Buka tab Chat.', 'Tekan menu titik tiga di bagian atas daftar obrolan.', 'Pilih "Cari semua pesan" lalu ketik kata kunci.',
                'Hasil dari chat pribadi dan grup tampil bersama; pilih satu untuk melompat ke pesannya.'
            ], tunjuk: { tab: 'chat', target: '#trigger-menu-utama', label: 'Tunjukkan menu titik tiga' } }
        ] },
        { id: 'grup', nama: 'Grup', ket: 'Server, channel, undangan', ikon: 'i-grup', topik: [
            { judul: 'Membuat grup', langkah: [
                'Buka tab Grup.', 'Tekan "+ Buat grup".', 'Isi nama dan pilih pengaturannya.'
            ], tunjuk: { tab: 'grup', target: '#btn-buat-grup', label: 'Tunjukkan tombol Buat grup' } },
            { judul: 'Bergabung dengan kode undangan', langkah: [
                'Buka tab Grup.', 'Tekan "Gabung grup".', 'Tempel kode atau tautan undangan dari temanmu.'
            ], tunjuk: { tab: 'grup', target: '#btn-gabung-grup', label: 'Tunjukkan tombol Gabung grup' } },
            { judul: 'Menelepon di channel', langkah: [
                'Masuk ke channel suara atau mulai panggilan di grup.', 'Izinkan mikrofon (dan kamera bila perlu).',
                'Pakai tombol di layar panggilan untuk membisukan atau menyalakan kamera.'
            ] }
        ] },
        { id: 'papan', nama: 'Papan gambar', ket: 'Gambar bareng', ikon: 'i-edit-grup', topik: [
            { judul: 'Membuat papan gambar', langkah: [
                'Di chat, tekan tombol +.', 'Pilih Papan gambar dan tentukan siapa yang boleh menggambar.', 'Kirim; papan terbuka dari kartu di percakapan.'
            ] },
            { judul: 'Menu radial (palet cepat)', langkah: [
                'Klik kanan di kanvas, atau tekan tombol bulat di pojok kiri bawah.',
                'Lingkaran dalam berisi alat; lingkaran luar berisi 8 warna terakhir.',
                'Putar roda mouse saat menu terbuka untuk mengubah ketebalan. Esc menutup.'
            ] },
            { judul: 'Mengurungkan dan menggeser', langkah: [
                'Ctrl+Z mengurungkan, Ctrl+Y mengulang.', 'Tahan Spasi lalu seret untuk menggeser kanvas.', 'Gulir atau cubit untuk memperbesar.'
            ] }
        ] },
        { id: 'tampilan', nama: 'Tampilan & Premium', ket: 'Tema dan hiasan', ikon: 'i-tema', topik: [
            { judul: 'Mengganti tema', langkah: [
                'Buka Pengaturan.', 'Pilih Tema & tampilan.', 'Ketuk tema yang kamu suka; pratinjau langsung terlihat.'
            ], tunjuk: { setelan: 'tema', label: 'Buka Tema & tampilan' } },
            { judul: 'Tema premium', langkah: [
                'Tema berlabel Premium perlu langganan.', 'Buka Premium dari Tema & tampilan atau kartu profil.', 'Setelah aktif, semua tema premium bisa dipakai di semua perangkatmu.'
            ] },
            { judul: 'Mengurangi gerakan', langkah: [
                'Aktifkan "kurangi gerakan" di pengaturan sistem operasi.', 'Efek hiasan tema, kilau, dan animasi dimatikan otomatis.'
            ] }
        ] },
        { id: 'akun', nama: 'Akun & keamanan', ket: 'Login dan privasi', ikon: 'i-lock', topik: [
            { judul: 'Menautkan akun Google', langkah: [
                'Buka halaman Akun dari Pengaturan.', 'Pilih Keamanan.', 'Tekan "Tautkan Google" dan pakai akun Google dengan email yang sama.'
            ], tunjuk: { setelan: 'akun', label: 'Buka Akun' } },
            { judul: 'Mengatur privasi', langkah: [
                'Buka Pengaturan > Privasi.', 'Atur siapa yang melihat status, foto, dan bio.', 'Daftar blokir juga bisa dibuka dari sini.'
            ], tunjuk: { setelan: 'privasi', label: 'Buka Privasi' } }
        ] },
        { id: 'panggilan', nama: 'Panggilan', ket: 'Suara dan video', ikon: 'i-phone', topik: [
            { judul: 'Menelepon teman', langkah: [
                'Buka chat dengan temanmu.', 'Tekan ikon telepon atau video di bagian atas chat.', 'Izinkan mikrofon dan kamera bila diminta.'
            ] },
            { judul: 'Riwayat panggilan', langkah: [
                'Buka tab Telepon.', 'Panggilan sebelumnya tampil beserta waktu dan durasinya.'
            ], tunjuk: { tab: 'telepon', target: '#panel-tab-telepon', label: 'Buka tab Telepon' } }
        ] },
        { id: 'penyimpanan', nama: 'Penyimpanan', ket: 'Data dan cadangan', ikon: 'i-disk', topik: [
            { judul: 'Melihat pemakaian penyimpanan', langkah: [
                'Buka Pengaturan > Penyimpanan & data.', 'Kartu statistik menunjukkan total, rincian foto, video, pesan suara, dokumen, dan percakapan terbesar.'
            ], tunjuk: { setelan: 'penyimpanan', label: 'Buka Penyimpanan & data' } },
            { judul: 'Mencadangkan dan memulihkan', langkah: [
                'Di Penyimpanan & data, tekan "Unduh cadangan" untuk menyimpan berkas JSON.', 'Untuk memulihkan, pilih "Pulihkan cadangan" lalu pilih berkas JSON itu.'
            ] }
        ] }
    ];

    const kecil = s => String(s).toLowerCase();

    function tunjukkan(petunjuk) {
        if (petunjuk.setelan) {
            document.querySelector('.settings-row-item[data-fitur="' + petunjuk.setelan + '"]')?.click();
            return;
        }
        if (typeof tutupSetelan === 'function') tutupSetelan();
        if (typeof pilihTabDashboard === 'function') pilihTabDashboard(petunjuk.tab);
        let coba = 0;
        const cari = () => {
            const el = document.querySelector(petunjuk.target);
            if (!el || !el.getClientRects().length) { if (++coba < 10) setTimeout(cari, 120); return; }
            el.scrollIntoView({ block: 'center', behavior: 'smooth' });
            el.classList.remove('bantuan-sorot');
            void el.offsetWidth;
            el.classList.add('bantuan-sorot');
            setTimeout(() => el.classList.remove('bantuan-sorot'), 3300);
        };
        setTimeout(cari, 120);
    }

    function bangun() {
        const akar = buat('div', 'bantuan');
        const atas = buat('div', 'bantuan-atas');
        // div, bukan label: .subhalaman-form label dijadikan grid oleh navigasi.css dan merusak baris cari
        const cari = buat('div', 'bantuan-cari');
        const kolom = buat('input');
        kolom.type = 'search'; kolom.placeholder = 'Cari bantuan, mis. "tema" atau "kamera"';
        kolom.autocomplete = 'off'; kolom.setAttribute('aria-label', 'Cari bantuan');
        // gaya inline: menang atas ".subhalaman-form input" (navigasi.css) dan "input" global (style.css)
        kolom.style.cssText = 'flex:1;min-width:0;width:auto;height:auto;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;outline:0;font-size:1rem;line-height:1.2';
        cari.style.cssText = 'display:flex;align-items:center;gap:10px';
        cari.append(ikon('i-search'), kolom);

        const tur = buat('button', 'bantuan-tur');
        tur.type = 'button';
        const teksTur = buat('span');
        teksTur.append(buat('b', '', 'Mulai tur singkat'), buat('small', '', '7 langkah mengenal Ngumpul'));
        tur.append(ikon('i-info'), teksTur);
        tur.addEventListener('click', () => window.NgumpulTur?.mulai());
        atas.append(cari, tur);

        const isi = buat('div', 'bantuan-isi-utama');
        akar.append(atas, isi);

        function kartuTopik(kat, t) {
            const k = buat('article', 'bantuan-topik-kartu');
            k.append(buat('h4', '', t.judul));
            const ol = buat('ol', 'bantuan-langkah');
            t.langkah.forEach(l => ol.append(buat('li', '', l)));
            k.append(ol);
            if (t.tunjuk) {
                const b = buat('button', 'bantuan-tunjuk');
                b.type = 'button';
                b.append(ikon('i-focus'), document.createTextNode(t.tunjuk.label || 'Tunjukkan caranya'));
                b.addEventListener('click', () => tunjukkan(t.tunjuk));
                k.append(b);
            }
            return k;
        }

        function beranda() {
            atas.hidden = false;
            const grid = buat('div', 'bantuan-grid');
            KATEGORI.forEach(kat => {
                const b = buat('button', 'bantuan-kartu');
                b.type = 'button';
                const ik = buat('span', 'bantuan-ikon'); ik.append(ikon(kat.ikon));
                const teks = buat('span', 'bantuan-kartu-teks');
                teks.append(buat('b', '', kat.nama), buat('small', '', kat.ket));
                b.append(ik, teks);
                b.addEventListener('click', () => detail(kat));
                grid.append(b);
            });
            isi.replaceChildren(grid, buat('p', 'bantuan-kaki', 'Belum ketemu? Cari dengan kata kunci di atas.'));
        }

        function detail(kat) {
            atas.hidden = true;
            const kembali = buat('button', 'bantuan-kembali');
            kembali.type = 'button';
            kembali.append(ikon('i-back'), document.createTextNode('Semua topik'));
            kembali.addEventListener('click', beranda);
            const kepala = buat('div', 'bantuan-kepala');
            const ik = buat('span', 'bantuan-ikon besar'); ik.append(ikon(kat.ikon));
            kepala.append(ik, buat('h3', '', kat.nama));
            const daftar = buat('div', 'bantuan-isi');
            kat.topik.forEach(t => daftar.append(kartuTopik(kat, t)));
            isi.replaceChildren(kembali, kepala, daftar);
        }

        function hasilCari(q) {
            atas.hidden = false;
            const kata = kecil(q).split(/\s+/).filter(Boolean);
            const daftar = buat('div', 'bantuan-isi');
            KATEGORI.forEach(kat => kat.topik.forEach(t => {
                const jerami = kecil([kat.nama, kat.ket, t.judul, ...t.langkah].join(' '));
                if (kata.every(w => jerami.includes(w))) {
                    const k = kartuTopik(kat, t);
                    k.prepend(buat('span', 'bantuan-asal', kat.nama));
                    daftar.append(k);
                }
            }));
            isi.replaceChildren(daftar.children.length ? daftar : buat('p', 'bantuan-kosong', 'Tidak ada topik yang cocok dengan "' + q + '". Coba kata lain.'));
        }

        kolom.addEventListener('input', () => { const q = kolom.value.trim(); q ? hasilCari(q) : beranda(); });
        beranda();
        return akar;
    }

    return { buat: bangun, kategori: KATEGORI };
})();
