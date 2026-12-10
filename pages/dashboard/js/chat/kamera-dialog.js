/*
 * kamera-dialog.js - menu + > Kamera di komputer membuka kamera sungguhan (dialog ambil foto),
 * bukan pemilih berkas. Di HP (layar sentuh) tetap memakai kamera bawaan lewat input capture.
 *
 * Cara kerja: klik pada #input-kamera-dm dicegat (fase capture). Hasil foto dimasukkan ke input itu
 * lewat DataTransfer lalu event "change" dikirim, jadi alur di dm-ui.js tidak berubah.
 * Kalau kamera tidak tersedia / izin ditolak, dialog menawarkan "Pilih berkas".
 */
(() => {
    const input = document.getElementById('input-kamera-dm');
    if (!input) return;

    const bisaKamera = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const layarSentuh = matchMedia('(pointer: coarse)').matches;
    let lewati = false;   // true = biarkan klik membuka pemilih berkas bawaan
    let terbuka = false;

    const buat = (tag, kelas, teks) => {
        const n = document.createElement(tag);
        if (kelas) n.className = kelas;
        if (teks) n.textContent = teks;
        return n;
    };

    function pesanGalat(error) {
        if (['NotAllowedError', 'PermissionDeniedError', 'SecurityError'].includes(error && error.name))
            return 'Izin kamera ditolak. Izinkan kamera di pengaturan situs browser, atau pilih berkas foto.';
        if (['NotFoundError', 'DevicesNotFoundError'].includes(error && error.name))
            return 'Kamera tidak ditemukan di perangkat ini. Kamu bisa memilih berkas foto.';
        if (['NotReadableError', 'TrackStartError'].includes(error && error.name))
            return 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, atau pilih berkas foto.';
        return 'Kamera tidak bisa dibuka. Kamu bisa memilih berkas foto.';
    }

    function bukaDialog() {
        if (terbuka) return;
        terbuka = true;

        const dialog = buat('dialog', 'kamera-dialog');
        const isi = buat('div', 'kamera-isi');
        const judul = buat('h2', 'kamera-judul', 'Ambil foto');
        dialog.setAttribute('aria-label', 'Ambil foto dengan kamera');
        const layar = buat('div', 'kamera-layar');
        const video = buat('video', 'cermin');
        video.autoplay = true; video.muted = true; video.playsInline = true;
        const pesan = buat('div', 'kamera-pesan', 'Membuka kamera…');
        pesan.setAttribute('role', 'status');
        layar.append(video, pesan);

        const aksi = buat('div', 'kamera-aksi');
        const kiri = buat('div', 'kiri');
        const ganti = buat('button', 'kamera-tombol', 'Ganti kamera');
        ganti.type = 'button'; ganti.hidden = true;
        kiri.append(ganti);
        const kanan = buat('div', 'kanan');
        const berkas = buat('button', 'kamera-tombol', 'Pilih berkas');
        berkas.type = 'button';
        const batal = buat('button', 'kamera-tombol', 'Batal');
        batal.type = 'button';
        const ambil = buat('button', 'kamera-tombol utama', 'Ambil foto');
        ambil.type = 'button'; ambil.disabled = true;
        kanan.append(berkas, batal, ambil);
        aksi.append(kiri, kanan);
        isi.append(judul, layar, aksi);
        dialog.append(isi);
        document.body.append(dialog);

        let aliran = null;
        let urutan = 0;
        let daftarKamera = [];
        let indeks = 0;

        const hentikan = () => { if (aliran) aliran.getTracks().forEach(t => t.stop()); aliran = null; video.srcObject = null; };
        const tutup = () => { hentikan(); if (dialog.open) dialog.close(); };

        async function nyalakan(idPerangkat) {
            const ini = ++urutan;
            hentikan();
            ambil.disabled = true;
            pesan.hidden = false; pesan.textContent = 'Membuka kamera…';
            try {
                const aliranBaru = await navigator.mediaDevices.getUserMedia({
                    video: idPerangkat ? { deviceId: { exact: idPerangkat } } : { facingMode: 'user' }, audio: false
                });
                if (ini !== urutan || !dialog.open) { aliranBaru.getTracks().forEach(t => t.stop()); return; }
                aliran = aliranBaru;
                video.srcObject = aliran;
                await video.play().catch(() => {});
                const pengaturan = aliran.getVideoTracks()[0]?.getSettings?.() || {};
                video.classList.toggle('cermin', pengaturan.facingMode !== 'environment');
                pesan.hidden = true;
                ambil.disabled = false;
                // setelah izin diberikan, nama perangkat baru tersedia
                daftarKamera = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
                const aktif = pengaturan.deviceId;
                indeks = Math.max(0, daftarKamera.findIndex(d => d.deviceId === aktif));
                ganti.hidden = daftarKamera.length < 2;
            } catch (error) {
                if (ini !== urutan) return;
                pesan.hidden = false; pesan.textContent = pesanGalat(error);
            }
        }

        ganti.addEventListener('click', () => {
            if (daftarKamera.length < 2) return;
            indeks = (indeks + 1) % daftarKamera.length;
            nyalakan(daftarKamera[indeks].deviceId);
        });

        ambil.addEventListener('click', () => {
            if (!video.videoWidth) return;
            const kanvas = document.createElement('canvas');
            kanvas.width = video.videoWidth; kanvas.height = video.videoHeight;
            const gambar = kanvas.getContext('2d');
            // pratinjau dicerminkan seperti kaca, tetapi foto yang dikirim tidak dibalik (teks tetap terbaca)
            gambar.drawImage(video, 0, 0);
            ambil.disabled = true;
            kanvas.toBlob(blob => {
                if (!blob) { ambil.disabled = false; return; }
                const file = new File([blob], 'foto-kamera-' + Date.now() + '.jpg', { type: 'image/jpeg' });
                const wadah = new DataTransfer();
                wadah.items.add(file);
                input.files = wadah.files;
                tutup();
                input.dispatchEvent(new Event('change', { bubbles: true }));
            }, 'image/jpeg', 0.92);
        });

        berkas.addEventListener('click', () => {
            tutup();
            lewati = true;
            input.click();
            lewati = false;
        });
        batal.addEventListener('click', tutup);
        dialog.addEventListener('close', () => { hentikan(); dialog.remove(); terbuka = false; });
        dialog.addEventListener('click', e => { if (e.target === dialog) tutup(); });

        dialog.showModal();
        batal.focus();
        nyalakan();
    }

    // fase capture: jalan sebelum pemilih berkas bawaan terbuka
    input.addEventListener('click', event => {
        if (lewati || layarSentuh || !bisaKamera) return;
        event.preventDefault();
        bukaDialog();
    }, true);

    window.NgumpulKamera = { buka: bukaDialog };
})();
