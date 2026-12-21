/* Surat penutup: ketik ">End_Letter" di chat pribadi (tidak dikirim ke lawan bicara).
 * Isi daftar KREDIT di bawah. Urutan: leader paling atas. */
(function () {
    'use strict';
    var KREDIT = [
        { judul: 'Team Leader', nama: ['Dimas'] },
        { judul: 'Backend', nama: ['Fadhil', 'Bakhtiar'] },
        { judul: 'Frontend', nama: ['Dani'] },
        { judul: 'Diagram & Laporan', nama: ['Kevin'] },
        { judul: 'Terima kasih', nama: ['Untuk semua yang sudah ikut membangun Ngumpul'] }
    ];
    var PERINTAH = />\s*end_letter/i;
    var aktif = null;

    function pasangGaya() {
        if (document.getElementById('sa-gaya')) return;
        var s = document.createElement('style'); s.id = 'sa-gaya';
        s.textContent =
            '.sa{position:fixed;inset:0;z-index:99999;overflow:hidden;font-family:"Trebuchet MS","Segoe UI",system-ui,sans-serif;background:linear-gradient(180deg,#e8f3ff,#f6e9ff 55%,#ffe9f2);animation:sa-masuk .5s ease}' +
            '@keyframes sa-masuk{from{opacity:0}}' +
            '.sa-tutup{position:absolute;top:14px;right:14px;z-index:5;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.7);color:#35508a;font-size:20px;cursor:pointer}' +
            '.sa-surat{position:absolute;left:50%;top:50%;width:min(78vw,320px);transform:translate(-50%,-52%);border:0;background:none;cursor:pointer;animation:sa-ambang 3.4s ease-in-out infinite;filter:drop-shadow(0 18px 24px rgba(120,130,200,.35))}' +
            '@keyframes sa-ambang{50%{transform:translate(-50%,-58%)}}' +
            '.sa-surat svg{width:100%;display:block}.sa-petunjuk{position:absolute;left:0;right:0;top:calc(50% + 120px);text-align:center;color:#35508a;letter-spacing:.12em;font-size:14px;opacity:.8}' +
            '.sa-riak{position:absolute;border-radius:50%;transform:translate(-50%,-50%) scale(0);animation:sa-riak 1s cubic-bezier(.2,.7,.3,1) forwards;pointer-events:none}' +
            '@keyframes sa-riak{to{transform:translate(-50%,-50%) scale(1)}}' +
            '.sa-malam{position:absolute;inset:0;background:linear-gradient(180deg,#07122e,#14295e 50%,#4a4a9a 85%,#b67fc4);opacity:0;transition:opacity 1.2s;overflow:hidden}.sa-malam.tampil{opacity:1}' +
            '.sa-bintang{position:absolute;border-radius:50%;background:#fff;animation:sa-kerlip 3s infinite ease-in-out}@keyframes sa-kerlip{50%{opacity:.15}}' +
            '.sa-salju{position:absolute;top:-10px;border-radius:50%;background:#fff;opacity:.8;animation:sa-turun linear infinite}@keyframes sa-turun{to{transform:translateY(110vh)}}' +
            '.sa-gulung{position:absolute;left:0;right:0;top:100%;text-align:center;color:#fff;text-shadow:0 0 18px rgba(170,200,255,.8);padding:0 24px;animation:sa-naik 38s linear forwards}' +
            '@keyframes sa-naik{to{transform:translateY(calc(-100% - 100vh))}}' +
            '.sa-gulung h1{font-size:clamp(34px,9vw,64px);font-weight:300;letter-spacing:.06em;margin-bottom:54px}.sa-gulung h1 b{font-weight:600}' +
            '.sa-gulung h3{font-size:14px;letter-spacing:.3em;text-transform:uppercase;color:#a9c4ff;margin:44px 0 12px;font-weight:400}' +
            '.sa-gulung p{font-size:clamp(20px,5vw,30px);margin:6px 0}.sa-gulung .sa-lead p{font-size:clamp(28px,7vw,44px);font-weight:600}' +
            '.sa-gulung .sa-penutup{margin-top:90px;font-size:15px;opacity:.8;letter-spacing:.1em}' +
            '@media (prefers-reduced-motion:reduce){.sa-surat,.sa-bintang,.sa-salju{animation:none}}';
        document.head.appendChild(s);
    }

    function riak(wadah, x, y, warna, jeda) {
        var d = document.createElement('div'); d.className = 'sa-riak';
        var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 2.1;
        d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + R + 'px;height:' + R + 'px;background:' + warna + ';animation-delay:' + jeda + 's';
        wadah.appendChild(d); return d;
    }

    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function tutup() { if (aktif) { aktif.remove(); aktif = null; } }

    function buka() {
        if (aktif) return;
        pasangGaya();
        var el = aktif = document.createElement('div'); el.className = 'sa';
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Surat');
        el.innerHTML =
            '<button class="sa-tutup" type="button" aria-label="Tutup">✕</button>' +
            '<button class="sa-surat" type="button" aria-label="Buka surat"><svg viewBox="0 0 340 240">' +
            '<rect x="6" y="64" width="328" height="170" rx="14" fill="#fff6fb" stroke="#f3b8d2" stroke-width="3"/>' +
            '<path d="M8 70 L170 175 L332 70M8 232 L130 140M332 232 L210 140" fill="none" stroke="#f3b8d2" stroke-width="3"/>' +
            '<path d="M6 70Q6 56 20 56H320Q334 56 334 70L170 170Z" fill="#ffe3f0" stroke="#f3b8d2" stroke-width="3" stroke-linejoin="round"/>' +
            '<circle cx="170" cy="150" r="26" fill="#9fc9ff" stroke="#fff" stroke-width="4"/>' +
            '<path d="M170 134v32M156 142l28 16M184 142l-28 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button>' +
            '<div class="sa-petunjuk">ada surat untukmu — ketuk untuk membuka</div>';
        document.body.appendChild(el);
        el.querySelector('.sa-tutup').onclick = tutup;
        var sampul = el.querySelector('.sa-surat'), sudah = false;
        sampul.onclick = function () {
            if (sudah) return; sudah = true;
            el.querySelector('.sa-petunjuk').remove();
            var r = sampul.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
            ['#fff', '#bfe3ff', '#ffd3e6', '#d9ccff', '#c9f3e4', '#fff'].forEach(function (w, i) { riak(el, x, y, w, .1 + i * .25); });
            setTimeout(function () { sampul.remove(); mulaiKredit(el); }, 2300);
        };
    }

    function mulaiKredit(el) {
        var malam = document.createElement('div'); malam.className = 'sa-malam';
        var h = '';
        for (var i = 0; i < 70; i++) h += '<i class="sa-bintang" style="left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 90) + '%;width:' + (1 + Math.random() * 3) + 'px;height:' + (1 + Math.random() * 3) + 'px;animation-delay:' + (Math.random() * 3) + 's"></i>';
        for (var j = 0; j < 45; j++) h += '<i class="sa-salju" style="left:' + (Math.random() * 100) + '%;width:' + (2 + Math.random() * 4) + 'px;height:' + (2 + Math.random() * 4) + 'px;animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:-' + (Math.random() * 12) + 's"></i>';
        var g = '<div class="sa-gulung"><h1>Winter <b>Letter</b></h1>';
        KREDIT.forEach(function (b, idx) {
            g += '<div class="' + (idx === 0 ? 'sa-lead' : '') + '"><h3>' + esc(b.judul) + '</h3>' + b.nama.map(function (n) { return '<p>' + esc(n) + '</p>'; }).join('') + '</div>';
        });
        g += '<div class="sa-penutup">Ngumpul — sampai jumpa ❄</div></div>';
        malam.innerHTML = h + g;
        el.insertBefore(malam, el.firstChild);
        el.querySelectorAll('.sa-riak').forEach(function (n) { n.style.background = '#fff'; });
        requestAnimationFrame(function () { malam.classList.add('tampil'); setTimeout(function () { el.querySelectorAll('.sa-riak').forEach(function (n) { n.remove(); }); }, 1300); });
        el.style.background = '#fff';
        var tutupBtn = el.querySelector('.sa-tutup'); tutupBtn.style.background = 'rgba(255,255,255,.25)'; tutupBtn.style.color = '#fff';
        malam.querySelector('.sa-gulung').addEventListener('animationend', tutup);
    }

    document.addEventListener('keydown', function (e) { if (aktif && e.key === 'Escape') tutup(); });

    window.NgumpulSurat = {
        cocok: function (teks) { return PERINTAH.test(String(teks || '').trim()) && /^>\s*end_letter$/i.test(String(teks).trim()); },
        buka: buka
    };
}());
