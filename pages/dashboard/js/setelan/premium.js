/* Halaman Premium di Pengaturan (menggantikan kode rahasia lama).
 * Status disimpan di localStorage ngumpul_premium_<idAkun> = "1" (sama dengan yang dibaca theme.js).
 * Kalau server punya /api/premium, status di server yang berlaku (ditulis ulang ke localStorage).
 * Kalau tidak ada (404 atau server mati), tetap memakai tanda lokal seperti sebelumnya. */
(() => {
  'use strict';
  if (typeof userAktif === 'undefined' || !userAktif) return;
  const $ = (id) => document.getElementById(id);
  const baris = $('baris-premium'), panel = $('panel-setelan-premium'), aksi = $('btn-premium-aksi');
  if (!baris || !panel || !aksi) return;
  const KUNCI = 'ngumpul_premium_' + userAktif.id;
  const BATAS = { gratis: 3, premium: 5 };
  const aktif = () => { try { return localStorage.getItem(KUNCI) === '1'; } catch (e) { return false; } };
  const batasPin = () => aktif() ? BATAS.premium : BATAS.gratis;

  const simpanLokal = (on) => { try { if (on) localStorage.setItem(KUNCI, '1'); else localStorage.removeItem(KUNCI); } catch (e) { } };
  const adaServer = (e) => e && (e.status === 404 || e.status === undefined || e.status >= 500) ? false : true;
  const kabarkan = () => document.dispatchEvent(new CustomEvent('ngumpul:premium-berubah', { detail: { aktif: aktif() } }));
  function terapkanDariServer(premium) {
    if (!premium || typeof premium.active !== 'boolean') return;
    const berubah = premium.active !== aktif();
    simpanLokal(premium.active);
    if (berubah) {
      if (!premium.active) { try { if (window.NgumpulTheme) NgumpulTheme.setTheme(NgumpulTheme.getTheme()); } catch (e) { } }
      segarkanTema(); segarkan(); kabarkan();
    }
  }
  async function panggilServer(jalur, body) {
    try {
      const data = await NgumpulAuth.api(jalur, { method: 'POST', body });
      return { ok: true, premium: data && data.premium };
    } catch (e) {
      return { ok: false, galat: e };
    }
  }

  function segarkan() {
    const on = aktif();
    $('premium-ringkas').textContent = on ? 'Aktif · semua tema dan ' + BATAS.premium + ' sematan' : 'Tema eksklusif dan lebih banyak sematan';
    $('premium-status-teks').textContent = on ? 'Terima kasih! Semua tema dan fitur premium sudah terbuka.' : 'Buka semua tema dan ' + BATAS.premium + ' sematan pesan per chat.';
    $('premium-lencana').hidden = !on;
    aksi.textContent = on ? 'Nonaktifkan Premium' : 'Aktifkan Premium';
    aksi.classList.toggle('premium-tombol-sekunder', on);
    baris.classList.toggle('aktif', on);
    panel.classList.toggle('aktif', on);
  }
  function segarkanTema() {
    ['perbaruiPilihanTema', 'perbaruiKunciTema', 'perbaruiPanelSky', 'perbaruiPanelAurora', 'perbaruiPanelGolden', 'perbaruiPanelHiasan']
      .forEach(n => { try { if (typeof window[n] === 'function') window[n](); } catch (e) { } });
  }
  function buka() {
    if (typeof bukaSetelan === 'function') { const lyr = $('panel-layer-setelan'); if (lyr && getComputedStyle(lyr).display === 'none') bukaSetelan(); }
    NgumpulSetelanNav.buka('premium'); segarkan();
  }
  baris.addEventListener('click', buka);
  baris.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(); } });
  aksi.addEventListener('click', async () => {
    aksi.disabled = true;
    try {
      if (!aktif()) {
        let hasil = await panggilServer('premium/activate');
        if (!hasil.ok && hasil.galat && hasil.galat.status === 403) {
          const kode = window.prompt('Masukkan kode aktivasi premium');
          if (kode) hasil = await panggilServer('premium/activate', { code: kode.trim() });
        }
        if (hasil.ok && hasil.premium) simpanLokal(hasil.premium.active);
        else if (hasil.galat && adaServer(hasil.galat)) { alert(hasil.galat.message || 'Aktivasi premium gagal.'); return; }
        else simpanLokal(true); // server belum punya endpoint premium: pakai tanda lokal
        segarkanTema(); segarkan();
        if (aktif() && typeof tampilPopupPlus === 'function') tampilPopupPlus();
      } else {
        if (!confirm('Nonaktifkan Premium? Tema premium akan diganti ke Terang dan batas sematan kembali ke ' + BATAS.gratis + '.')) return;
        const hasil = await panggilServer('premium/cancel');
        if (hasil.ok && hasil.premium) simpanLokal(hasil.premium.active);
        else if (hasil.galat && adaServer(hasil.galat)) { alert(hasil.galat.message || 'Pembatalan premium gagal.'); return; }
        else simpanLokal(false);
        try { if (window.NgumpulTheme) NgumpulTheme.setTheme('light'); } catch (e) { }
        segarkanTema(); segarkan();
      }
      kabarkan();
    } finally { aksi.disabled = false; }
  });
  window.addEventListener('storage', (e) => { if (e.key === KUNCI) segarkan(); });
  window.NgumpulPremium = { aktif, batasPin, buka, BATAS };
  segarkan();
  // Sinkron dengan server saat dashboard dibuka (diam-diam; gagal berarti tetap lokal).
  NgumpulAuth.api('premium').then((d) => terapkanDariServer(d && d.premium)).catch(() => { });
})();
