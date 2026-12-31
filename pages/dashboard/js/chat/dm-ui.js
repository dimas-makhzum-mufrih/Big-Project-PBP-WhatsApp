const elDM = id => document.getElementById(id);
const statusDM = elDM('status-dm');
const muatUlangDM = elDM('muat-ulang-dm');
const indikatorKetikDM = elDM('dm-typing');
const statusPresenceDM = elDM('dm-presence');
let timerKetikDM;
let idDraftTerakhir;

function setStatusDM(peer, pesan, retry = false) {
    if (peer !== chatAktifId) return;
    statusDM.textContent = pesan;
    muatUlangDM.hidden = !retry;
}

function tampilkanErrorDM(peer, error) {
    setStatusDM(peer, NgumpulDM.label(error), true);
    if (error.status === 403) NgumpulTeman.muat().catch(() => {});
}

function tampilkanPresenceDM(peer, presence) {
    if (peer !== chatAktifId) return;
    const label = presence?.status === 'online' ? 'Online' : presence?.status === 'away'
        ? 'Sedang tidak aktif' : presence?.lastSeenAt ? 'Terakhir dilihat ' + new Date(presence.lastSeenAt).toLocaleString('id-ID') : '';
    statusPresenceDM.textContent = label;
    statusPresenceDM.hidden = !label;
}

async function bukaPercakapanDM(peer) {
    clearTimeout(timerKetikDM);
    indikatorKetikDM.hidden = true;
    tampilkanPresenceDM(peer);
    NgumpulAuth.api('presence/' + encodeURIComponent(peer)).then(({ presence }) => {
        tampilkanPresenceDM(peer, presence);
    }).catch(() => {});
    setStatusDM(peer, NgumpulDM.isLoaded(peer) ? '' : 'Memuat riwayat…');
    NgumpulDM.open(peer);
    NgumpulDM.pins(peer).catch(() => {});
    NgumpulDM.preference(peer).catch(() => {});
    try {
        await NgumpulDM.refresh(peer);
        setStatusDM(peer, '');
    } catch (error) { tampilkanErrorDM(peer, error); }
}

async function muatPesanLamaDM(peer, tombol) {
    tombol.disabled = true;
    try { await NgumpulDM.older(peer); }
    catch (error) {
        tombol.disabled = false;
        setStatusDM(peer, NgumpulDM.label(error));
    }
}

async function lompatKePesanDM(peer, id) {
    try {
        const ada = await NgumpulDM.locate(peer, id);
        if (chatAktifId !== peer) return;
        const baris = ada && [...boxListPesan.querySelectorAll('.message-row')]
            .find(item => item.dataset.messageId === id);
        if (!baris) { setStatusDM(peer, 'Pesan tidak tersedia.'); return; }
        baris.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        for (const node of boxListPesan.querySelectorAll('.pesan-cari-terpilih')) node.classList.remove('pesan-cari-terpilih');
        baris.classList.add('pesan-cari-terpilih');
        clearTimeout(timerSorotPesanCari);
        timerSorotPesanCari = setTimeout(() => baris.classList.remove('pesan-cari-terpilih'), 1400);
    } catch (error) { setStatusDM(peer, NgumpulDM.label(error)); }
}

function tombolDM(teks, tindakan, kelas = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dm-button ' + kelas;
    button.textContent = teks;
    button.addEventListener('click', () => tindakan(button));
    return button;
}

async function unduhLampiranDM(id, button) {
    if (!id || button.disabled) return;
    const peer = chatAktifId;
    button.disabled = true;
    try {
        const url = await NgumpulDM.download(id);
        const link = document.createElement('a');
        link.href = url;
        link.rel = 'noreferrer';
        link.download = '';
        link.click();
    } catch (error) { setStatusDM(peer, NgumpulDM.label(error, 'Lampiran gagal diunduh.')); }
    finally { button.disabled = false; }
}

function ikonSvgDM(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'ikon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#' + id);
    svg.append(use);
    return svg;
}

function ukuranFileDM(byte) {
    if (!byte) return '';
    if (byte < 1024) return byte + ' B';
    if (byte < 1048576) return (byte / 1024).toFixed(byte < 10240 ? 1 : 0) + ' KB';
    return (byte / 1048576).toFixed(1) + ' MB';
}

function waktuSuaraDM(detik) {
    if (!Number.isFinite(detik) || detik < 0) detik = 0;
    return Math.floor(detik / 60) + ':' + String(Math.floor(detik % 60)).padStart(2, '0');
}

// Pemutar pesan suara: tombol putar, bilah progres yang bisa digeser, durasi, dan kecepatan.
function buatPemutarSuaraDM(url) {
    const kotak = document.createElement('div');
    kotak.className = 'dm-content dm-suara';
    const audio = document.createElement('audio');
    audio.src = url;
    audio.preload = 'metadata';
    const putar = document.createElement('button');
    putar.type = 'button';
    putar.className = 'dm-suara-putar';
    putar.setAttribute('aria-label', 'Putar pesan suara');
    putar.append(ikonSvgDM('i-play'));
    const tengah = document.createElement('div');
    tengah.className = 'dm-suara-tengah';
    const bilah = document.createElement('input');
    bilah.type = 'range';
    bilah.min = '0';
    bilah.max = '1000';
    bilah.value = '0';
    bilah.className = 'dm-suara-bilah';
    bilah.setAttribute('aria-label', 'Posisi pesan suara');
    const waktu = document.createElement('span');
    waktu.className = 'dm-suara-waktu';
    waktu.textContent = '0:00';
    tengah.append(bilah, waktu);
    const laju = document.createElement('button');
    laju.type = 'button';
    laju.className = 'dm-suara-laju';
    laju.textContent = '1x';
    laju.setAttribute('aria-label', 'Ganti kecepatan putar');
    const kecepatan = [1, 1.5, 2];
    let urutLaju = 0;
    const gambar = () => {
        const total = Number.isFinite(audio.duration) ? audio.duration : 0;
        bilah.style.setProperty('--isi', (total ? audio.currentTime / total * 100 : 0) + '%');
        if (total) bilah.value = String(Math.round(audio.currentTime / total * 1000));
        waktu.textContent = audio.paused && !audio.currentTime ? waktuSuaraDM(total) : waktuSuaraDM(audio.currentTime);
    };
    const ikonPutar = main => {
        putar.replaceChildren(ikonSvgDM(main ? 'i-pause' : 'i-play'));
        putar.setAttribute('aria-label', main ? 'Jeda pesan suara' : 'Putar pesan suara');
        kotak.classList.toggle('dm-suara-main', main);
    };
    putar.addEventListener('click', () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); });
    audio.addEventListener('play', () => ikonPutar(true));
    audio.addEventListener('pause', () => ikonPutar(false));
    audio.addEventListener('ended', () => { audio.currentTime = 0; ikonPutar(false); gambar(); });
    audio.addEventListener('timeupdate', gambar);
    audio.addEventListener('loadedmetadata', gambar);
    bilah.addEventListener('input', () => {
        if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(bilah.value) / 1000;
        gambar();
    });
    laju.addEventListener('click', () => {
        urutLaju = (urutLaju + 1) % kecepatan.length;
        audio.playbackRate = kecepatan[urutLaju];
        laju.textContent = kecepatan[urutLaju] + 'x';
    });
    kotak.append(putar, tengah, laju, audio);
    return kotak;
}

