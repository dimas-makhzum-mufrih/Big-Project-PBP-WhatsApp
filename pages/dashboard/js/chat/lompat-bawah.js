/*
 * lompat-bawah.js - tombol bulat "lompat ke pesan terbaru".
 * Muncul saat daftar pesan digulir cukup jauh dari bawah; klik menggulung mulus ke pesan terakhir.
 */
(() => {
    const daftar = document.getElementById('box-list-pesan');
    if (!daftar || !daftar.parentElement) return;

    const AMBANG = 360; // px dari dasar sebelum tombol muncul
    const induk = daftar.parentElement;
    if (getComputedStyle(induk).position === 'static') induk.style.position = 'relative';

    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'lompat-bawah';
    tombol.setAttribute('aria-label', 'Lompat ke pesan terbaru');
    tombol.title = 'Pesan terbaru';
    tombol.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    induk.appendChild(tombol);

    function jauh() { return daftar.scrollHeight - daftar.scrollTop - daftar.clientHeight > AMBANG; }
    let menunggu = false;
    function perbarui() {
        menunggu = false;
        tombol.classList.toggle('tampil', jauh());
        tombol.tabIndex = tombol.classList.contains('tampil') ? 0 : -1;
    }
    function jadwal() { if (!menunggu) { menunggu = true; requestAnimationFrame(perbarui); } }

    daftar.addEventListener('scroll', jadwal, { passive: true });
    window.addEventListener('resize', jadwal);
    // pesan dirender ulang / chat berganti: periksa lagi
    new MutationObserver(jadwal).observe(daftar, { childList: true });
    document.addEventListener('ngumpul:buka-chat', jadwal);

    tombol.addEventListener('click', () => {
        const kurang = matchMedia('(prefers-reduced-motion: reduce)').matches;
        daftar.scrollTo({ top: daftar.scrollHeight, behavior: kurang ? 'auto' : 'smooth' });
    });
    jadwal();
})();
