/* Pratinjau tema premium untuk akun yang belum Premium.
 *   - Klik tema yang terkunci: muncul lembar pratinjau berisi tampilan Ngumpul (daftar chat, percakapan) dengan
 *     tema itu, lengkap dengan nama, pack, dan ciri khasnya. Hanya melihat, tidak memasang tema.
 *   - Pratinjau dirender di iframe (tema-pratinjau.html), jadi tema akun dan tampilan aplikasi tidak berubah.
 * Hanya menambah tampilan; daftar tema dan penguncian tetap dari theme.js dan setelan.js. */
(() => {
  'use strict';
  const halaman = document.getElementById('panel-setelan-tema');
  if (!halaman || !window.NgumpulTheme || window.NgumpulTemaCoba) return;
  const el = (tag, kelas, teks) => { const n = document.createElement(tag); if (kelas) n.className = kelas; if (teks != null) n.textContent = teks; return n; };
  const NAMA_PACK = { celeste: 'Celeste', mint: 'Mint', citrus: 'Citrus', aurora: 'Aurora', dessert: 'Dessert', noirgold: 'Noir & Gold', musim: 'Musim', retro: 'Retro', cosmos: 'Kosmos', bunga: 'Bunga', elemen: 'Elemen', single: 'Tema tunggal' };
  const CIRI = { efek: 'Efek animasi', gaya: 'Gaya tata letak khas', sky: 'Mengikuti siang dan malam', aurora: 'Latar aurora bergerak', baru: 'Baru' };
  const LEBAR = 1180, TINGGI = 700; // ukuran halaman contoh sebelum diperkecil

  let sheet = null, pemicuFokus = null, pengamat = null;

  function tutupSheet() {
    if (!sheet) return;
    if (pengamat) { pengamat.disconnect(); pengamat = null; }
    sheet.remove(); sheet = null;
    document.removeEventListener('keydown', tombolSheet, true);
    if (pemicuFokus && document.contains(pemicuFokus)) pemicuFokus.focus({ preventScroll: true });
  }
  function tombolSheet(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutupSheet(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { // ganti ke tema terkunci berikutnya / sebelumnya
      const daftar = [...halaman.querySelectorAll('[data-set-theme].terkunci:not([hidden]):not([data-cari-sembunyi])')];
      const i = daftar.indexOf(pemicuFokus);
      if (i < 0 || daftar.length < 2) return;
      e.preventDefault();
      bukaSheet(daftar[(i + (e.key === 'ArrowRight' ? 1 : daftar.length - 1)) % daftar.length]);
    }
  }

  function bukaSheet(tombol) {
    const id = tombol.dataset.setTheme, def = NgumpulTheme.daftar[id];
    if (!def) return;
    const fokusLama = pemicuFokus && sheet ? pemicuFokus : null;
    if (sheet) { sheet.remove(); sheet = null; if (pengamat) pengamat.disconnect(); }
    document.removeEventListener('keydown', tombolSheet, true);
    pemicuFokus = tombol;
    void fokusLama;
    sheet = el('div', 'tema-coba-latar');
    const kartu = el('div', 'tema-coba-kartu');
    kartu.setAttribute('role', 'dialog'); kartu.setAttribute('aria-modal', 'true'); kartu.setAttribute('aria-labelledby', 'tema-coba-judul');

    const bingkai = el('div', 'tema-coba-bingkai');
    const iframe = el('iframe', 'tema-coba-iframe');
    iframe.title = 'Pratinjau tema ' + (def.nama || id);
    iframe.setAttribute('tabindex', '-1');
    iframe.setAttribute('loading', 'eager');
    iframe.style.width = LEBAR + 'px'; iframe.style.height = TINGGI + 'px';
    iframe.src = 'tema-pratinjau.html?tema=' + encodeURIComponent(id);
    bingkai.append(iframe, el('span', 'tema-coba-label', 'Pratinjau'));
    const skala = () => {
      const s = bingkai.clientWidth / LEBAR;
      iframe.style.transform = 'scale(' + s + ')';
      bingkai.style.height = Math.round(TINGGI * s) + 'px';
    };

    const kepala = el('div', 'tema-coba-kepala');
    const nama = el('h3', '', def.nama || id); nama.id = 'tema-coba-judul';
    const pack = el('p', 'tema-coba-pack', 'Pack ' + (NAMA_PACK[def.pack] || def.pack || '-') + ' · khusus Premium');
    kepala.append(nama, pack);
    const ciri = el('div', 'tema-coba-ciri');
    (def.genre || []).slice(0, 4).forEach(g => ciri.append(el('span', '', g)));
    Object.keys(CIRI).forEach(k => { if (def[k]) ciri.append(el('span', 'khas', CIRI[k])); });
    const aksi = el('div', 'tema-coba-aksi');
    const tutup = el('button', 'tema-coba-tbl', 'Tutup'); tutup.type = 'button';
    const beli = el('button', 'tema-coba-tbl utama', 'Buka Premium'); beli.type = 'button';
    aksi.append(tutup, beli);
    kartu.append(bingkai, kepala, ciri, aksi);
    sheet.append(kartu);
    document.body.appendChild(sheet);
    skala();
    if (window.ResizeObserver) { pengamat = new ResizeObserver(skala); pengamat.observe(bingkai); }
    sheet.addEventListener('mousedown', e => { if (e.target === sheet) tutupSheet(); });
    tutup.addEventListener('click', tutupSheet);
    beli.addEventListener('click', () => { tutupSheet(); if (window.NgumpulPremium) NgumpulPremium.buka(); });
    document.addEventListener('keydown', tombolSheet, true);
    setTimeout(() => beli.focus(), 30);
  }

  // fase tangkap: ambil alih klik pada tema terkunci sebelum penangan lama (yang hanya menampilkan toast)
  halaman.addEventListener('click', e => {
    const t = e.target.closest('[data-set-theme]');
    if (!t || !t.classList.contains('terkunci')) return;
    if (NgumpulTheme.isPremium()) return;
    e.preventDefault(); e.stopPropagation();
    bukaSheet(t);
  }, true);
  window.NgumpulTemaCoba = { buka: bukaSheet, tutup: tutupSheet };
})();