function ikonFileDM(mime = '', nama = '') {
    const ekstensi = nama.split('.').pop().toLowerCase();
    if (mime.startsWith('video/')) return ['i-video', '#e0457b'];
    if (mime.startsWith('image/')) return ['i-image', '#3b82f6'];
    if (mime.startsWith('audio/')) return ['i-mic', '#14b8a6'];
    if (mime === 'application/pdf' || ekstensi === 'pdf') return ['i-file', '#ef4444'];
    if (['doc', 'docx', 'odt'].includes(ekstensi)) return ['i-file', '#2563eb'];
    if (['xls', 'xlsx', 'csv', 'ods'].includes(ekstensi)) return ['i-file', '#16a34a'];
    if (['ppt', 'pptx'].includes(ekstensi)) return ['i-file', '#f97316'];
    if (['zip', 'rar', '7z'].includes(ekstensi)) return ['i-file', '#a16207'];
    return ['i-file', '#7c5cfc'];
}

function buatLampiranDM(item) {
    const jenis = item.file?.mimeType?.split('/')[0];
    const bungkus = document.createElement('div');
    bungkus.className = 'dm-content dm-lampiran';
    if (jenis === 'audio' && item.file.previewUrl) {
        bungkus.className = 'dm-lampiran';
        bungkus.append(buatPemutarSuaraDM(item.file.previewUrl));
        return bungkus;
    }
    if (jenis === 'video' && item.file?.previewUrl) {
        const video = document.createElement('video');
        video.src = item.file.previewUrl;
        video.controls = true;
        video.preload = 'none';
        video.playsInline = true;
        video.className = 'dm-video';
        bungkus.append(video);
    }
    const kartu = document.createElement('div');
    kartu.className = 'dm-berkas';
    const [ikon, warna] = ikonFileDM(item.file?.mimeType || '', item.file?.fileName || '');
    const lingkar = document.createElement('span');
    lingkar.className = 'dm-berkas-ikon';
    lingkar.style.background = warna;
    lingkar.append(ikonSvgDM(ikon));
    const info = document.createElement('div');
    info.className = 'dm-berkas-info';
    const nama = document.createElement('strong');
    nama.textContent = item.file?.fileName || 'Lampiran';
    const rinci = document.createElement('small');
    const ekstensi = (item.file?.fileName || '').split('.').pop();
    rinci.textContent = [ekstensi && ekstensi !== item.file?.fileName ? ekstensi.toUpperCase() : '', ukuranFileDM(item.file?.sizeBytes)].filter(Boolean).join(' · ') || 'Berkas';
    info.append(nama, rinci);
    const unduh = tombolDM('', button => unduhLampiranDM(item.attachmentId, button));
    unduh.classList.add('dm-berkas-unduh');
    unduh.setAttribute('aria-label', 'Unduh ' + (item.file?.fileName || 'lampiran'));
    unduh.append(ikonSvgDM('i-download'));
    kartu.append(lingkar, info, unduh);
    bungkus.append(kartu);
    return bungkus;
}

function buatLokasiDM(location) {
    const tautan = 'https://www.openstreetmap.org/?' + new URLSearchParams({ mlat: location.lat, mlon: location.lng }) +
        '#map=16/' + location.lat + '/' + location.lng;
    const kartu = document.createElement('a');
    kartu.className = 'dm-content dm-lokasi';
    kartu.href = tautan;
    kartu.target = '_blank';
    kartu.rel = 'noopener noreferrer';
    const peta = document.createElement('span');
    peta.className = 'dm-lokasi-peta';
    const pin = document.createElement('span');
    pin.className = 'dm-lokasi-pin';
    pin.append(ikonSvgDM('i-pin'));
    peta.append(pin);
    const info = document.createElement('span');
    info.className = 'dm-lokasi-info';
    const judul = document.createElement('strong');
    judul.textContent = location.label || 'Lokasi dibagikan';
    const koordinat = document.createElement('small');
    koordinat.textContent = Number(location.lat).toFixed(5) + ', ' + Number(location.lng).toFixed(5);
    const aksi = document.createElement('span');
    aksi.className = 'dm-lokasi-aksi';
    aksi.textContent = 'Buka di peta';
    info.append(judul, koordinat);
    kartu.append(peta, info, aksi);
    return kartu;
}

function buatPollingDM(peer, item, tindakan = {}) {
    const node = document.createElement('div');
    node.className = 'dm-content dm-poll';
    const poll = item.poll;
    const kepala = document.createElement('div');
    kepala.className = 'dm-poll-kepala';
    const lencana = document.createElement('span');
    lencana.className = 'dm-poll-lencana';
    lencana.append(ikonSvgDM('i-chart'));
    const question = document.createElement('strong');
    const rencana = bacaRencanaDM(poll);
    if (rencana) {
        node.classList.add('dm-rencana');
        lencana.replaceChildren(ikonSvgDM('i-calendar'));
        question.textContent = rencana.judul;
        const tgl = document.createElement('span');
        tgl.className = 'dm-rencana-tgl';
        const bulan = document.createElement('small');
        bulan.textContent = rencana.waktu.toLocaleDateString('id-ID', { month: 'short' });
        const hari = document.createElement('b');
        hari.textContent = rencana.waktu.getDate();
        tgl.append(bulan, hari);
        const info = document.createElement('div');
        info.className = 'dm-rencana-info';
        const jamTeks = rencana.waktu.toLocaleDateString('id-ID', { weekday: 'long' }) + ', ' +
            rencana.waktu.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
        const baris = document.createElement('small');
        baris.textContent = jamTeks + (rencana.lokasi ? ' · ' + rencana.lokasi : '');
        info.append(question, baris);
        kepala.append(tgl, info);
    } else {
        question.textContent = poll.question;
        kepala.append(lencana, question);
    }
    node.append(kepala);
    const path = 'polls/' + encodeURIComponent(poll.id);
    async function update(button, suffix, options) {
        button.disabled = true;
        try {
            const data = await NgumpulAuth.api(path + suffix, options);
            if (tindakan.update) tindakan.update(data.poll);
            else NgumpulDM.updatePoll(peer, item.id, data.poll);
        } catch (error) {
            if (tindakan.error) tindakan.error(error);
            else setStatusDM(peer, NgumpulDM.label(error));
            button.disabled = false;
        }
    }
    const closed = poll.closedAt || (poll.closesAt && Date.parse(poll.closesAt) < Date.now());
    const votes = poll.options.filter(option => option.votedByMe);
    const total = poll.options.reduce((jumlah, option) => jumlah + (option.votes || 0), 0);
    for (const option of poll.options) {
        const persen = total ? Math.round((option.votes || 0) / total * 100) : 0;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'dm-opsi' + (option.votedByMe ? ' dm-dipilih' : '');
        const isi = document.createElement('span');
        isi.className = 'dm-opsi-isi';
        isi.style.width = persen + '%';
        const label = document.createElement('span');
        label.className = 'dm-opsi-label';
        label.append(ikonSvgDM(option.votedByMe ? 'i-check-circle' : 'i-circle'), document.createTextNode(option.label));
        const angka = document.createElement('span');
        angka.className = 'dm-opsi-angka';
        angka.textContent = persen + '%';
        angka.title = (option.votes || 0) + ' suara';
        button.append(isi, label, angka);
        button.addEventListener('click', () => update(button, '/votes', { method: 'POST', body: { optionId: option.id } }));
        button.setAttribute('aria-pressed', String(option.votedByMe));
        button.disabled = Boolean(closed || option.votedByMe);
        node.append(button);
    }
    const kaki = document.createElement('div');
    kaki.className = 'dm-poll-kaki';
    const jumlah = document.createElement('small');
    jumlah.textContent = rencana ? total + ' tanggapan' + (closed ? ' · Rencana berlangsung / selesai' : '') : total + ' suara' + (closed ? ' · Polling ditutup' : '');
    kaki.append(jumlah);
    if (!closed) {
        if (votes.length) kaki.append(tombolDM(rencana ? 'Batalkan jawaban' : 'Tarik suara', button => update(button, '/votes', { method: 'DELETE' })));
        if (item.sender === userAktif.id || tindakan.manage) kaki.append(tombolDM(rencana ? 'Tutup tanggapan' : 'Tutup polling', button => update(button, '/close', { method: 'POST' })));
    }
    node.append(kaki);
    return node;
}

