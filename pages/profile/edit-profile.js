// KUNCI_MEDIA, KUNCI_SOSMED, bacaMedia ada di assets/js/storage.js

function tulisMedia(idUser, data) {
    try { localStorage.setItem(KUNCI_MEDIA + idUser, JSON.stringify(data)); return true; }
    catch (e) { return false; } // penyimpanan penuh / diblokir
}
function adaGambar(v) { return typeof v === 'string' && /^(https?:\/\/|data:image\/jpeg;base64,)/i.test(v); }

(() => {
    // harus login; profil dibaca dan ditulis per akun
    const user = getUserAktif();
    const KUNCI_DRAFT = 'draft_profil_edit:' + user.id;
    const profil = getProfil(user.id);

    const inputNama = document.getElementById('input-nama-user');
    const valEl = {
        username: document.getElementById('val-username'),
        bio: document.getElementById('val-bio')
    };
    const usernameKosong = valEl.username.textContent;
    const bioKosong = valEl.bio.textContent;

    // ===== Draft: simpan sementara & pulihkan =====
    function simpanDraft() {
        try {
            sessionStorage.setItem(KUNCI_DRAFT, JSON.stringify({
                nama: inputNama.value,
                username: valEl.username.textContent,
                bio: valEl.bio.textContent
            }));
        } catch (e) {}
    }
    function hapusDraft() {
        try { sessionStorage.removeItem(KUNCI_DRAFT); } catch (e) {}
    }

    // ===== Muat data: draft dulu, kalau tidak ada pakai data tersimpan =====
    let draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(KUNCI_DRAFT)); } catch (e) {}

    function ambil(field) {
        if (draft && draft[field] != null) return draft[field];
        return profil[field];
    }

    const namaAwal = ambil('nama');
    if (namaAwal && inputNama) inputNama.value = namaAwal;

    ['username', 'bio'].forEach(field => {
        const nilai = ambil(field);
        if (nilai && valEl[field]) valEl[field].textContent = nilai;
    });

    // Nama diketik -> draft ikut diperbarui, penghitung huruf ikut berubah
    const hitungNama = document.getElementById('hitung-nama');
    const segarkanHitung = () => {
        if (!inputNama || !hitungNama) return;
        const n = inputNama.value.length;
        hitungNama.textContent = n + '/' + (inputNama.maxLength || 60);
        hitungNama.classList.toggle('hampir', n >= (inputNama.maxLength || 60) - 8);
    };
    if (inputNama) inputNama.addEventListener('input', () => { simpanDraft(); segarkanHitung(); });
    segarkanHitung();

    // ===== Tombol kembali ke Panel Pengaturan (draft dibuang) =====
    const btnBack = document.getElementById('btn-back-dashboard');
    if (btnBack) {
        btnBack.addEventListener('click', () => {
            hapusDraft();
            window.location.replace('../dashboard/dashboard.html#settings');
        });
    }

    // ===== Menuju Tautan Media Sosial (draft dipertahankan) =====
    const navToSocial = document.getElementById('nav-to-social');
    if (navToSocial) {
        navToSocial.addEventListener('click', () => {
            simpanDraft();
            window.location.href = 'social-links.html';
        });
    }

    // ===== Banner & Avatar: crop -> simpan localStorage -> tampil langsung =====
    const inputBanner = document.getElementById('input-banner');
    const bannerContainer = document.getElementById('banner-preview-container');
    const inputAvatar = document.getElementById('input-avatar');
    const imgAvatarOutput = document.getElementById('img-avatar-output');
    const avatarDefaultIcon = document.querySelector('.avatar-default-icon');

    const avatarContainer = document.getElementById('avatar-preview-container');
    let bannerSaatIni = '';
    function tampilkanAvatar(dataUrl) {
        if (!adaGambar(dataUrl) || !imgAvatarOutput) return;
        imgAvatarOutput.src = dataUrl;
        imgAvatarOutput.style.display = 'block';
        if (avatarDefaultIcon) avatarDefaultIcon.style.display = 'none';
        jadikanBisaDibuka(avatarContainer, () => imgAvatarOutput.src, 'Foto profil');
    }
    function tampilkanBanner(dataUrl) {
        if (!adaGambar(dataUrl) || !bannerContainer) return;
        bannerContainer.style.backgroundImage = 'url(' + JSON.stringify(dataUrl) + ')';
        bannerSaatIni = dataUrl;
        jadikanBisaDibuka(bannerContainer, () => bannerSaatIni, 'Banner');
    }

    // --- Penampil foto: ketuk foto profil atau banner untuk melihatnya penuh ---
    function bukaFoto(src, judul) {
        if (!adaGambar(src)) return;
        const dialog = document.createElement('dialog');
        dialog.className = 'foto-profil-viewer';
        dialog.setAttribute('aria-label', judul);
        const kepala = document.createElement('header');
        const teks = document.createElement('strong');
        teks.textContent = judul;
        const tutup = document.createElement('button');
        tutup.type = 'button';
        tutup.className = 'foto-profil-tutup';
        tutup.setAttribute('aria-label', 'Tutup');
        tutup.textContent = '×';
        kepala.append(teks, tutup);
        const panggung = document.createElement('div');
        panggung.className = 'foto-profil-panggung';
        const img = document.createElement('img');
        img.alt = judul;
        img.src = src;
        panggung.append(img);
        dialog.append(kepala, panggung);
        img.addEventListener('click', () => dialog.classList.toggle('zoom'));
        panggung.addEventListener('click', e => { if (e.target === panggung) dialog.close(); });
        tutup.addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener('close', () => dialog.remove());
        document.body.append(dialog);
        dialog.showModal();
        tutup.focus({ preventScroll: true });
    }
    function jadikanBisaDibuka(node, ambilSrc, judul) {
        if (!node) return;
        node.classList.add('foto-bisa-dibuka');
        node.setAttribute('role', 'button');
        node.tabIndex = 0;
        node.setAttribute('aria-label', 'Lihat ' + judul.toLowerCase());
        // tombol kamera dan "Ganti banner" tetap membuka pemilih berkas, bukan penampil
        node.onclick = e => { if (!e.target.closest('label, input, button')) bukaFoto(ambilSrc(), judul); };
        node.onkeydown = e => {
            if (e.target !== node || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            bukaFoto(ambilSrc(), judul);
        };
    }

    // muat gambar yang pernah tersimpan
    const mediaTersimpan = bacaMedia(user.id);
    tampilkanAvatar(mediaTersimpan.avatar || user.avatar);
    tampilkanBanner(mediaTersimpan.banner);

    // --- Cropper (vanilla JS, tanpa library) ---
    const overlay = document.getElementById('crop-overlay');
    const canvas = document.getElementById('crop-canvas');
    const ctx = canvas.getContext('2d');
    const zoomRange = document.getElementById('crop-zoom-range');
    const judulCrop = document.getElementById('crop-judul');
    const petunjukCrop = document.getElementById('crop-petunjuk');
    const btnBatalCrop = document.getElementById('crop-batal');
    const btnTerapkanCrop = document.getElementById('crop-terapkan');

    // bentuk: 'lingkaran' (foto profil 1:1) atau 'persegi' (banner 16:9, seperti banner profil WhatsApp).
    // Di layar ponsel hanya strip tengah (sekitar 2,13:1) yang tampil, dan foto profil menutup tengah bawah.
    // Karena itu bingkai banner memakai panduan area aman (lihat gambar()).
    const RASIO_STRIP = 2.13;
    const MODE = {
        avatar: { bentuk: 'lingkaran', rasio: 1, keluar: [400, 400], judul: 'Potong foto profil', kunci: 'avatar' },
        banner: { bentuk: 'persegi', rasio: 16 / 9, keluar: [1280, 720], judul: 'Potong banner', kunci: 'banner', panduan: true }
    };

    const c = {            // state cropper
        mode: null, img: null, fx: 0, fy: 0, fw: 0, fh: 0, // frame seleksi (koordinat stage)
        W: 0, H: 0, dpr: 1, minS: 1, zoom: 1, ox: 0, oy: 0, // ukuran stage, skala dasar, zoom, posisi gambar
        pointers: new Map(), jarakAwal: 0, zoomAwal: 1
    };

    const skala = () => c.minS * c.zoom;

    function batasi() { // gambar harus selalu menutup seluruh frame
        const s = skala();
        const lebar = c.img.naturalWidth * s, tinggi = c.img.naturalHeight * s;
        c.ox = Math.min(c.fx, Math.max(c.fx + c.fw - lebar, c.ox));
        c.oy = Math.min(c.fy, Math.max(c.fy + c.fh - tinggi, c.oy));
    }

    function gambar() {
        const { W, H, fx, fy, fw, fh } = c;
        ctx.setTransform(c.dpr, 0, 0, c.dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const s = skala();
        ctx.drawImage(c.img, c.ox, c.oy, c.img.naturalWidth * s, c.img.naturalHeight * s);

        // lapisan gelap di luar seleksi (lubang berbentuk lingkaran / persegi panjang)
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        if (c.mode.bentuk === 'lingkaran') ctx.arc(fx + fw / 2, fy + fh / 2, fw / 2, 0, Math.PI * 2, true);
        else ctx.rect(fx, fy, fw, fh);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fill('evenodd');
        ctx.restore();

        // garis tepi seleksi
        ctx.beginPath();
        if (c.mode.bentuk === 'lingkaran') ctx.arc(fx + fw / 2, fy + fh / 2, fw / 2, 0, Math.PI * 2);
        else ctx.rect(fx, fy, fw, fh);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#fff';
        ctx.stroke();

        if (c.mode.panduan) gambarPanduanBanner();
    }

    // Panduan area aman banner: pita atas dan bawah akan terpotong di ponsel, setengah lingkaran di tengah bawah
    // adalah tempat foto profil.
    function gambarPanduanBanner() {
        const { fx, fy, fw, fh } = c;
        const tinggiStrip = fw / RASIO_STRIP;
        const sisa = Math.max(0, (fh - tinggiStrip) / 2);
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.fillRect(fx, fy, fw, sisa);
        ctx.fillRect(fx, fy + fh - sisa, fw, sisa);
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.moveTo(fx, fy + sisa); ctx.lineTo(fx + fw, fy + sisa);
        ctx.moveTo(fx, fy + fh - sisa); ctx.lineTo(fx + fw, fy + fh - sisa);
        ctx.stroke();
        const r = fw * 0.108; // foto profil 84 px pada kartu 390 px
        const cx = fx + fw / 2, cy = fy + fh - sisa;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText('Tampil di HP', fx + 8, fy + sisa + 6);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText('Foto profil', cx, cy - 6);
        ctx.restore();
    }

    function ubahZoom(zoomBaru) {
        zoomBaru = Math.min(4, Math.max(1, zoomBaru));
        // pertahankan titik di tengah frame supaya zoom terasa natural
        const px = c.fx + c.fw / 2, py = c.fy + c.fh / 2;
        const sLama = skala();
        const titikX = (px - c.ox) / sLama, titikY = (py - c.oy) / sLama;
        c.zoom = zoomBaru;
        const sBaru = skala();
        c.ox = px - titikX * sBaru;
        c.oy = py - titikY * sBaru;
        batasi();
        zoomRange.value = String(c.zoom);
        gambar();
    }

    function siapkanStage() {
        const lebarMaks = Math.min(420, window.innerWidth - 68);
        c.W = Math.max(220, lebarMaks);
        if (c.mode.bentuk === 'lingkaran') {
            c.H = c.W;
            c.fw = c.fh = Math.round(c.W * 0.8);
        } else {
            c.fw = c.W - 32;
            c.fh = Math.round(c.fw / c.mode.rasio);
            c.H = c.fh + 32;
        }
        c.fx = Math.round((c.W - c.fw) / 2);
        c.fy = Math.round((c.H - c.fh) / 2);
        c.dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(c.W * c.dpr);
        canvas.height = Math.round(c.H * c.dpr);
        canvas.style.width = c.W + 'px';
        canvas.style.height = c.H + 'px';

        c.minS = Math.max(c.fw / c.img.naturalWidth, c.fh / c.img.naturalHeight); // "cover"
        c.zoom = 1;
        c.ox = c.fx + (c.fw - c.img.naturalWidth * c.minS) / 2; // mulai di tengah
        c.oy = c.fy + (c.fh - c.img.naturalHeight * c.minS) / 2;
        zoomRange.value = '1';
        batasi();
        gambar();
    }

    function bukaCrop(file, kunciMode, inputEl) {
        if (!file) return;
        if (!file.type.startsWith('image/')) { alert('File harus berupa gambar (JPG, PNG, atau WebP).'); inputEl.value = ''; return; }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            c.mode = MODE[kunciMode];
            c.img = img;
            judulCrop.textContent = c.mode.judul;
            petunjukCrop.textContent = c.mode.bentuk === 'lingkaran'
                ? 'Geser gambar agar wajah berada di dalam lingkaran, lalu atur zoom.'
                : 'Rasio 16:9 (ideal 1920 × 1080). Bagian yang terang di antara garis putus-putus yang tampil di HP. Hindari menaruh teks di bawah foto profil.';
            overlay.hidden = false;
            document.body.style.overflow = 'hidden';
            siapkanStage();
            btnTerapkanCrop.focus();
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            alert('Gambar tidak bisa dibuka. Coba file lain.');
        };
        img.src = url;
        inputEl.value = ''; // supaya file yang sama bisa dipilih lagi
    }

    function tutupCrop() {
        overlay.hidden = true;
        document.body.style.overflow = '';
        c.img = null;
        c.pointers.clear();
    }

    async function terapkanCrop() {
        if (!c.img || btnTerapkanCrop.disabled) return;
        const [ow, oh] = c.mode.keluar;
        const out = document.createElement('canvas');
        out.width = ow; out.height = oh;
        const octx = out.getContext('2d');
        octx.fillStyle = '#fff';
        octx.fillRect(0, 0, ow, oh);
        const s = skala();
        const sx = (c.fx - c.ox) / s, sy = (c.fy - c.oy) / s; // area gambar asli di dalam frame
        octx.drawImage(c.img, sx, sy, c.fw / s, c.fh / s, 0, 0, ow, oh);
        const type = c.mode.kunci;
        // server menerima paling besar 512 KB setelah dekode: turunkan kualitas bertahap sampai muat
        let data = '';
        for (const mutu of [0.86, 0.76, 0.66, 0.56, 0.46]) {
            data = out.toDataURL('image/jpeg', mutu);
            if (data.length * 0.75 < 500000) break;
        }
        btnTerapkanCrop.disabled = btnBatalCrop.disabled = true;
        try {
            const { url } = await NgumpulAuth.api('profile/media', { method: 'POST', body: { type, data } });
            tulisMedia(user.id, { ...bacaMedia(user.id), [type]: url });
            if (type === 'avatar') tampilkanAvatar(url);
            else tampilkanBanner(url);
            tutupCrop();
            tampilkanToast('Foto disimpan', 'Foto profil diperbarui.');
        } catch (error) {
            tampilkanToast('Foto gagal disimpan', error.status === 404 ? 'Unggahan foto belum tersedia di server.' : error.message);
        } finally { btnTerapkanCrop.disabled = btnBatalCrop.disabled = false; }

    }

    // interaksi: geser (1 jari / mouse), pinch (2 jari), roda mouse, slider
    canvas.addEventListener('pointerdown', (e) => {
        canvas.setPointerCapture(e.pointerId);
        c.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        canvas.classList.add('menggeser');
        if (c.pointers.size === 2) {
            const [p1, p2] = [...c.pointers.values()];
            c.jarakAwal = Math.hypot(p1.x - p2.x, p1.y - p2.y);
            c.zoomAwal = c.zoom;
        }
    });
    canvas.addEventListener('pointermove', (e) => {
        const p = c.pointers.get(e.pointerId);
        if (!p || !c.img) return;
        if (c.pointers.size === 1) {
            c.ox += e.clientX - p.x;
            c.oy += e.clientY - p.y;
            batasi();
            gambar();
        }
        p.x = e.clientX; p.y = e.clientY;
        if (c.pointers.size === 2 && c.jarakAwal) {
            const [p1, p2] = [...c.pointers.values()];
            ubahZoom(c.zoomAwal * (Math.hypot(p1.x - p2.x, p1.y - p2.y) / c.jarakAwal));
        }
    });
    const lepas = (e) => {
        c.pointers.delete(e.pointerId);
        if (c.pointers.size === 0) canvas.classList.remove('menggeser');
    };
    canvas.addEventListener('pointerup', lepas);
    canvas.addEventListener('pointercancel', lepas);
    canvas.addEventListener('wheel', (e) => {
        if (!c.img) return;
        e.preventDefault();
        ubahZoom(c.zoom * (e.deltaY < 0 ? 1.06 : 1 / 1.06));
    }, { passive: false });
    zoomRange.addEventListener('input', () => { if (c.img) ubahZoom(parseFloat(zoomRange.value)); });

    btnBatalCrop.addEventListener('click', tutupCrop);
    btnTerapkanCrop.addEventListener('click', terapkanCrop);
    overlay.addEventListener('click', (e) => { if (e.target === overlay && !btnTerapkanCrop.disabled) tutupCrop(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden && !btnTerapkanCrop.disabled) tutupCrop(); });

    if (inputAvatar) inputAvatar.addEventListener('change', (e) => bukaCrop(e.target.files[0], 'avatar', inputAvatar));
    if (inputBanner) inputBanner.addEventListener('change', (e) => bukaCrop(e.target.files[0], 'banner', inputBanner));

    // ===== Edit langsung di tempat (inline) =====
    document.querySelectorAll('.info-row-item[data-field]').forEach(row => {
        const field = row.getAttribute('data-field');
        const span = row.querySelector('.field-value');

        row.addEventListener('click', () => {
            if (row.querySelector('input')) return; // sudah aktif

            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'social-input-field';
            input.value = field === 'username' && span.textContent === usernameKosong ? '' : span.textContent;
            if (field === 'username') {
                input.maxLength = 25;
                input.autocapitalize = 'none';
                input.spellcheck = false;
            }
            if (field === 'bio') {
                input.maxLength = 500;
                if (span.textContent === bioKosong) input.value = '';
            }

            span.style.display = 'none';
            span.after(input);
            input.focus();
            input.select();

            let selesai = false;
            const tutup = (terima) => {
                if (selesai) return;
                selesai = true;
                let baru = input.value.trim();
                if (terima && (baru || field === 'bio')) {
                    if (field === 'username' && !baru.startsWith('@')) baru = '@' + baru;
                    span.textContent = baru || bioKosong;
                    simpanDraft();
                }
                input.remove();
                span.style.display = '';
            };

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') tutup(true);
                if (e.key === 'Escape') tutup(false);
            });
            input.addEventListener('blur', () => tutup(true));
        });
    });

        // ===== Ringkasan tautan media sosial di baris "Tautan media sosial" =====
    const ringkasanSosmed = document.querySelector('#nav-to-social .field-value');
    if (ringkasanSosmed) {
        try {
            const daftar = JSON.parse(localStorage.getItem(KUNCI_SOSMED + user.id)) || [];
            const nama = daftar.filter(t => t && t.url).map(t => t.nama);
            if (nama.length) ringkasanSosmed.textContent = nama.join(', ');
        } catch (e) {}
    }
    
    // ===== Notifikasi toast =====
    let timerToast;
    function tampilkanToast(judul = 'Profil tersimpan', pesan = 'Perubahan kamu berhasil disimpan.') {
        const toast = document.getElementById('toast-simpan');
        if (!toast) return;
        toast.querySelector('.toast-judul').textContent = judul;
        toast.querySelector('.toast-pesan').textContent = pesan;
        clearTimeout(timerToast);
        toast.classList.remove('tampil');
        void toast.offsetWidth;
        toast.classList.add('tampil');
        timerToast = setTimeout(() => toast.classList.remove('tampil'), 3000);
    }

    const btnSave = document.getElementById('btn-save-profile');
    let touched = Boolean(draft);
    document.addEventListener('input', event => {
        if (event.target === inputNama || event.target.closest('.info-row-item')) touched = true;
    });

    let mediaEdit = false;
    for (const input of [inputAvatar, inputBanner]) input?.addEventListener('change', () => { mediaEdit = true; });
    NgumpulAuth.api('profile').then(({ profile }) => {
        if (!mediaEdit) {
            const media = { avatar: profile.avatar || mediaTersimpan.avatar || user.avatar, banner: profile.banner || mediaTersimpan.banner };
            tulisMedia(user.id, media);
            tampilkanAvatar(media.avatar);
            tampilkanBanner(media.banner);
        }
        if (Array.isArray(profile.socialLinks) && ringkasanSosmed) {
            const names = profile.socialLinks.map(link => link.nama);
            if (names.length) ringkasanSosmed.textContent = names.join(', ');
        }

        const saved = { nama: profile.displayName || user.nama,
            username: profile.username ? '@' + profile.username : '', bio: profile.bio || '' };
        simpanProfil(user.id, saved);
        if (touched) return;
        inputNama.value = saved.nama;
        segarkanHitung();
        valEl.username.textContent = saved.username || usernameKosong;
        valEl.bio.textContent = saved.bio || bioKosong;
    }).catch(error => tampilkanToast('Profil gagal dimuat', error.message));

    btnSave.addEventListener('click', async () => {
        document.activeElement?.blur();
        const nilai = valEl.username.textContent;
        const username = nilai === usernameKosong ? '' : nilai.replace(/^@/, '').toLowerCase();
        if (!/^[a-z0-9_]{3,24}$/.test(username)) {
            tampilkanToast('Isi username', 'Gunakan 3–24 huruf, angka, atau garis bawah.');
            return;
        }
        btnSave.disabled = true;
        try {
            const profile = await NgumpulAuth.simpanProfil({
                username, displayName: inputNama.value.trim() || null,
                bio: valEl.bio.textContent === bioKosong ? null : valEl.bio.textContent
            });
            valEl.username.textContent = '@' + profile.username;
            simpanProfil(user.id, { nama: profile.displayName || user.nama,
                username: valEl.username.textContent, bio: profile.bio || '' });
            // Samakan nama akun (data login) dengan nama tampilan.
            if (profile.displayName) {
                try {
                    await NgumpulAuth.api('auth/update-user', { method: 'POST', body: { name: profile.displayName } });
                } catch (error) {
                    console.warn('Nama akun belum ikut diperbarui:', error);
                }
            }
            hapusDraft();
            tampilkanToast();
        } catch (error) {
            tampilkanToast('Profil gagal disimpan', error.status === 409
                ? 'Username sudah dipakai. Pilih username lain.' : error.message);
        } finally {
            btnSave.disabled = false;
        }
    });
})();
