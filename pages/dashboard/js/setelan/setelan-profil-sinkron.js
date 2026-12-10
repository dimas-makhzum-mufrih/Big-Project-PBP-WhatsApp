/*
 * setelan-profil-sinkron.js
 * Mengisi kartu profil di tab Setelan dari GET /api/profile (sumber kebenaran),
 * bukan dari cache localStorage yang bisa basi / kosong di perangkat baru.
 *
 * Pasang di dashboard.html, tepat setelah setelan-api.js:
 *   <script type="text/plain" data-setelah-login="js/setelan/setelan-profil-sinkron.js"></script>
 *
 * Bergantung pada: NgumpulAuth, NgumpulAvatar, simpanProfil() dan KUNCI_MEDIA (storage.js).
 */
(() => {
    const user = NgumpulAuth.pengguna;
    const kartu = document.getElementById('btn-buka-edit-profil');
    if (!user || !kartu) return;

    const isiTeks = (selektor, teks) => {
        const el = kartu.querySelector(selektor);
        if (el) el.textContent = teks;
    };

    function terapkan(profile) {
        const nama = profile.displayName || user.nama || 'Pengguna Ngumpul';
        const username = profile.username ? '@' + profile.username : '';
        const bio = profile.bio || '';

        isiTeks('#setting-display-name, b', nama);
        isiTeks('#setting-display-username, .profil-username', username || 'Atur username');
        isiTeks('#setting-display-bio, .profil-bio', bio || 'Tambah bio');

        const menuNama = document.getElementById('akun-menu-nama');
        const menuUser = document.getElementById('akun-menu-username');
        if (menuNama) menuNama.textContent = nama;
        if (menuUser) menuUser.textContent = username;

        const avatar = NgumpulAvatar.url(profile.avatar);
        const img = document.getElementById('setting-img-avatar-output');
        const ikon = document.getElementById('setting-default-user-icon') ||
            kartu.querySelector('.settings-default-user-icon');
        if (img && avatar) {
            img.referrerPolicy = 'no-referrer';
            img.src = avatar;
            img.style.display = 'block';
            if (ikon) ikon.style.display = 'none';
        }

        const banner = NgumpulAvatar.url(profile.banner);
        const bannerEl = document.getElementById('setting-banner-preview');
        if (bannerEl && banner) {
            bannerEl.style.backgroundImage = 'url("' + banner + '")';
            bannerEl.style.backgroundSize = 'cover';
            bannerEl.style.backgroundPosition = 'center';
        }

        // Cache lokal (sama seperti edit-profile.js) supaya bagian lain ikut segar,
        // mis. avatar sendiri di daftar chat lewat bacaMedia().
        try {
            simpanProfil(user.id, { nama, username, bio });
            localStorage.setItem(KUNCI_MEDIA + user.id, JSON.stringify({ avatar, banner }));
        } catch (_) { /* penyimpanan penuh / diblokir: abaikan */ }
    }

    NgumpulAuth.api('profile')
        .then(({ profile }) => { if (profile) terapkan(profile); })
        .catch(() => { /* tetap pakai tampilan cache */ });
})();