function dialogDM(title, isi, submitLabel, jalankan) {
    const dialog = document.createElement('dialog');
    dialog.className = 'dm-dialog';
    const form = document.createElement('form');
    const heading = document.createElement('h2');
    heading.textContent = title;
    heading.id = 'dm-dialog-' + buatIdPesan();
    dialog.setAttribute('aria-labelledby', heading.id);
    const content = document.createElement('div');
    content.hidden = !isi;
    if (isi) content.append(isi);
    const error = document.createElement('p');
    error.setAttribute('role', 'alert');
    const actions = document.createElement('div');
    actions.className = 'dm-dialog-actions';
    const cancel = tombolDM(jalankan ? 'Batal' : 'Tutup', () => dialog.close());
    actions.append(cancel);
    if (jalankan) {
        const submit = document.createElement('button');
        submit.type = 'submit';
        submit.className = 'dm-button dm-primary';
        submit.textContent = submitLabel;
        actions.append(submit);
        dialog.addEventListener('cancel', event => { if (submit.disabled) event.preventDefault(); });
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (submit.disabled) return;
            submit.disabled = cancel.disabled = true;
            error.textContent = '';
            submit.textContent = 'Memproses…';
            try {
                if (await jalankan(form, dialog) !== false) dialog.close();
            } catch (cause) {
                error.textContent = cause instanceof TypeError || cause.status ? NgumpulDM.label(cause) : cause.message;
            } finally {
                submit.disabled = cancel.disabled = false;
                submit.textContent = submitLabel;
            }
        });
    }
    form.append(heading, content, error, actions);
    dialog.append(form);
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.showModal();
    return dialog;
}

function fieldDM(teks, options) {
    const label = document.createElement('label');
    label.textContent = teks;
    const field = document.createElement(options.tag || 'input');
    const { tag, ...props } = options;
    Object.assign(field, props);
    if (options.type === 'checkbox') label.className = 'dm-checkbox';
    label.append(field);
    return label;
}

function buatFormDM(...children) {
    const node = document.createElement('div');
    node.className = 'dm-poll';
    node.append(...children);
    return node;
}

async function kirimTambahanDM(peer, reply, payload) {
    await NgumpulDM.send(peer, { ...payload, ...(reply ? { replyToMessageId: reply } : {}) });
    if (chatAktifId === peer && idBalasanAktif === reply) batalkanBalasanPesan();
}

function lampirkanFileDM(file, peer = chatAktifId) {
    if (!peer || !file) return;
    const reply = idBalasanAktif;
    const pending = {};
    const nama = document.createElement('p');
    nama.textContent = file.name;
    const caption = fieldDM('Keterangan', { name: 'text', maxLength: 4000 });
    let previewUrl;
    const body = buatFormDM(nama, caption);
    if (/^(audio|video)\//.test(file.type)) {
        const preview = document.createElement(file.type.split('/')[0]);
        previewUrl = URL.createObjectURL(file);
        preview.controls = true;
        preview.src = previewUrl;
        body.insertBefore(preview, caption);
    }
    const dialog = dialogDM('Kirim lampiran', body, 'Kirim', async form => {
        const attachmentId = await NgumpulDM.upload(peer, file, pending);
        await kirimTambahanDM(peer, reply, { attachmentId, text: form.elements.text.value.trim() });
    });
    dialog.addEventListener('close', () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, { once: true });
}

function bukaLokasiDM(peer, send) {
    const reply = idBalasanAktif;
    send ||= payload => kirimTambahanDM(peer, reply, payload);
    const lat = fieldDM('Lintang', { name: 'lat', type: 'number', min: -90, max: 90, step: 'any', required: true });
    const lng = fieldDM('Bujur', { name: 'lng', type: 'number', min: -180, max: 180, step: 'any', required: true });
    const pesan = document.createElement('p');
    pesan.setAttribute('role', 'status');
    const gunakan = tombolDM('Gunakan lokasi saya', button => {
        if (!navigator.geolocation) { pesan.textContent = 'Browser tidak mendukung lokasi.'; return; }
        button.disabled = true;
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            lat.lastElementChild.value = coords.latitude;
            lng.lastElementChild.value = coords.longitude;
            pesan.textContent = 'Lokasi diisi. Tekan Kirim untuk membagikannya.';
            button.disabled = false;
        }, () => {
            pesan.textContent = 'Lokasi tidak tersedia. Kamu bisa mengisi koordinat.';
            button.disabled = false;
        }, { timeout: 10000 });
    });
    const body = buatFormDM(gunakan, pesan, lat, lng, fieldDM('Label lokasi', { name: 'name', maxLength: 200 }));
    dialogDM('Bagikan lokasi', body, 'Kirim', form => send({
        location: { lat: Number(form.elements.lat.value), lng: Number(form.elements.lng.value), label: form.elements.name.value.trim() }
    }));
}

