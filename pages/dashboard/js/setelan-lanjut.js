/* Sub-halaman Pengaturan: Chat, Privasi, Panggilan, Penyimpanan & data, Grup & server, Bantuan,
 * plus ukuran huruf / kurangi animasi di Tema & tampilan.
 * Preferensi per akun: localStorage ngumpul_set_<akunId> (JSON). API: window.NgumpulSet {get,set,reset}.
 * Efek nyata: Enter kirim (chat-aksi/grup-dasar), centang baca (chat-data), jangan ganggu (grup.js),
 * undangan tautan (grup.js/grup-dasar.js), sembunyikan pratinjau, ukuran huruf, kurangi animasi. */
(() => {
  'use strict';
  if (typeof userAktif === 'undefined' || !userAktif) return;
  const $ = (id) => document.getElementById(id);
  const KUNCI = 'ngumpul_set_' + userAktif.id;
  const AWAL = { enterKirim: true, bacaTanda: true, dnd: false, undanganTautan: true, sembunyiPreview: false, ukuran: 'normal', kurangiGerak: false };
  const baca = () => { try { const o = JSON.parse(localStorage.getItem(KUNCI)); return Object.assign({}, AWAL, o && typeof o === 'object' ? o : {}); } catch (_) { return Object.assign({}, AWAL); } };
  const get = (k) => baca()[k];
  function set(k, v) { const o = baca(); o[k] = v; try { localStorage.setItem(KUNCI, JSON.stringify(o)); } catch (_) { } terapkan(); }
  function reset() { try { localStorage.removeItem(KUNCI); } catch (_) { } terapkan(); }
  const UKURAN = { kecil: '.85rem', normal: '.95rem', besar: '1.1rem', 'sangat besar': '1.25rem' };

  function terapkan() {
    const s = baca(), h = document.documentElement;
    h.style.setProperty('--ukuran-pesan', UKURAN[s.ukuran] || UKURAN.normal);
    h.toggleAttribute('data-ukuran-set', s.ukuran !== 'normal');
    h.toggleAttribute('data-gerak-kurang', !!s.kurangiGerak);
    h.toggleAttribute('data-sembunyi-preview', !!s.sembunyiPreview);
  }
  window.NgumpulSet = { get, set, reset };
  terapkan();
  window.addEventListener('storage', (e) => { if (e.key === KUNCI) { terapkan(); segarkanSemua(); } });

  // ---------- util DOM ----------
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const daftar = document.querySelector('.settings-list-flow'), judul = $('judul-panel-setelan'), kembali = $('btn-kembali-ke-chat');
  const jangkar = $('panel-setelan-premium');
  if (!daftar || !jangkar) return;
  const toast = (t) => { try { if (typeof tampilToastTema === 'function') return tampilToastTema(t); } catch (_) { } let n = $('sl-toast'); if (!n) { n = el('div', 'sl-toast'); n.id = 'sl-toast'; n.setAttribute('role', 'status'); document.body.append(n); } n.textContent = t; n.classList.add('tampil'); clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('tampil'), 2200); };

  const segarkanFn = [];
  const segarkanSemua = () => segarkanFn.forEach(f => { try { f(); } catch (_) { } });

  function sakelar(kunci, label, desk, onUbah) {
    const baris = el('div', 'sl-baris'), t = el('div', 'sl-teks');
    t.append(el('b', '', label)); if (desk) t.append(el('small', '', desk));
    const b = el('button', 'notification-switch'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', label);
    b.append(el('span'));
    const sinkron = () => b.setAttribute('aria-checked', String(!!get(kunci)));
    b.addEventListener('click', () => { set(kunci, !get(kunci)); sinkron(); if (onUbah) onUbah(get(kunci)); });
    segarkanFn.push(sinkron); sinkron();
    baris.append(t, b); return baris;
  }
  function pilihan(kunci, label, opsi, desk) {
    const baris = el('div', 'sl-baris sl-kolom'), t = el('div', 'sl-teks');
    t.append(el('b', '', label)); if (desk) t.append(el('small', '', desk));
    const g = el('div', 'sl-seg'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
    const tombol = opsi.map(([v, teks]) => { const b = el('button', 'sl-seg-opsi', teks); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = v; b.addEventListener('click', () => { set(kunci, v); sinkron(); }); g.append(b); return b; });
    const sinkron = () => tombol.forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === get(kunci))));
    segarkanFn.push(sinkron); sinkron();
    baris.append(t, g); return baris;
  }
  function aksi(label, desk, teksTombol, fn, bahaya) {
    const baris = el('div', 'sl-baris'), t = el('div', 'sl-teks');
    t.append(el('b', '', label)); if (desk) t.append(el('small', '', desk));
    const b = el('button', 'sl-tombol' + (bahaya ? ' bahaya' : ''), teksTombol); b.type = 'button'; b.addEventListener('click', () => fn(b));
    baris.append(t, b); return baris;
  }
  const kartu = (...anak) => { const k = el('div', 'sl-kartu'); k.append(...anak); return k; };
  const judulKecil = (t) => el('h4', 'sl-judul', t);

  // ---------- data ----------
  const semuaPengguna = () => { try { return (getUsers() || []).filter(u => u && String(u.id) !== String(userAktif.id)); } catch (_) { return []; } };
  const namaDari = (id) => { try { const p = getProfil(id); if (p && p.nama) return p.nama; } catch (_) { } const u = semuaPengguna().find(x => String(x.id) === String(id)); return (u && (u.nama || u.username)) || ('Pengguna ' + id); };
  const ukuranByte = (s) => s.length * 2;
  const fmt = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  function pemakaian() {
    const k = { 'Pesan': 0, 'Draf': 0, 'Panggilan': 0, 'Papan & kartu': 0, 'Lainnya': 0 };
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i); if (!key || key.indexOf('ngumpul_') !== 0) continue;
      const n = ukuranByte(key + (localStorage.getItem(key) || ''));
      if (/^ngumpul_(pesan|reaksi_pesan)/.test(key)) k['Pesan'] += n;
      else if (/^ngumpul_draf/.test(key)) k['Draf'] += n;
      else if (/^ngumpul_riwayat_panggilan/.test(key)) k['Panggilan'] += n;
      else if (/^ngumpul_(papan|kartu)/.test(key)) k['Papan & kartu'] += n;
      else k['Lainnya'] += n;
    }
    return k;
  }
  const hapusIdb = (nama) => new Promise(r => { try { const q = indexedDB.deleteDatabase(nama); q.onsuccess = q.onerror = q.onblocked = () => r(); } catch (_) { r(); } });

  // ---------- kerangka halaman ----------
  const halaman = {};
  function buatHalaman(id, judulTeks, isi, intro) {
    const p = el('section', 'sl-halaman'); p.id = 'panel-setelan-' + id; p.hidden = true;
    if (intro) p.append(el('p', 'sl-intro', intro));
    p.append(...isi); jangkar.after(p); halaman[id] = { p, judul: judulTeks };
  }
  const semuaPanel = () => ['panel-setelan-tema', 'panel-setelan-notifikasi', 'panel-setelan-premium'].map($).filter(Boolean).concat(Object.values(halaman).map(h => h.p));
  function buka(id) {
    const h = halaman[id]; if (!h) return;
    semuaPanel().forEach(p => { p.hidden = true; });
    daftar.style.display = 'none'; h.p.hidden = false; if (judul) judul.textContent = h.judul;
    h.p.scrollTop = 0; segarkanSemua(); if (h.p._segar) h.p._segar();
  }
  function tutup() { Object.values(halaman).forEach(h => { h.p.hidden = true; }); daftar.style.display = 'block'; if (judul) judul.textContent = 'Pengaturan'; }
  if (kembali) kembali.addEventListener('click', (e) => { if (Object.values(halaman).some(h => !h.p.hidden)) { e.stopImmediatePropagation(); tutup(); } }, true);

  // ---------- Chat ----------
  buatHalaman('chat', 'Chat', [
    kartu(judulKecil('Mengetik'),
      sakelar('enterKirim', 'Enter untuk kirim', 'Nonaktif: Enter membuat baris baru, kirim dengan Ctrl+Enter atau tombol kirim.')),
    kartu(judulKecil('Tampilan'),
      pilihan('ukuran', 'Ukuran huruf pesan', [['kecil', 'Kecil'], ['normal', 'Normal'], ['besar', 'Besar'], ['sangat besar', 'Sangat besar']]),
      sakelar('sembunyiPreview', 'Sembunyikan pratinjau pesan', 'Daftar chat dan grup hanya menampilkan nama, tanpa isi pesan terakhir.')),
    kartu(judulKecil('Riwayat'),
      aksi('Ekspor semua chat pribadi', 'Unduh file JSON berisi percakapanmu (teks saja).', 'Ekspor', () => eksporChat()),
      aksi('Hapus semua chat pribadi', 'Menghapus isi seluruh percakapan pribadi milikmu. Tidak bisa dibatalkan.', 'Hapus', () => hapusChat(), true))
  ]);
  function eksporChat() {
    const data = semuaPengguna().map(u => ({ dengan: namaDari(u.id), id: u.id, pesan: ambilPesanChat(u.id).map(m => ({ dari: String(m.sender) === String(userAktif.id) ? 'saya' : namaDari(m.sender), teks: m.text || '', waktu: m.time || '', lampiran: m.lampiran ? m.lampiran.jenis : (m.papanId ? 'papan' : undefined) })) })).filter(x => x.pesan.length);
    if (!data.length) return toast('Belum ada chat untuk diekspor');
    const blob = new Blob([JSON.stringify({ akun: userAktif.id, diekspor: new Date().toISOString(), chat: data }, null, 2)], { type: 'application/json' });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'ngumpul-chat-' + userAktif.id + '.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Chat diekspor (' + data.length + ' percakapan)');
  }
  function hapusChat() {
    if (!confirm('Hapus SEMUA isi chat pribadi? Tindakan ini tidak bisa dibatalkan.')) return;
    semuaPengguna().forEach(u => { try { simpanPesanChat(u.id, []); } catch (_) { } });
    try { renderChatList(); } catch (_) { } segarkanSemua(); toast('Semua chat pribadi dihapus');
  }

  // ---------- Privasi ----------
  const daftarBlok = el('div', 'sl-daftar');
  buatHalaman('privasi', 'Privasi', [
    kartu(judulKecil('Pesan'),
      sakelar('bacaTanda', 'Tanda sudah dibaca', 'Nonaktif: kamu tidak menandai pesan sebagai dibaca, sehingga pengirim tidak melihat "Dibaca".')),
    kartu(judulKecil('Pengguna diblokir'), daftarBlok)
  ]);
  function gambarBlokir() {
    daftarBlok.replaceChildren();
    let ids = []; try { ids = daftarBlokir(userAktif.id); } catch (_) { }
    if (!ids.length) { daftarBlok.append(el('p', 'sl-kosong', 'Belum ada pengguna yang diblokir.')); return; }
    ids.forEach(id => { const b = el('div', 'sl-baris'), t = el('div', 'sl-teks'); t.append(el('b', '', namaDari(id))); const x = el('button', 'sl-tombol', 'Buka blokir'); x.type = 'button'; x.addEventListener('click', () => { ubahBlokir(id, false); gambarBlokir(); toast('Blokir dibuka'); }); b.append(t, x); daftarBlok.append(b); });
  }
  halaman.privasi.p._segar = gambarBlokir;

  // ---------- Panggilan ----------
  const infoRiwayat = el('small', '', '');
  buatHalaman('panggilan', 'Panggilan', [
    kartu(judulKecil('Panggilan masuk'),
      sakelar('dnd', 'Jangan ganggu', 'Panggilan masuk tidak memunculkan dialog. Tetap tercatat sebagai tak terjawab di riwayat.')),
    kartu(judulKecil('Riwayat'),
      aksi('Hapus riwayat panggilan', 'Mengosongkan tab Telepon.', 'Hapus', () => { if (!confirm('Hapus seluruh riwayat panggilan?')) return; try { localStorage.removeItem('ngumpul_riwayat_panggilan:' + userAktif.id); } catch (_) { } location.reload(); }, true))
  ]);

  // ---------- Penyimpanan & data ----------
  const meter = el('div', 'sl-meter'), rincian = el('div', 'sl-daftar'), totalTeks = el('p', 'sl-intro', '');
  buatHalaman('penyimpanan', 'Penyimpanan & data', [
    kartu(judulKecil('Pemakaian di perangkat ini'), totalTeks, meter, rincian),
    kartu(judulKecil('Bersihkan'),
      aksi('Hapus draf', 'Menghapus semua draf pesan yang belum terkirim.', 'Hapus', () => { const del = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('ngumpul_draf') === 0 && k.indexOf(userAktif.id) > -1) del.push(k); } del.forEach(k => localStorage.removeItem(k)); gambarPenyimpanan(); try { renderChatList(); } catch (_) { } toast(del.length + ' draf dihapus'); }),
      aksi('Hapus media chat', 'Foto, dokumen, dan video yang tersimpan di perangkat ini akan hilang dari chat.', 'Hapus', async () => { if (!confirm('Hapus semua media chat di perangkat ini? Foto dan berkas di chat tidak bisa dibuka lagi.')) return; await hapusIdb('ngumpul_chat_media_db'); await hapusIdb('ngumpul_media_grup'); gambarPenyimpanan(); toast('Media chat dihapus'); }, true))
  ]);
  const WARNA = ['#4f8cff', '#35c58a', '#f5a524', '#c26bff', '#8a94a6'];
  async function gambarPenyimpanan() {
    const k = pemakaian(), total = Object.values(k).reduce((a, b) => a + b, 0);
    meter.replaceChildren(); rincian.replaceChildren();
    Object.entries(k).forEach(([n, v], i) => {
      if (v) { const s = el('span'); s.style.flex = String(v); s.style.background = WARNA[i]; s.title = n; meter.append(s); }
      const b = el('div', 'sl-baris sl-rapat'), t = el('div', 'sl-teks'); const d = el('i', 'sl-titik'); d.style.background = WARNA[i]; t.append(d, el('b', '', n)); b.append(t, el('small', '', fmt(v))); rincian.append(b);
    });
    totalTeks.textContent = 'Data teks: ' + fmt(total);
    try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e && e.usage != null) totalTeks.textContent += ' · Total termasuk media: ' + fmt(e.usage); } } catch (_) { }
  }
  halaman.penyimpanan.p._segar = gambarPenyimpanan;

  // ---------- Grup & server ----------
  buatHalaman('grup-server', 'Grup & server', [
    kartu(judulKecil('Undangan'),
      sakelar('undanganTautan', 'Terima undangan lewat tautan', 'Nonaktif: membuka tautan undangan grup tidak akan menampilkan dialog bergabung.')),
    kartu(judulKecil('Tampilan'),
      sakelar('sembunyiPreview', 'Sembunyikan pratinjau pesan', 'Sama dengan pengaturan di Chat; berlaku untuk daftar chat dan grup.'))
  ]);

  // ---------- Bantuan ----------
  const FAQ = [
    ['Bagaimana cara menyematkan pesan?', 'Tekan lama atau klik kanan pesan, pilih Sematkan. Akun gratis bisa 3 sematan per chat, Premium 5.'],
    ['Bagaimana cara menelepon?', 'Buka chat pribadi lalu tekan ikon telepon atau video di header. Di grup, buka channel suara/video.'],
    ['Kenapa tema tertentu terkunci?', 'Tema bertanda Plus butuh Premium. Aktifkan lewat Pengaturan > Premium (versi demo).'],
    ['Apakah chat saya aman?', 'Versi ini menyimpan data di perangkat (localStorage/IndexedDB). Backend dan enkripsi menyusul.'],
    ['Pesan tidak terkirim ke perangkat lain?', 'Saat ini sinkron antar-tab dalam satu browser. Antar-perangkat menunggu backend.']
  ];
  const faq = el('div', 'sl-faq');
  FAQ.forEach(([q, a]) => { const d = el('details', 'sl-detail'); d.append(el('summary', '', q), el('p', '', a)); faq.append(d); });
  const pintasan = el('div', 'sl-daftar');
  [['Enter', 'Kirim pesan (atur di Chat)'], ['Shift + Enter', 'Baris baru'], ['Ctrl + Enter', 'Kirim saat Enter nonaktif'], ['Esc', 'Tutup panel / pencarian']].forEach(([a, b]) => { const r = el('div', 'sl-baris sl-rapat'); r.append(el('kbd', 'sl-kbd', a), el('small', '', b)); pintasan.append(r); });
  const masuk = el('textarea', 'sl-area'); masuk.rows = 3; masuk.maxLength = 500; masuk.placeholder = 'Tulis masukan atau laporan masalah…'; masuk.setAttribute('aria-label', 'Masukan');
  const KF = 'ngumpul_masukan_' + userAktif.id;
  const jmlMasukan = el('small', 'sl-kosong', '');
  const kirimMasukan = el('button', 'sl-tombol utama', 'Simpan masukan'); kirimMasukan.type = 'button';
  const bacaMasukan = () => { try { const a = JSON.parse(localStorage.getItem(KF)); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
  const sinkMasukan = () => { const n = bacaMasukan().length; jmlMasukan.textContent = n ? n + ' masukan tersimpan di perangkat (akan dikirim saat backend siap).' : ''; };
  kirimMasukan.addEventListener('click', () => { const t = masuk.value.trim(); if (!t) return toast('Tulis masukan dulu'); const a = bacaMasukan(); a.push({ teks: t, waktu: Date.now() }); try { localStorage.setItem(KF, JSON.stringify(a.slice(-50))); } catch (_) { } masuk.value = ''; sinkMasukan(); toast('Masukan tersimpan, terima kasih!'); });
  buatHalaman('bantuan', 'Bantuan', [
    kartu(judulKecil('Pertanyaan umum'), faq),
    kartu(judulKecil('Pintasan keyboard'), pintasan),
    kartu(judulKecil('Kirim masukan'), masuk, kirimMasukan, jmlMasukan),
    kartu(judulKecil('Tentang'), (() => { const d = el('div', 'sl-teks'); d.append(el('b', '', 'Ngumpul'), el('small', '', 'Versi demo · Big Project PBP · dibuat oleh tim Ngumpul')); return d; })(),
      aksi('Setel ulang pengaturan', 'Mengembalikan Chat, Privasi, Panggilan, dan tampilan ke bawaan.', 'Setel ulang', () => { if (!confirm('Kembalikan semua pengaturan ini ke bawaan?')) return; reset(); segarkanSemua(); toast('Pengaturan dikembalikan'); }))
  ]);
  halaman.bantuan.p._segar = sinkMasukan;

  // ---------- Tema & tampilan: ukuran huruf + kurangi animasi ----------
  const pt = $('panel-setelan-tema');
  if (pt) {
    const k = kartu(judulKecil('Teks & gerak'), pilihan('ukuran', 'Ukuran huruf pesan', [['kecil', 'Kecil'], ['normal', 'Normal'], ['besar', 'Besar'], ['sangat besar', 'Sangat besar']]), sakelar('kurangiGerak', 'Kurangi animasi', 'Mematikan animasi latar, efek, dan transisi.'));
    k.classList.add('sl-kartu-tema'); const d = pt.querySelector('.theme-description'); (d ? d.after(k) : pt.prepend(k));
    const sub = document.querySelector('[data-fitur="tema"] small'); if (sub) sub.textContent = 'Tema, ukuran huruf, animasi';
  }

  // ---------- hubungkan baris menu ----------
  ['chat', 'privasi', 'panggilan', 'penyimpanan', 'grup-server', 'bantuan'].forEach(id => {
    const b = document.querySelector('.settings-row-item[data-fitur="' + id + '"]'); if (!b) return;
    b.removeAttribute('title'); b.setAttribute('role', 'button'); b.tabIndex = 0; b.style.cursor = 'pointer';
    b.addEventListener('click', () => buka(id));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(id); } });
  });
  // halaman lain yang dibuka menutup sub-halaman kita (premium/tema/notifikasi memakai pola yang sama)
  ['btn-setelan-notifikasi', 'baris-premium'].forEach(i => { const b = $(i); if (b) b.addEventListener('click', () => Object.values(halaman).forEach(h => { h.p.hidden = true; })); });
  segarkanSemua();
})();
