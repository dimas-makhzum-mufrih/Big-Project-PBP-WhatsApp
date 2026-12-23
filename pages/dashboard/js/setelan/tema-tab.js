/* Tampilan baru halaman Pengaturan > Tema & tampilan.
 *   - Hero "Tema aktif" (pratinjau, nama, pack, pintasan Terang/Gelap).
 *   - Dua tab: Tema (filter genre, pencarian, daftar pack) dan Tampilan (preferensi perangkat dan tingkat hiasan).
 *   - Kolom cari tema: ketik nama tema atau pack.
 * Berkas ini hanya memindahkan elemen yang sudah dibuat setelan.js dan setelan-lanjut.js, jadi semua tombol dan
 * penangannya tetap yang lama. Dimuat setelah keduanya. */
(() => {
  'use strict';
  const halaman = document.getElementById('panel-setelan-tema');
  if (!halaman || halaman.querySelector('.tema-tab')) return;
  const el = (tag, kelas, teks) => { const n = document.createElement(tag); if (kelas) n.className = kelas; if (teks != null) n.textContent = teks; return n; };
  const ikon = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ikon'); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };

  const deskripsi = halaman.querySelector('.theme-description');
  const kartuPref = halaman.querySelector('.sl-kartu-tema');
  const barGenre = document.getElementById('bar-genre-tema');
  const opsi = halaman.querySelector('.theme-options');
  if (!opsi) return;

  // ---- hero tema aktif ----
  const hero = el('div', 'tema-hero');
  const pratinjau = el('div', 'tema-hero-pratinjau');
  const teks = el('div', 'tema-hero-teks');
  const label = el('span', 'tema-hero-label', 'Tema aktif');
  const nama = el('span', 'tema-hero-nama', '-');
  const pack = el('span', 'tema-hero-pack', '');
  teks.append(label, nama, pack);
  const aksi = el('div', 'tema-hero-aksi');
  const btnTerang = el('button', '', 'Terang'); btnTerang.type = 'button'; btnTerang.dataset.cepat = 'light';
  const btnGelap = el('button', '', 'Gelap'); btnGelap.type = 'button'; btnGelap.dataset.cepat = 'dark';
  aksi.append(btnTerang, btnGelap);
  hero.append(pratinjau, teks, aksi);
  [btnTerang, btnGelap].forEach(b => b.addEventListener('click', () => {
    const tombol = halaman.querySelector('[data-set-theme="' + b.dataset.cepat + '"]');
    if (tombol) tombol.click();
  }));

  function segarkanHero() {
    if (!window.NgumpulTheme) return;
    const id = NgumpulTheme.getTheme();
    const def = NgumpulTheme.daftar && NgumpulTheme.daftar[id];
    const tombol = halaman.querySelector('[data-set-theme="' + id + '"]');
    pratinjau.textContent = '';
    const pv = tombol && tombol.querySelector('.theme-preview');
    if (pv) pratinjau.append(pv.cloneNode(true));
    nama.textContent = (def && def.nama) || (tombol && tombol.querySelector('b') && tombol.querySelector('b').textContent) || id;
    const kepalaPack = tombol && tombol.closest('.tema-pack') && tombol.closest('.tema-pack').querySelector('.tema-pack-judul b');
    pack.textContent = kepalaPack ? 'Pack ' + kepalaPack.textContent + (def && def.premium ? ' · Plus' : '') : 'Tema dasar';
    btnTerang.setAttribute('aria-pressed', String(id === 'light'));
    btnGelap.setAttribute('aria-pressed', String(id === 'dark'));
  }

  // ---- tab ----
  const tab = el('div', 'tema-tab'); tab.setAttribute('role', 'tablist'); tab.setAttribute('aria-label', 'Bagian tema');
  const paneTema = el('div', 'tema-pane'); paneTema.dataset.pane = 'tema'; paneTema.setAttribute('role', 'tabpanel');
  const paneTampil = el('div', 'tema-pane'); paneTampil.dataset.pane = 'tampilan'; paneTampil.setAttribute('role', 'tabpanel'); paneTampil.hidden = true;
  const tabs = [['tema', 'Tema', paneTema], ['tampilan', 'Tampilan', paneTampil]].map(([id, judul, pane]) => {
    const b = el('button', '', judul); b.type = 'button'; b.id = 'tema-tab-' + id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tema-pane-' + id);
    pane.id = 'tema-pane-' + id; pane.setAttribute('aria-labelledby', b.id);
    b.addEventListener('click', () => pilih(id));
    tab.append(b); return { id, b, pane };
  });
  function pilih(id) {
    tabs.forEach(t => { const on = t.id === id; t.b.setAttribute('aria-selected', String(on)); t.b.tabIndex = on ? 0 : -1; t.pane.hidden = !on; });
    try { sessionStorage.setItem('ngumpul_tab_tema', id); } catch (_) { /* penyimpanan diblokir */ }
  }
  tab.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = tabs.findIndex(t => t.b.getAttribute('aria-selected') === 'true');
    const j = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    pilih(tabs[j].id); tabs[j].b.focus();
  });

  // ---- pencarian ----
  const cari = el('div', 'tema-cari');
  const input = el('input'); input.type = 'search'; input.placeholder = 'Cari tema atau pack'; input.setAttribute('aria-label', 'Cari tema'); input.autocomplete = 'off';
  cari.append(ikon('i-search'), input);
  const kosong = el('p', 'tema-kosong', 'Tidak ada tema yang cocok.'); kosong.hidden = true;

  function terapkanCari() {
    const q = input.value.trim().toLowerCase();
    const semua = [...halaman.querySelectorAll('[data-set-theme]')];
    semua.forEach(b => {
      const gabung = (b.textContent + ' ' + ((b.closest('.tema-pack') || {}).dataset || {}).pack + ' ' + (b.closest('.tema-pack') ? b.closest('.tema-pack').querySelector('.tema-pack-judul b').textContent : '')).toLowerCase();
      if (q && gabung.indexOf(q) === -1) b.setAttribute('data-cari-sembunyi', ''); else b.removeAttribute('data-cari-sembunyi');
    });
    let ada = 0;
    opsi.querySelectorAll('.tema-dasar, .tema-pack').forEach(w => {
      const isi = w.querySelector('[data-set-theme]:not([data-cari-sembunyi]):not([hidden])');
      if (q && !isi) w.setAttribute('data-cari-sembunyi', ''); else w.removeAttribute('data-cari-sembunyi');
      if (q && isi) { ada++; if (w.tagName === 'DETAILS') w.open = true; }
    });
    kosong.hidden = !(q && !ada);
    if (!q && typeof bukaPackAktif === 'function') bukaPackAktif();
  }
  input.addEventListener('input', terapkanCari);

  // ---- susun ulang ----
  if (barGenre) paneTema.append(barGenre);
  paneTema.append(cari, kosong, opsi);
  if (kartuPref) paneTampil.append(kartuPref);
  const hiasan = document.getElementById('panel-hiasan');
  if (hiasan) paneTampil.append(hiasan);
  if (deskripsi) deskripsi.hidden = true;
  halaman.prepend(hero, tab, paneTema, paneTampil);

  let awal = 'tema';
  try { awal = sessionStorage.getItem('ngumpul_tab_tema') || 'tema'; } catch (_) { /* penyimpanan diblokir */ }
  pilih(awal === 'tampilan' ? 'tampilan' : 'tema');
  segarkanHero();
  document.addEventListener('ngumpul:tema-berubah', segarkanHero);
  document.addEventListener('ngumpul:setelan-halaman', e => { if (e.detail && e.detail.id === 'tema') segarkanHero(); });
})();