function bukaPollingDM(peer, send) {
    const reply = idBalasanAktif;
    send ||= payload => kirimTambahanDM(peer, reply, payload);
    const body = buatFormDM(
        fieldDM('Pertanyaan', { name: 'question', maxLength: 300, required: true }),
        fieldDM('Pilihan, satu per baris', { tag: 'textarea', name: 'options', rows: 4, required: true, maxLength: 1212 }),
        fieldDM('Boleh pilih lebih dari satu', { name: 'multiple', type: 'checkbox' }),
        fieldDM('Suara anonim', { name: 'anonymous', type: 'checkbox' })
    );
    dialogDM('Buat polling', body, 'Kirim', form => {
        const options = form.elements.options.value.split('\n').map(value => value.trim()).filter(Boolean);
        const question = form.elements.question.value.trim();
        if (!question || options.length < 2 || options.length > 12 || options.some(value => value.length > 100))
            throw new Error('Isi pertanyaan dan 2–12 pilihan. Setiap pilihan maksimal 100 karakter.');
        return send({
            poll: { question, options, allowMultiple: form.elements.multiple.checked, anonymous: form.elements.anonymous.checked }
        });
    });
}

// ===== Rencana (acara): disimpan sebagai polling "Ikut / Mungkin / Tidak ikut" supaya tanpa perubahan backend =====
const RENCANA_RE = /^\uD83D\uDCC5 (.+?) \u23F0(\S+)(?: \uD83D\uDCCD(.+))?$/;

function bacaRencanaDM(poll) {
    const m = RENCANA_RE.exec(poll?.question || '');
    if (!m || Number.isNaN(Date.parse(m[2]))) return null;
    return { judul: m[1], waktu: new Date(m[2]), lokasi: m[3] || '' };
}

function bukaRencanaDM(peer, send) {
    const reply = idBalasanAktif;
    send ||= payload => kirimTambahanDM(peer, reply, payload);
    const lokal = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const jam = (hari, j) => { const d = new Date(); d.setDate(d.getDate() + hari); d.setHours(j, 0, 0, 0); return d; };
    const penjelasan = document.createElement('p');
    penjelasan.className = 'tj-penjelasan';
    penjelasan.textContent = 'Ajak temanmu ke satu acara. Mereka bisa membalas Ikut, Mungkin, atau Tidak ikut, dan jumlahnya terlihat di kartu.';
    const waktu = fieldDM('Tanggal dan jam', { name: 'waktu', type: 'datetime-local', required: true });
    const chips = document.createElement('div');
    chips.className = 'tj-cepat';
    for (const [label, d] of [['Besok 16.00', jam(1, 16)], ['Besok 19.00', jam(1, 19)], ['Akhir pekan 10.00', (() => { const d = jam(0, 10); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); return d; })()]]) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tj-chip';
        chip.textContent = label;
        chip.addEventListener('click', () => { waktu.querySelector('input').value = lokal(d); });
        chips.append(chip);
    }
    const body = buatFormDM(penjelasan,
        fieldDM('Nama rencana', { name: 'judul', maxLength: 80, required: true, placeholder: 'Contoh: Kerja kelompok PBP' }),
        chips, waktu,
        fieldDM('Tempat (opsional)', { name: 'lokasi', maxLength: 80, placeholder: 'Contoh: Perpustakaan kampus' }));
    dialogDM('Buat rencana', body, 'Kirim', form => {
        const judul = form.elements.judul.value.trim().replace(/\s+/g, ' ');
        const lokasi = form.elements.lokasi.value.trim().replace(/\s+/g, ' ');
        const mulai = new Date(form.elements.waktu.value);
        if (!judul || Number.isNaN(mulai.getTime())) throw new Error('Isi nama rencana dan waktunya.');
        if (mulai.getTime() < Date.now()) throw new Error('Waktu rencana harus di masa depan.');
        const pertanyaan = '\uD83D\uDCC5 ' + judul + ' \u23F0' + mulai.toISOString() + (lokasi ? ' \uD83D\uDCCD' + lokasi : '');
        if (pertanyaan.length > 300) throw new Error('Nama atau tempat terlalu panjang.');
        const poll = { question: pertanyaan, options: ['Ikut', 'Mungkin', 'Tidak ikut'], allowMultiple: false, anonymous: false };
        if (mulai.getTime() - Date.now() < 85 * 86400000) poll.closesAt = mulai.toISOString();
        return send({ poll });
    });
}

function pilihKontakDM(peer) {
    const reply = idBalasanAktif;
    const label = fieldDM('Teman', { tag: 'select', name: 'contact', required: true });
    const select = label.lastElementChild;
    for (const contact of NgumpulTeman.list().filter(item => item.username)) {
        const option = document.createElement('option');
        option.value = contact.userId;
        option.textContent = NgumpulTeman.nama(contact) + ' · ' + NgumpulTeman.username(contact);
        select.append(option);
    }
    dialogDM('Bagikan username', label, 'Bagikan', form => {
        const contact = NgumpulTeman.get(form.elements.contact.value);
        if (!contact?.username) throw new Error('Pilih teman yang punya username.');
        return kirimTambahanDM(peer, reply, { text: NgumpulTeman.username(contact) });
    });
}

let rekamanDM;
function sedangMerekamDM() {
    return rekamanDM?.recorder?.state === 'recording';
}
// Bilah perekam: tempat sampah, titik merah berkedip, penghitung waktu, gelombang, dan tombol kirim.
function tampilkanBarRekamDM() {
    const footer = elDM('btn-mic').closest('.active-chat-footer');
    if (!footer || footer.querySelector('.vn-bar')) return null;
    const bar = document.createElement('div');
    bar.className = 'vn-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Merekam pesan suara');
    const buang = document.createElement('button');
    buang.type = 'button';
    buang.className = 'vn-buang';
    buang.setAttribute('aria-label', 'Batalkan rekaman');
    buang.append(ikonSvgDM('i-trash-grup'));
    buang.addEventListener('click', () => { batalRekamDM(); setStatusDM(chatAktifId, 'Rekaman dibatalkan.'); });
    const titik = document.createElement('span');
    titik.className = 'vn-titik';
    const waktu = document.createElement('span');
    waktu.className = 'vn-waktu';
    waktu.textContent = '0:00';
    const gelombang = document.createElement('span');
    gelombang.className = 'vn-gelombang';
    gelombang.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 28; i++) {
        const batang = document.createElement('i');
        batang.style.setProperty('--d', ((i * 37) % 11) / 10 + 's');
        batang.style.setProperty('--h', 25 + (i * 53) % 70 + '%');
        gelombang.append(batang);
    }
    const kirim = document.createElement('button');
    kirim.type = 'button';
    kirim.className = 'vn-kirim';
    kirim.setAttribute('aria-label', 'Selesai dan kirim pesan suara');
    kirim.append(ikonSvgDM('i-send'));
    kirim.addEventListener('click', () => elDM('btn-mic').click());
    bar.append(buang, titik, waktu, gelombang, kirim);
    footer.append(bar);
    footer.classList.add('merekam');
    const mulai = Date.now();
    const timer = setInterval(() => { waktu.textContent = waktuSuaraDM((Date.now() - mulai) / 1000); }, 250);
    return { bar, timer };
}

