/*
 * grup-aksi-cepat.js - tombol "Buat grup" dan "Gabung grup" yang langsung terlihat di tab Grup.
 * Keduanya memakai alur yang sama dengan menu + (menu-grup-baru / menu-grup-gabung),
 * jadi dialog dan aturan di grup.js tidak diduplikasi.
 */
(() => {
    const pasang = (idTombol, idMenu) => {
        const tombol = document.getElementById(idTombol);
        if (!tombol) return;
        tombol.addEventListener('click', () => document.getElementById(idMenu)?.click());
    };
    pasang('btn-buat-grup', 'menu-grup-baru');
    pasang('btn-gabung-grup', 'menu-grup-gabung');
})();
