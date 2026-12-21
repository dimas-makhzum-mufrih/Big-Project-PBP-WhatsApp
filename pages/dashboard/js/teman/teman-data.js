const NgumpulTeman = (() => {
    let teman = new Map();

    // Nama yang tampil di daftar chat, judul, dan pesan: nama tampilan, tanpa "@".
    // Username (@nama) hanya tampil di panel info dan kartu teman, seperti WhatsApp dan Discord.
    // Nama panggilan: hanya tersimpan di perangkat ini (tidak dikirim ke server), seperti nickname lokal di Discord.
    const kunciAlias = () => 'ngumpul_alias_' + (typeof getUserAktif === 'function' ? getUserAktif()?.id : '');
    function bacaAlias() {
        try { return JSON.parse(localStorage.getItem(kunciAlias()) || '{}') || {}; } catch (_) { return {}; }
    }
    function alias(id) { return id ? String(bacaAlias()[id] || '').trim() : ''; }
    function aturAlias(id, nilai) {
        const data = bacaAlias();
        const bersih = String(nilai || '').trim().slice(0, 40);
        if (bersih) data[id] = bersih; else delete data[id];
        try { localStorage.setItem(kunciAlias(), JSON.stringify(data)); } catch (_) {}
        document.dispatchEvent(new CustomEvent('ngumpul:alias-berubah', { detail: { id } }));
    }
    // Profil ringan untuk akun yang belum ada di daftar teman maupun anggota grup.
    const profilRingan = new Map();
    const sedangMuat = new Set();
    function profilDari(id) { return profilRingan.get(id); }
    function muatProfilRingan(id) {
        if (!id || profilRingan.has(id) || sedangMuat.has(id)) return;
        sedangMuat.add(id);
        NgumpulAuth.api('users/' + encodeURIComponent(id) + '/profile').then(({ profile }) => {
            if (!profile) return;
            profilRingan.set(id, { username: profile.username || '', displayName: profile.displayName || '' });
            document.dispatchEvent(new CustomEvent('ngumpul:alias-berubah', { detail: { id } }));
        }).catch(() => {}).finally(() => sedangMuat.delete(id));
    }

    function nama(orang) {
        const panggilan = alias(orang.userId || orang.id);
        if (panggilan) return panggilan;
        for (const candidate of [orang.displayName, orang.name]) {
            const nilai = typeof candidate === 'string' ? candidate.trim().replace(/^@/, '') : '';
            if (nilai) return nilai;
        }
        return String(orang.username || '').replace(/^@/, '') || 'Pengguna Ngumpul';
    }

    function punyaNamaTerpisah(orang) {
        const tampil = nama(orang).replace(/^@/, '').toLocaleLowerCase();
        const namaUsername = String(orang.username || '').replace(/^@/, '').toLocaleLowerCase();
        return !!namaUsername && tampil !== namaUsername;
    }

    function username(orang) {
        return orang.username ? '@' + orang.username : '';
    }

    function foto(orang) {
        return NgumpulAvatar.url(orang.avatar);
    }

    function jumlahBelumDibaca(orang) {
        const count = Number(orang?.unreadCount);
        return Number.isFinite(count) ? Math.max(0, count) : 0;
    }

    async function muat() {
        const { friends } = await NgumpulAuth.api('friends');
        const data = new Map(friends.map(orang => [orang.userId, orang]));
        const daftarBerubah = data.size !== teman.size ||
            friends.some(orang => JSON.stringify(orang) !== JSON.stringify(teman.get(orang.userId)));
        teman = data;
        if (daftarBerubah) document.dispatchEvent(new Event('ngumpul:teman-berubah'));
    }

    return {
        muat, nama, alias, aturAlias, profilDari, muatProfilRingan, punyaNamaTerpisah, username, foto, jumlahBelumDibaca,
        get: id => teman.get(id),
        list: () => Array.from(teman.values())
    };
})();