function batalRekamDM() {
    if (!rekamanDM) return;
    const session = rekamanDM;
    rekamanDM = null;
    if (session.barRekam) {
        clearInterval(session.barRekam.timer);
        session.barRekam.bar.remove();
    }
    elDM('btn-mic').closest('.active-chat-footer')?.classList.remove('merekam');
    if (session.recorder?.state === 'recording') session.recorder.stop();
    session.stream?.getTracks().forEach(track => track.stop());
    elDM('btn-mic').setAttribute('aria-label', 'Rekam pesan suara');
    elDM('btn-mic').setAttribute('aria-pressed', 'false');
    perbaruiTombolKirim();
}

elDM('btn-mic').addEventListener('click', async () => {
    if (rekamanDM?.recorder?.state === 'recording') {
        rekamanDM.simpan = true;
        batalRekamDM();
        return;
    }
    const peer = chatAktifId;
    if (!peer || rekamanDM) return;
    const session = { peer };
    rekamanDM = session;
    try {
        session.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (rekamanDM !== session || peer !== chatAktifId) {
            session.stream.getTracks().forEach(track => track.stop());
            return;
        }
        const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']
            .find(type => MediaRecorder.isTypeSupported(type));
        session.recorder = new MediaRecorder(session.stream, mimeType ? { mimeType } : {});
        const chunks = [];
        session.recorder.addEventListener('dataavailable', event => chunks.push(event.data));
        session.recorder.addEventListener('stop', () => {
            if (!session.simpan || peer !== chatAktifId) return;
            const type = session.recorder.mimeType.split(';')[0];
            const file = new File(chunks, 'pesan-suara.' + (type.split('/')[1] || 'webm'), { type });
            if (file.size) lampirkanFileDM(file, peer);
            setStatusDM(peer, '');
        });
        session.recorder.start();
        session.barRekam = tampilkanBarRekamDM();
        elDM('btn-mic').setAttribute('aria-label', 'Selesai merekam');
        elDM('btn-mic').setAttribute('aria-pressed', 'true');
        perbaruiTombolKirim();
        setStatusDM(peer, '');
    } catch {
        batalRekamDM();
        setStatusDM(peer, 'Mikrofon atau perekam suara tidak tersedia.');
    }
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && rekamanDM) {
        batalRekamDM();
        setStatusDM(chatAktifId, 'Rekaman dibatalkan.');
    }
});
window.addEventListener('pagehide', batalRekamDM);

const inputFileDM = elDM('input-file-dm');
const inputKameraDM = elDM('input-kamera-dm');
for (const input of [inputFileDM, inputKameraDM]) input.addEventListener('change', () => {
    const file = input.files[0];
    if (input === inputKameraDM && file?.type.startsWith('image/')) tambahFileKeAntrean([file]);
    else lampirkanFileDM(file);
    input.value = '';
});
for (const [fitur, action] of Object.entries({
    dokumen: () => inputFileDM.click(),
    kamera: () => inputKameraDM.click(),
    kontak: pilihKontakDM,
    polling: bukaPollingDM,
    lokasi: bukaLokasiDM
})) document.querySelector('[data-fitur="lampir-' + fitur + '"]').addEventListener('click', () => {
    if (!chatAktifId || chatTerblokir(chatAktifId)) return;
    tutupPanelLampiran();
    action(chatAktifId);
});

function jadwalDM(peer) {
    jadwalkanPesan('direct', peer, inputTeksKirim.value.trim(), idBalasanAktif, () => {
        inputTeksKirim.value = '';
        inputTeksKirim.dispatchEvent(new Event('input', { bubbles: true }));
        setStatusDM(peer, 'Pesan dijadwalkan.');
    });
}

function jadwalkanPesan(scope, targetId, current, reply, selesai) {
    const bidangWaktu = fieldDM('Dikirim pada', { name: 'time', type: 'datetime-local', required: true });
    const pilihan = document.createElement('div');
    pilihan.className = 'tj-cepat';
    const lokal = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const jam = (hari, j, m = 0) => { const d = new Date(); d.setDate(d.getDate() + hari); d.setHours(j, m, 0, 0); return d; };
    const sekarang = new Date();
    const daftarCepat = [['1 jam lagi', new Date(Date.now() + 3600000)]];
    if (sekarang.getHours() < 19) daftarCepat.push(['Nanti malam 19.00', jam(0, 19)]);
    daftarCepat.push(['Besok 08.00', jam(1, 8)], ['Besok 19.00', jam(1, 19)]);
    for (const [label, waktu] of daftarCepat) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tj-chip';
        chip.textContent = label;
        chip.addEventListener('click', () => { bidangWaktu.querySelector('input').value = lokal(waktu); });
        pilihan.append(chip);
    }
    const penjelasan = document.createElement('p');
    penjelasan.className = 'tj-penjelasan';
    penjelasan.textContent = 'Pesan dikirim otomatis pada waktu yang dipilih. Sebelum terkirim, pesan tampil di atas kolom ketik dan bisa diubah atau dibatalkan.';
    const body = buatFormDM(penjelasan, fieldDM('Pesan', {
        tag: 'textarea', name: 'text', maxLength: 4000, required: true, rows: 4, value: current
    }), pilihan, bidangWaktu);
    dialogDM('Pesan terjadwal', body, 'Jadwalkan', async form => {
        const scheduledFor = new Date(form.elements.time.value);
        if (!(scheduledFor.getTime() > Date.now() + 5000)) throw new Error('Pilih jadwal lebih dari 5 detik dari sekarang.');
        await NgumpulAuth.api('scheduled-messages', { method: 'POST', body: {
            scope, targetId, text: form.elements.text.value.trim(),
            scheduledFor: scheduledFor.toISOString(), ...(reply ? { replyToMessageId: reply } : {})
        } });
        selesai();
        segarkanTerjadwal();
    });
}

function daftarJadwalDM(peer) {
    return daftarJadwal('direct', [userAktif.id, peer].sort().join(':'));
}

async function daftarJadwal(scope, targetId) {
    const path = 'scheduled-messages';
    const content = buatFormDM();
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const list = document.createElement('div');
    content.append(status, list);
    dialogDM('Pesan terjadwal', content);
    async function load() {
        status.textContent = 'Memuat jadwal…';
        try {
            const { scheduledMessages } = await NgumpulAuth.api(path + '?' +
                new URLSearchParams({ scope, targetId }));
            list.replaceChildren(...scheduledMessages.map(item => {
                const row = document.createElement('div');
                row.className = 'dm-call-row';
                const text = document.createElement('strong');
                text.textContent = item.text || 'Lampiran';
                const label = document.createElement('p');
                const state = { pending: 'Menunggu', sent: 'Terkirim', failed: 'Gagal', canceled: 'Dibatalkan' };
                label.textContent = new Date(item.scheduledFor).toLocaleString('id-ID') + ' · ' + state[item.status];
                row.append(text, label);
                if (item.status === 'pending') {
                    const target = path + '/' + encodeURIComponent(item.id);
                    row.append(tombolDM('Batalkan', async button => {
                        button.disabled = true;
                        try { await NgumpulAuth.api(target, { method: 'DELETE' }); await load(); }
                        catch (error) { status.textContent = NgumpulDM.label(error); button.disabled = false; }
                    }), tombolDM('Ubah pesan', () => dialogDM('Ubah pesan terjadwal',
                        fieldDM('Pesan', { tag: 'textarea', rows: 4, maxLength: 4000, name: 'text', required: true, value: item.text || '' }),
                        'Simpan', async form => {
                            await NgumpulAuth.api(target, { method: 'PATCH', body: { text: form.elements.text.value.trim() } });
                            await load();
                        })));
                }
                return row;
            }));
            status.textContent = scheduledMessages.length ? '' : 'Belum ada pesan terjadwal.';
            segarkanTerjadwal();
        } catch (error) { status.textContent = NgumpulDM.label(error); }
    }
    await load();
}


