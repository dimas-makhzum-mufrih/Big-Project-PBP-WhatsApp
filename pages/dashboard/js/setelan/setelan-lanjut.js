/* Preferensi lokal perangkat ini (kartu di Pengaturan > Tema & tampilan).
 * Semua baris Pengaturan lain (Chat, Privasi, Panggilan, Penyimpanan, Grup & server, Bantuan) ditangani setelan-api.js (server).
 * Preferensi per akun: localStorage ngumpul_set_<akunId>. API: window.NgumpulSet {get,set,reset}.
 * Efek: enterKirim (chat-aksi, grup-dasar), bacaTanda (dm-data), dnd (dm-call),
 *       sembunyiPreview & kurangiGerak (CSS lewat atribut di <html>). */
(() => {
  'use strict';
  if (typeof userAktif === 'undefined' || !userAktif) return;
  const $ = (id) => document.getElementById(id);
  const KUNCI = 'ngumpul_set_' + userAktif.id;
  const layarSentuh = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const AWAL = { enterKirim: !layarSentuh, bacaTanda: true, dnd: false, sembunyiPreview: false, kurangiGerak: false };
  const baca = () => { try { const o = JSON.parse(localStorage.getItem(KUNCI)); return Object.assign({}, AWAL, o && typeof o === 'object' ? o : {}); } catch (_) { return Object.assign({}, AWAL); } };
  const get = (k) => baca()[k];
  function set(k, v) { const o = baca(); o[k] = v; try { localStorage.setItem(KUNCI, JSON.stringify(o)); } catch (_) { } terapkan(); }
  function reset() { try { localStorage.removeItem(KUNCI); } catch (_) { } terapkan(); }
  function terapkan() {
    const s = baca(), h = document.documentElement;
    h.toggleAttribute('data-gerak-kurang', !!s.kurangiGerak);
    h.toggleAttribute('data-sembunyi-preview', !!s.sembunyiPreview);
  }
  window.NgumpulSet = { get, set, reset };
  terapkan();
  window.addEventListener('storage', (e) => { if (e.key === KUNCI) { terapkan(); segarkanSemua(); } });

  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const toast = (t) => { try { if (typeof tampilToastTema === 'function') return tampilToastTema(t); } catch (_) { } };
  const segarkanFn = [];
  const segarkanSemua = () => segarkanFn.forEach(f => { try { f(); } catch (_) { } });

  function sakelar(kunci, label, desk) {
    const baris = el('div', 'sl-baris'), t = el('div', 'sl-teks');
    t.append(el('b', '', label)); if (desk) t.append(el('small', '', desk));
    const b = el('button', 'notification-switch'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', label); b.append(el('span'));
    const sinkron = () => b.setAttribute('aria-checked', String(!!get(kunci)));
    b.addEventListener('click', () => { set(kunci, !get(kunci)); sinkron(); });
    segarkanFn.push(sinkron); sinkron();
    baris.append(t, b); return baris;
  }
  function aksi(label, desk, teksTombol, fn, bahaya) {
    const baris = el('div', 'sl-baris'), t = el('div', 'sl-teks');
    t.append(el('b', '', label)); if (desk) t.append(el('small', '', desk));
    const b = el('button', 'sl-tombol' + (bahaya ? ' bahaya' : ''), teksTombol); b.type = 'button'; b.addEventListener('click', () => fn(b));
    baris.append(t, b); return baris;
  }
  const kartu = (...a) => { const k = el('div', 'sl-kartu'); k.append(...a); return k; };
  const judulKecil = (t) => el('h4', 'sl-judul', t);

  // ---- kartu preferensi di Tema & tampilan ----
  const pt = $('panel-setelan-tema');
  if (pt) {
    const k = kartu(judulKecil('Perilaku di perangkat ini'),
      sakelar('kurangiGerak', 'Kurangi animasi', 'Mematikan animasi latar, efek, dan transisi.'),
      sakelar('sembunyiPreview', 'Sembunyikan pratinjau pesan', 'Daftar chat dan grup hanya menampilkan nama, tanpa isi pesan terakhir.'),
      sakelar('enterKirim', 'Enter untuk kirim', 'Nonaktif: Enter membuat baris baru, kirim dengan Ctrl+Enter atau tombol kirim.'),
      sakelar('bacaTanda', 'Tanda sudah dibaca', 'Nonaktif: pesan yang kamu buka tidak otomatis ditandai dibaca ke pengirim.'),
      sakelar('dnd', 'Jangan ganggu panggilan', 'Panggilan pribadi masuk tidak memunculkan dialog. Tetap tercatat di riwayat.'),
      aksi('Setel ulang', 'Mengembalikan semua pilihan di atas ke bawaan.', 'Setel ulang', () => { reset(); segarkanSemua(); toast('Preferensi dikembalikan'); }));
    k.classList.add('sl-kartu-tema'); const d = pt.querySelector('.theme-description'); (d ? d.after(k) : pt.prepend(k));
  }
  segarkanSemua();
})();
