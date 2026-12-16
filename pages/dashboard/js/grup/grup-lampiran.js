/* Menu "+" berbentuk lingkaran ikon (gaya WhatsApp) untuk ruang grup.
 * Dipakai: NgumpulMenuLampiran.buka(tombolPemicu, [{ label, ikon, warna, aksi }]).
 * Ikon memakai id simbol Font Awesome di sprite dashboard.html (fa-...). */
const NgumpulMenuLampiran = (() => {
    let aktif = null;

    function tutup() {
        if (!aktif) return;
        const { panel, pemicu, pendengar } = aktif;
        aktif = null;
        document.removeEventListener('pointerdown', pendengar.klik, true);
        document.removeEventListener('keydown', pendengar.tombol, true);
        window.removeEventListener('resize', tutup);
        panel.classList.add('keluar');
        setTimeout(() => panel.remove(), 140);
        pemicu?.setAttribute('aria-expanded', 'false');
        pemicu?.focus?.({ preventScroll: true });
    }

    function buka(pemicu, daftar) {
        if (aktif) { const sama = aktif.pemicu === pemicu; tutup(); if (sama) return; }
        const panel = document.createElement('div');
        panel.className = 'lampiran-pop';
        panel.setAttribute('role', 'menu');
        const grid = document.createElement('div');
        grid.className = 'lampiran-grid';
        daftar.forEach((item, i) => {
            const tombol = document.createElement('button');
            tombol.type = 'button';
            tombol.className = 'lampiran-item';
            tombol.setAttribute('role', 'menuitem');
            tombol.style.setProperty('--i', i);
            const lingkar = document.createElement('span');
            lingkar.className = 'lampiran-ikon';
            lingkar.style.background = item.warna || '#7c5cfc';
            const ns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('class', 'ikon fa');
            svg.setAttribute('aria-hidden', 'true');
            const use = document.createElementNS(ns, 'use');
            use.setAttribute('href', '#' + item.ikon);
            svg.appendChild(use);
            lingkar.appendChild(svg);
            tombol.append(lingkar, document.createTextNode(item.label));
            tombol.addEventListener('click', () => { tutup(); item.aksi(); });
            grid.appendChild(tombol);
        });
        panel.appendChild(grid);
        document.body.appendChild(panel);

        // letakkan tepat di atas tombol pemicu, tetap di dalam layar
        const r = pemicu.getBoundingClientRect();
        const lebar = Math.min(panel.offsetWidth, innerWidth - 16);
        panel.style.left = Math.max(8, Math.min(r.left, innerWidth - lebar - 8)) + 'px';
        panel.style.bottom = Math.max(8, innerHeight - r.top + 10) + 'px';
        panel.style.transformOrigin = '24px 100%';

        const pendengar = {
            klik: e => { if (!panel.contains(e.target) && !pemicu.contains(e.target)) tutup(); },
            tombol: e => { if (e.key === 'Escape') { e.stopPropagation(); tutup(); } }
        };
        document.addEventListener('pointerdown', pendengar.klik, true);
        document.addEventListener('keydown', pendengar.tombol, true);
        window.addEventListener('resize', tutup);
        pemicu.setAttribute('aria-expanded', 'true');
        aktif = { panel, pemicu, pendengar };
        grid.querySelector('button')?.focus({ preventScroll: true });
    }

    return { buka, tutup };
})();