// ===== Pesan terjadwal tampil sebagai bubble khusus di atas kolom ketik =====
const trayTerjadwal = [];

function teksWaktuJadwalDM(iso) {
    const d = new Date(iso);
    const selisih = d.getTime() - Date.now();
    const hari = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
    const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    let sisa = '';
    if (selisih > 0) {
        const menit = Math.round(selisih / 60000);
        sisa = menit < 60 ? ' · ' + menit + ' menit lagi' : menit < 1440 ? ' · ' + Math.round(menit / 60) + ' jam lagi' : '';
    }
    return hari + ', ' + jam + sisa;
}

function gambarTrayTerjadwal(t) {
    const aktif = t.data.filter(item => item.status === 'pending');
    t.el.hidden = aktif.length === 0;
    if (!aktif.length) { t.el.replaceChildren(); return; }
    const judul = document.createElement('div');
    judul.className = 'tj-judul';
    judul.append(ikonSvgDM('i-calendar'), document.createTextNode(' Terjadwal · ' + aktif.length));
    const kartu = aktif.slice(0, 3).map(item => {
        const k = document.createElement('div');
        k.className = 'tj-kartu';
        const teks = document.createElement('p');
        teks.className = 'tj-teks';
        teks.textContent = item.text || 'Lampiran';
        const waktu = document.createElement('small');
        waktu.className = 'tj-waktu';
        waktu.append(ikonSvgDM('i-calendar'), document.createTextNode(' Terkirim otomatis · ' + teksWaktuJadwalDM(item.scheduledFor)));
        const aksi = document.createElement('div');
        aksi.className = 'tj-aksi';
        const target = 'scheduled-messages/' + encodeURIComponent(item.id);
        aksi.append(tombolDM('Ubah', () => dialogDM('Ubah pesan terjadwal',
            fieldDM('Pesan', { tag: 'textarea', rows: 4, maxLength: 4000, name: 'text', required: true, value: item.text || '' }),
            'Simpan', async form => {
                await NgumpulAuth.api(target, { method: 'PATCH', body: { text: form.elements.text.value.trim() } });
                segarkanTerjadwal();
            })), tombolDM('Batalkan', async button => {
            button.disabled = true;
            try { await NgumpulAuth.api(target, { method: 'DELETE' }); } catch (_) { button.disabled = false; }
            segarkanTerjadwal();
        }));
        k.append(teks, waktu, aksi);
        return k;
    });
    const nodes = [judul, ...kartu];
    if (aktif.length > 3) {
        const lagi = tombolDM('Lihat semua (' + aktif.length + ')', () => daftarJadwal(t.target.scope, t.target.targetId));
        lagi.classList.add('tj-lagi');
        nodes.push(lagi);
    }
    t.el.replaceChildren(...nodes);
}

async function muatTrayTerjadwal(t, paksa) {
    const target = t.ambil();
    const kunci = target ? target.scope + '|' + target.targetId : '';
    if (!target) { t.kunci = ''; t.data = []; t.target = null; gambarTrayTerjadwal(t); return; }
    if (!paksa && kunci === t.kunci && Date.now() - t.waktu < 20000) return;
    t.kunci = kunci;
    t.target = target;
    t.waktu = Date.now();
    try {
        const { scheduledMessages } = await NgumpulAuth.api('scheduled-messages?' + new URLSearchParams(target));
        if (t.kunci === kunci) { t.data = scheduledMessages; gambarTrayTerjadwal(t); }
    } catch (_) { /* tray tidak penting: gagal muat tidak mengganggu chat */ }
}

function segarkanTerjadwal() { trayTerjadwal.forEach(t => muatTrayTerjadwal(t, true)); }

function pasangTrayTerjadwal(sebelum, ambil) {
    if (!sebelum?.parentNode) return;
    const el = document.createElement('div');
    el.className = 'tj-tray';
    el.hidden = true;
    el.setAttribute('aria-label', 'Pesan terjadwal');
    sebelum.parentNode.insertBefore(el, sebelum);
    const t = { el, ambil, kunci: '', data: [], waktu: 0, target: null };
    trayTerjadwal.push(t);
    muatTrayTerjadwal(t, true);
}
setInterval(() => trayTerjadwal.forEach(t => { muatTrayTerjadwal(t, false); if (t.data.length) gambarTrayTerjadwal(t); }), 5000);

const OPSI_NOTIF_DM = [['all', 'Semua pesan'], ['mentions', 'Hanya sebutan'], ['none', 'Tidak ada']];
const OPSI_SEMENTARA_DM = [[0, 'Mati'], [3600, '1 jam'], [86400, '24 jam'], [604800, '7 hari']];

function labelOpsiDM(daftar, nilai, cadangan) {
    const hit = daftar.find(([kunci]) => kunci === nilai);
    return hit ? hit[1] : cadangan;
}

async function simpanOpsiDM(peer, body) {
    try { await NgumpulDM.preference(peer, body); return true; }
    catch (error) { setStatusDM(peer, NgumpulDM.label(error)); return false; }
}

function pilihanDM(judul, daftar, terpilih, simpan) {
    const isi = buatFormDM();
    const dialog = dialogDM(judul, isi);
    for (const [nilai, teks] of daftar) {
        const aktif = nilai === terpilih;
        const tombol = tombolDM((aktif ? '✓  ' : '') + teks, async button => {
            button.disabled = true;
            const ok = await simpan(nilai);
            if (ok) dialog.close(); else button.disabled = false;
        }, aktif ? 'dm-primary' : '');
        isi.append(tombol);
    }
}

