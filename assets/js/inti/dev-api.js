/* Tombol pindah API untuk uji lokal. Hanya dimuat di localhost (lihat awal auth.js).
 * Isinya: chip kecil di pojok layar -> pilih API tiruan / backend lokal / server asli / alamat lain,
 * cek koneksi, dan masuk cepat dengan akun uji (khusus API tiruan).
 * Pindah API selalu mengakhiri sesi di tab ini, karena token tiap server berbeda. */
(() => {
  'use strict';
  const info = window.NgumpulApiDev;
  if (!info || document.getElementById('dev-api')) return;

  const ASLI = 'https://api.afadhili.my.id/api/';
  const PILIHAN = [
    { id: 'tiruan', nama: 'API tiruan', url: info.presets.tiruan, ket: 'Tanpa server. Jalankan: node dev/api-tiruan.mjs' },
    { id: 'lokal', nama: 'Backend lokal', url: info.presets.lokal, ket: 'Server tim backend di laptop sendiri (pnpm dev)' },
    { id: 'asli', nama: 'Server asli', url: ASLI, ket: 'api.afadhili.my.id' }
  ];
  const aktif = info.aktif || ASLI;
  const pilihanAktif = PILIHAN.find((p) => p.url === aktif) || { id: 'lain', nama: 'Alamat lain', url: aktif, ket: aktif };
  const dasar = document.currentScript ? document.currentScript.src.replace(/dev-api\.js.*$/, '') : '';
  const halamanMasuk = dasar + '../../../pages/auth/login.html';
  const halamanDasbor = dasar + '../../../pages/dashboard/dashboard.html';

  const el = (tag, kelas, teks) => {
    const n = document.createElement(tag);
    if (kelas) n.className = kelas;
    if (teks != null) n.textContent = teks;
    return n;
  };

  const akar = el('div', 'dev-api');
  akar.id = 'dev-api';
  akar.dataset.mode = pilihanAktif.id;
  if (document.getElementById('rail-nav')) akar.classList.add('dengan-rel');

  const chip = el('button', 'dev-api-chip');
  chip.type = 'button';
  chip.setAttribute('aria-expanded', 'false');
  chip.setAttribute('aria-controls', 'dev-api-panel');
  chip.title = 'Pindah API (hanya di localhost)';
  chip.append(el('span', 'dev-api-titik'), el('span', 'dev-api-label', pilihanAktif.nama));

  const panel = el('div', 'dev-api-panel');
  panel.id = 'dev-api-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Pindah API');
  panel.append(el('strong', 'dev-api-judul', 'Sambungan API'), el('p', 'dev-api-sub', 'Hanya muncul di localhost. Pindah API akan mengeluarkan akun di tab ini.'));

  const daftar = el('div', 'dev-api-daftar');
  PILIHAN.forEach((p) => {
    const b = el('button', 'dev-api-opsi' + (p.id === pilihanAktif.id ? ' aktif' : ''));
    b.type = 'button';
    b.append(el('b', '', p.nama), el('small', '', p.ket));
    b.addEventListener('click', () => pindah(p.id === 'asli' ? null : p.url));
    daftar.append(b);
  });
  panel.append(daftar);

  const formLain = el('form', 'dev-api-lain');
  const input = el('input');
  input.type = 'url';
  input.placeholder = 'http://localhost:4000/api/';
  input.setAttribute('aria-label', 'Alamat API lain');
  input.value = pilihanAktif.id === 'lain' ? aktif : '';
  const pakai = el('button', '', 'Pakai');
  pakai.type = 'submit';
  formLain.append(input, pakai);
  formLain.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(v)) { status('Alamat harus diawali http://localhost atau http://127.0.0.1 dan diakhiri /api/', true); return; }
    pindah(v);
  });
  panel.append(formLain);

  const baris = el('div', 'dev-api-aksi');
  const cek = el('button', 'dev-api-kecil', 'Cek koneksi');
  cek.type = 'button';
  baris.append(cek);
  if (pilihanAktif.id === 'tiruan') {
    const cepat = el('button', 'dev-api-kecil utama', 'Masuk akun uji');
    cepat.type = 'button';
    cepat.addEventListener('click', () => {
      sessionStorage.setItem('ngumpul_auth', JSON.stringify({ token: 'token-uji' }));
      location.href = halamanDasbor;
    });
    baris.append(cepat);
  }
  panel.append(baris);
  const keterangan = el('p', 'dev-api-status');
  keterangan.setAttribute('role', 'status');
  panel.append(keterangan);
  panel.append(el('p', 'dev-api-alamat', aktif));

  function status(teks, galat) {
    keterangan.textContent = teks;
    keterangan.classList.toggle('galat', !!galat);
  }

  async function periksa() {
    status('Memeriksa…');
    try {
      const r = await fetch(aktif + 'auth/get-session', { cache: 'no-store' });
      status('Terhubung ke ' + new URL(aktif).host + ' (HTTP ' + r.status + ').');
    } catch (_) {
      status('Tidak terhubung. Cek server sudah jalan, dan alamat ' + location.origin + ' sudah masuk CORS di backend.', true);
    }
  }
  cek.addEventListener('click', periksa);

  function pindah(url) {
    try {
      if (url) localStorage.setItem(info.kunci, url); else localStorage.removeItem(info.kunci);
      sessionStorage.removeItem('ngumpul_auth');
    } catch (_) { /* penyimpanan diblokir: abaikan */ }
    location.href = halamanMasuk;
  }

  function tutup() { panel.hidden = true; chip.setAttribute('aria-expanded', 'false'); }
  chip.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.hidden = !panel.hidden;
    chip.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) periksa();
  });
  document.addEventListener('click', (e) => { if (!akar.contains(e.target)) tutup(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutup(); });

  akar.append(panel, chip);
  document.body.append(akar);
})();