function opsiDM(peer) {
    document.querySelector('.dm-menu')?.remove();
    const jangkar = elDM('btn-opsi-dm');
    const menu = document.createElement('div');
    menu.className = 'dm-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Opsi percakapan');
    const pref = () => NgumpulDM.getPreference(peer);
    const tutup = () => {
        menu.remove();
        document.removeEventListener('pointerdown', luar, true);
        document.removeEventListener('keydown', tombolEsc, true);
        jangkar.setAttribute('aria-expanded', 'false');
        jangkar.focus({ preventScroll: true });
    };
    const luar = event => { if (!menu.contains(event.target) && !jangkar.contains(event.target)) tutup(); };
    const tombolEsc = event => { if (event.key === 'Escape') { event.stopPropagation(); tutup(); } };

    const baris = (teks, { nilai, centang, aksi, kelas = '' }) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'dm-menu-item ' + kelas;
        item.setAttribute('role', centang === undefined ? 'menuitem' : 'menuitemcheckbox');
        const label = document.createElement('span');
        label.textContent = teks;
        item.append(label);
        if (centang !== undefined) {
            item.setAttribute('aria-checked', String(centang));
            const saklar = document.createElement('span');
            saklar.className = 'dm-menu-saklar';
            saklar.setAttribute('aria-hidden', 'true');
            item.append(saklar);
        } else {
            const kanan = document.createElement('span');
            kanan.className = 'dm-menu-nilai';
            kanan.textContent = nilai ? nilai + '  ›' : '›';
            item.append(kanan);
        }
        item.addEventListener('click', () => aksi(item));
        return item;
    };
    const pemisah = () => Object.assign(document.createElement('div'), { className: 'dm-menu-pemisah', role: 'separator' });

    const toggle = (teks, kunci, ambil, kirim) => baris(teks, {
        centang: ambil(),
        aksi: async item => {
            const sebelum = item.getAttribute('aria-checked') === 'true';
            item.disabled = true;
            item.setAttribute('aria-checked', String(!sebelum));
            const ok = await simpanOpsiDM(peer, kirim(!sebelum));
            item.disabled = false;
            if (!ok) item.setAttribute('aria-checked', String(sebelum));
        }
    });

    menu.append(
        toggle('Favorit', 'favorite', () => Boolean(pref().favorite), nilai => ({ favorite: nilai })),
        toggle('Arsipkan', 'archived', () => Boolean(pref().archived), nilai => ({ archived: nilai })),
        toggle('Tandai belum dibaca', 'unread', () => Boolean(pref().markedUnread), nilai => ({ markedUnread: nilai })),
        toggle('Bisukan 24 jam', 'mute', () => Date.parse(pref().mutedUntil) > Date.now(),
            nilai => nilai ? { muteForSeconds: 86400 } : { mutedUntil: null }),
        pemisah(),
        baris('Notifikasi', {
            nilai: labelOpsiDM(OPSI_NOTIF_DM, pref().notificationLevel || 'all', 'Semua pesan'),
            aksi: () => { tutup(); pilihanDM('Notifikasi', OPSI_NOTIF_DM, pref().notificationLevel || 'all',
                nilai => simpanOpsiDM(peer, { notificationLevel: nilai })); }
        }),
        baris('Pesan sementara', {
            nilai: labelOpsiDM(OPSI_SEMENTARA_DM, pref().disappearingSeconds || 0,
                pref().disappearingSeconds ? pref().disappearingSeconds + ' dtk' : 'Mati'),
            aksi: () => { tutup(); pilihanDM('Pesan sementara', OPSI_SEMENTARA_DM, pref().disappearingSeconds || 0,
                nilai => simpanOpsiDM(peer, { disappearingSeconds: nilai || null })); }
        }),
        pemisah(),
        baris('Pesan disematkan', { aksi: async () => {
            tutup();
            try {
                await NgumpulDM.pins(peer);
                const daftar = buatFormDM();
                const pins = NgumpulDM.readPins(peer);
                const panel = dialogDM('Pesan disematkan', daftar);
                if (!pins.length) daftar.textContent = 'Belum ada sematan.';
                for (const item of pins) daftar.append(tombolDM(ringkasanPesan(item), () => {
                    panel.close();
                    lompatKePesanDM(peer, item.id);
                }));
            } catch (error) { setStatusDM(peer, NgumpulDM.label(error)); }
        } }),
        baris('Jadwalkan pesan', { aksi: () => { tutup(); jadwalDM(peer); } }),
        baris('Pesan terjadwal', { aksi: () => { tutup(); daftarJadwalDM(peer); } })
    );
    menu.tutup = tutup;
    document.body.append(menu);
    jangkar.setAttribute('aria-expanded', 'true');
    const kotak = jangkar.getBoundingClientRect();
    const lebar = menu.offsetWidth;
    menu.style.top = Math.round(kotak.bottom + 6) + 'px';
    menu.style.left = Math.max(8, Math.min(window.innerWidth - lebar - 8, kotak.right - lebar)) + 'px';
    menu.querySelector('button')?.focus({ preventScroll: true });
    document.addEventListener('pointerdown', luar, true);
    document.addEventListener('keydown', tombolEsc, true);
}

elDM('btn-opsi-dm').addEventListener('click', async () => {
    const terbuka = document.querySelector('.dm-menu');
    if (terbuka) { terbuka.tutup(); return; }
    const peer = chatAktifId;
    if (!peer) return;
    try {
        await NgumpulDM.preference(peer);
        if (peer === chatAktifId) opsiDM(peer);
    } catch (error) { setStatusDM(peer, NgumpulDM.label(error)); }
});

elDM('btn-arsip-dm').addEventListener('click', event => {
    tampilArsipDM = !tampilArsipDM;
    event.currentTarget.setAttribute('aria-pressed', String(tampilArsipDM));
    renderChatList();
});

elDM('btn-cari-semua-dm').addEventListener('click', () => {
    const results = buatFormDM();
    const body = buatFormDM(fieldDM('Kata kunci', { name: 'query', type: 'search', required: true, maxLength: 200 }), results);
    dialogDM('Cari semua pesan', body, 'Cari', async (form, dialog) => {
        const query = form.elements.query.value.trim();
        if (!query) throw new Error('Masukkan kata kunci.');
        // DM dan channel grup dicari bersamaan; kegagalan satu sisi tidak menyembunyikan hasil sisi lain.
        const [dmHasil, grupHasil] = await Promise.allSettled([
            NgumpulDM.search(null, query),
            window.NgumpulGrupData?.searchAll ? NgumpulGrupData.searchAll(query) : Promise.resolve([])
        ]);
        if (dmHasil.status === 'rejected' && grupHasil.status === 'rejected') throw dmHasil.reason;
        const baris = [];
        if (dmHasil.status === 'fulfilled') for (const item of dmHasil.value) baris.push(tombolDM(
            getProfilChat(item.peer).nama + ' · ' + ringkasanPesan(item), () => {
                dialog.close();
                document.dispatchEvent(new CustomEvent('ngumpul:buka-chat', { detail: { idLawan: item.peer } }));
                lompatKePesanDM(item.peer, item.id);
            }
        ));
        if (grupHasil.status === 'fulfilled') for (const item of grupHasil.value) baris.push(tombolDM(
            item.grupNama + (item.channelNama ? ' #' + item.channelNama : '') +
            (item.pengirimNama ? ' · ' + item.pengirimNama : '') + ' · ' +
            (item.isi || (item.lampiran.length ? 'Lampiran' : 'Pesan')).slice(0, 120), async () => {
                dialog.close();
                await window.NgumpulRuang?.open(item.grupId, item.channelId);
                await window.NgumpulRuang?.reveal(item.grupId, item.channelId, item.id);
            }
        ));
        results.replaceChildren(...baris);
        if (!baris.length) results.textContent = 'Tidak ada pesan yang cocok.';
        else if (grupHasil.status === 'rejected') results.append('Pencarian grup gagal; hanya hasil chat pribadi yang tampil.');
        else if (dmHasil.status === 'rejected') results.append('Pencarian chat pribadi gagal; hanya hasil grup yang tampil.');
        return false;
    });
});

async function terjemahkanDM(text) {
    try {
        const { languages } = await NgumpulAuth.api('translations/languages');
        const language = fieldDM('Bahasa tujuan', { tag: 'select', name: 'language', required: true });
        languages.forEach(item => language.lastElementChild.append(new Option(item.name, item.code)));
        const result = document.createElement('p');
        result.setAttribute('role', 'status');
        dialogDM('Terjemahkan pesan', buatFormDM(language, result), 'Terjemahkan', async form => {
            const { translation } = await NgumpulAuth.api('translations', { method: 'POST', body: {
                text, targetLanguage: form.elements.language.value
            } });
            result.textContent = translation.text;
            return false;
        });
    } catch (error) {
        tampilToastTema(NgumpulDM.label(error, 'Layanan terjemahan tidak tersedia.'));
    }
}

elDM('btn-daftar-blokir').addEventListener('click', async () => {
    const content = buatFormDM();
    const status = document.createElement('p');
    content.append(status);
    const dialog = dialogDM('Daftar blokir', content);
    status.textContent = 'Memuat daftar…';
    try {
        const blocked = await NgumpulDM.loadBlocks();
        if (!dialog.open) return;
        status.textContent = blocked.length ? '' : 'Daftar blokir kosong.';
        for (const person of blocked) {
            const row = document.createElement('div');
            row.className = 'dm-call-row';
            row.append(document.createTextNode(NgumpulTeman.nama(person)), document.createElement('br'),
                tombolDM('Buka blokir', async button => {
                    button.disabled = true;
                    try {
                        await NgumpulDM.block(person.userId, false);
                        row.remove();
                        status.textContent = 'Blokir dibuka untuk ' + NgumpulTeman.nama(person) + '.';
                    } catch (error) {
                        status.textContent = NgumpulDM.label(error);
                        button.disabled = false;
                    }
                }));
            content.append(row);
        }
    } catch (error) { status.textContent = NgumpulDM.label(error); }
});

muatUlangDM.addEventListener('click', () => {
    if (chatAktifId) bukaPercakapanDM(chatAktifId);
});

const eventsDM = NgumpulDM.events;
eventsDM.addEventListener('change', ({ detail }) => {
    if (detail.peer === chatAktifId) {
        const posisi = boxListPesan.scrollTop;
        const tinggi = boxListPesan.scrollHeight;
        renderPesanAktif(true);
        if (detail.reason === 'older') boxListPesan.scrollTop = posisi + boxListPesan.scrollHeight - tinggi;
        renderPinPesanAktif();
    }
    renderChatList();
});
eventsDM.addEventListener('drafts', () => {
    const draft = bacaDrafChat(chatAktifId);
    if (draft && chatAktifId && chatAktifId !== idDraftTerakhir && !inputTeksKirim.value && !idBalasanAktif) {
        inputTeksKirim.value = draft.teks || '';
        idBalasanAktif = draft.reply;
        idDraftTerakhir = chatAktifId;
        perbaruiTombolKirim();
        renderPratinjauBalasan();
    }
    renderChatList();
});
eventsDM.addEventListener('draft-error', ({ detail }) => {
    setStatusDM(detail.peer, NgumpulDM.label(detail.error, 'Draf belum tersinkron.'));
});
eventsDM.addEventListener('socket-open', ({ detail }) => {
    if (detail.peer && statusDM.textContent.startsWith('Menyambungkan')) setStatusDM(detail.peer, '');
});
eventsDM.addEventListener('socket-retry', ({ detail }) => {
    if (detail.peer) setStatusDM(detail.peer, 'Menyambungkan ulang chat…');
});
eventsDM.addEventListener('socket-denied', ({ detail }) => {
    if (detail.peer) tampilkanErrorDM(detail.peer, { status: 403 });
});
eventsDM.addEventListener('load-error', ({ detail }) => tampilkanErrorDM(detail.peer, detail.error));
eventsDM.addEventListener('user-event', ({ detail: event }) => {
    if (event.type === 'presence') tampilkanPresenceDM(event.userId, event);
    if (event.type === 'typing' && event.scope === 'direct' && event.userId === chatAktifId) {
        clearTimeout(timerKetikDM);
        indikatorKetikDM.textContent = getProfilChat(chatAktifId).nama + ' sedang mengetik…';
        indikatorKetikDM.hidden = false;
        timerKetikDM = setTimeout(() => { indikatorKetikDM.hidden = true; }, Math.max(0, Date.parse(event.expiresAt) - Date.now()));
    }
    if (event.type === 'notification' && !event.notification.serverId &&
        ['direct_message', 'mention'].includes(event.notification.kind)) {
        const peer = event.notification.actorId;
        if (peer && peer !== chatAktifId && NgumpulTeman.get(peer)) {
            const load = NgumpulDM.isLoaded(peer) ? NgumpulDM.refresh : NgumpulDM.preview;
            load(peer).catch(() => {});
        }
    }
    if (event.type === 'scheduled_message') segarkanTerjadwal();
    if (event.type === 'scheduled_message' && event.event === 'sent' && event.scheduled.scope === 'direct') {
        const peer = NgumpulTeman.list().find(person =>
            event.scheduled.targetId === person.userId ||
            event.scheduled.targetId.split(':').includes(person.userId))?.userId;
        if (peer) NgumpulDM.refresh(peer).catch(() => {});
    }
});

document.addEventListener('ngumpul:teman-berubah', () => {
    NgumpulDM.loadInbox(NgumpulTeman.list().map(person => person.userId));
});
window.addEventListener('focus', () => {
    if (chatAktifId) NgumpulDM.refresh(chatAktifId).catch(() => {});
});
document.addEventListener('ngumpul:tab-dashboard', event => {
    if (event.detail.tabAktif === 'chat' && chatAktifId) tandaiPesanDibaca(chatAktifId);
    if (event.detail.tabAktif !== 'chat') batalRekamDM();
});
document.addEventListener('ngumpul:halaman-siap', () => {
    NgumpulDM.start();
    let jumlah;
    setInterval(() => {
        if (!chatAktifId) return;
        const sekarang = NgumpulDM.list(chatAktifId).length;
        if (jumlah !== undefined && sekarang < jumlah) renderPesanAktif(true);
        jumlah = sekarang;
    }, 2000);
}, { once: true });

pasangTrayTerjadwal(elDM('btn-mic').closest('.active-chat-footer'),
    () => chatAktifId ? { scope: 'direct', targetId: [userAktif.id, chatAktifId].sort().join(':') } : null);
