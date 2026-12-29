/* Surat penutup: ketik ">End_Letter" di chat pribadi. Muncul sebagai amplop di chat (hanya di layarmu,
 * tidak terkirim ke lawan bicara); ketuk amplopnya untuk membuka dan melihat kredit.
 * Isi daftar kredit di bawah (LEADER, TIM, KONTRIBUTOR, TERIMA_KASIH). Leader paling atas. */
(function () {
    'use strict';
    var LEADER = { judul: 'Team Leader Project & Web', nama: ['Dimas Makhzum Mufrih',] };
    var TIM = [
        { judul: "Leader Destop", nama: ["Kevin Bayu Maulidi"] },
        { judul: "Leader Mobile", nama: ["Mohammad Dani Anwar"] },
        { judul: "Team Backend", nama: ["Muhammad Ferdli Adiatma Pamungkas", "Ahmad Farrel Hamdan", "Ahmad Isnainil Fadhili", "Febry Wulandari"] },
        { judul: "Team Promotor", nama: ["Adinda Yunita Syahrani", "Aisyah Grisseeta Az Zahra"] },
        { judul: "Team Startup", nama: ["Winnie Nadya Pranesti", "Rohma Nur Hidayah", "Aisyatul Bariroh"] }
    ];
    var KONTRIBUTOR = [
     {
      "nama": "Ahmad Farrel Hamdan",
      "kerja": [
       "Kirim pesan antar pengguna",
       "Revisi daftar kontak mengikuti index dashboard",
       "Perbaikan fitur pengirim pesan",
       "Pembuatan ERD",
       "Grup chat",
       "Teruskan pesan",
       "Edit pesan",
       "Simpan draft pesan chat pribadi",
       "Tim backend"
      ]
     },
     {
      "nama": "Ahmad Isnainil Fadhili",
      "kerja": [
       "Fitur login & logout",
       "Membuat Layout Awal dashboard",
       "Indikator terkirim / diterima / dibaca",
       "Perbaikan fitur pengirim pesan",
       "Pembuatan ERD",
       "Integrasi server (autentikasi, pesan, grup, voice & video call)"
      ]
     },
     {
      "nama": "Arif Fathur Rahman",
      "kerja": [
       "Fitur login & logout",
       "Membuat Layout Awal dashboard",
       "Fitur edit profil",
       "Banner dan layout akun (profil & keamanan)",
       "Tata letak profil ala WhatsApp, crop media profil & banner"
      ]
     },
     {
      "nama": "Muhammad Vigar Septianta Pratama",
      "kerja": [
       "Registrasi akun",
       "Splash Screen",
       "Responsive Design & Tampilan UI",
       "Fitur login & logout",
       "Membuat Layout Awal dashboard"
      ]
     },
     {
      "nama": "Febry Wulandari",
      "kerja": [
       "Fitur edit profil",
       "Pembuatan ERD",
       "Grup chat",
       "Tim backend"
      ]
     },
     {
      "nama": "Ainul Rofik",
      "kerja": [
       "UI lupa sandi + verifikasi OTP",
       "Daftar Kontak",
       "Teruskan pesan"
      ]
     },
     {
      "nama": "Haydar Yahya Jamal",
      "kerja": [
       "Registrasi akun",
       "Splash Screen",
       "Responsive Design & Tampilan UI",
       "Edit pesan"
      ]
     },
     {
      "nama": "Muhammad Nur Zakaria",
      "kerja": [
       "Fitur login & logout",
       "Membuat Layout Awal dashboard",
       "Arsip pesan dan pesan berbintang"
      ]
     },
     {
      "nama": "Muhammad Ferdli Adiatma Pamungkas",
      "kerja": [
       "Pembuatan ERD",
       "Hapus pesan",
       "Tim backend"
      ]
     },
     {
      "nama": "Achmad Bachtiar Primadani",
      "kerja": [
       "Kirim pesan antar pengguna",
       "Simpan draft pesan chat pribadi"
      ]
     },
     {
      "nama": "Adinda Yunita Syahrani",
      "kerja": [
       "Indikator terkirim / diterima / dibaca",
       "Tim backend"
      ]
     },
     {
      "nama": "Ardika Ikbar Widyatmaka",
      "kerja": [
       "Kirim gambar",
       "Blokir pengguna"
      ]
     },
     {
      "nama": "M Fatchur Rozi A",
      "kerja": [
       "Kirim pesan antar pengguna",
       "Balas pesan"
      ]
     },
     {
      "nama": "Reyvandi Rahmad Saputra",
      "kerja": [
       "Fitur login & logout",
       "Membuat Layout Awal dashboard"
      ]
     },
     {
      "nama": "Taqiyuddin An Nabhani",
      "kerja": [
       "Teruskan pesan"
      ]
     },
     {
      "nama": "Andika Eka Putra Yulianto",
      "kerja": [
       "Verifikasi akun (kode OTP)"
      ]
     },
     {
      "nama": "Anisa Salsa Faradila",
      "kerja": [
       "Notifikasi pesan"
      ]
     },
     {
      "nama": "Ardhia Rahma Narulita",
      "kerja": [
       "Pin pesan"
      ]
     },
     {
      "nama": "Azzahra Nabila Diarsa",
      "kerja": [
       "Mode Gelap Terang"
      ]
     },
     {
      "nama": "Citra Anggun Pratiwi",
      "kerja": [
       "Notifikasi pesan"
      ]
     },
     {
      "nama": "Daffa Alfian Falih Abni",
      "kerja": [
       "Kirim pesan antar pengguna"
      ]
     },
     {
      "nama": "Kokoh Hari Dwi Saputra",
      "kerja": [
       "Kirim pesan antar pengguna"
      ]
     },
     {
      "nama": "M Andhika Aulia Haq",
      "kerja": [
       "Kirim pesan antar pengguna"
      ]
     },
     {
      "nama": "M Rizqy Aqilah Razan",
      "kerja": [
       "Balas pesan"
      ]
     },
     {
      "nama": "M. Ilham Romadhoni",
      "kerja": [
       "Emoji picker & reaksi pesan"
      ]
     },
     {
      "nama": "Muhammad Ainur Rozy",
      "kerja": [
       "Pencarian pesan dalam chat"
      ]
     },
     {
      "nama": "Muhammad Akifusshafly",
      "kerja": [
       "Grup chat"
      ]
     },
     {
      "nama": "Muhammad Alyan",
      "kerja": [
       "Kirim gambar"
      ]
     },
     {
      "nama": "Muhammad Fahmi Hasan",
      "kerja": [
       "Emoji picker & reaksi pesan"
      ]
     },
     {
      "nama": "Muhammad Faidzur Rizqi",
      "kerja": [
       "Kirim gambar"
      ]
     },
     {
      "nama": "Muhammad Tegar Ramdhani",
      "kerja": [
       "Kirim gambar"
      ]
     },
     {
      "nama": "Muhammad Zaki Azhari",
      "kerja": [
       "Verifikasi akun (kode OTP)"
      ]
     },
     {
      "nama": "Mutiara Mawar Tsalasah",
      "kerja": [
       "Notifikasi pesan"
      ]
     },
     {
      "nama": "Nabila Dwi Putri Zaskia",
      "kerja": [
       "Mode Gelap Terang"
      ]
     },
     {
      "nama": "Nadia Nur Lailatus Salwa",
      "kerja": [
       "Daftar Kontak"
      ]
     },
     {
      "nama": "Nazwa Endhita Hariyanto",
      "kerja": [
       "Daftar Kontak"
      ]
     },
     {
      "nama": "Riyan Hidayat",
      "kerja": [
       "Edit pesan"
      ]
     },
     {
      "nama": "Satrio Ulil Albab",
      "kerja": [
       "Blokir pengguna"
      ]
     },
     {
      "nama": "Zaky Junaidil Pratama",
      "kerja": [
       "Pencarian pesan dalam chat"
      ]
     }
    ];
    var TERIMA_KASIH = [
        { nama: 'Farid Sukmana, S.Kom.', peran: 'Dosen' },
        { nama: 'Bachtiar', peran: 'Asisten Dosen' }
    ];
    var PERINTAH = /^>\s*end_letter$/i;
    var aktif = null;
    var box = null, pengamat = null, sedangPasang = false;

    /* ---------- gaya ---------- */
    function pasangGaya() {
        if (document.getElementById('sa-gaya')) return;
        var s = document.createElement('style'); s.id = 'sa-gaya';
        s.textContent = [
            '.sa{position:fixed;inset:0;z-index:99999;overflow:hidden;font-family:"Trebuchet MS","Segoe UI",system-ui,sans-serif}',
            '.sa-latar{position:absolute;inset:0;background:rgba(28,26,64,.5);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .8s}',
            '.sa.siap .sa-latar{opacity:1}',
            '.sa-ramp{position:absolute;inset:-2% -1%;overflow:hidden;border-radius:14px;z-index:5;pointer-events:none}',
            '.sa-ramp .sa-riak{z-index:auto}',
            '.sa-putih{position:absolute;border-radius:50%;transform:translate(-50%,-50%) scale(0);background:#fff;z-index:6;pointer-events:none;animation:sa-riak 1.1s cubic-bezier(.22,.8,.2,1) forwards}',
            '.sa-tirai{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden}',
            '.sa-lajur{position:absolute;top:0;height:112%;background:#fff;border-radius:0 0 40px 40px;animation:sa-runtuh 1.5s cubic-bezier(.55,0,.9,.45) forwards}',
            '@keyframes sa-runtuh{to{transform:translateY(115%)}}',
            '.sa-kepal{position:absolute;top:-10px;border-radius:50%;background:#fff;box-shadow:0 0 8px #fff;animation:sa-kepal 1.9s ease-in forwards}@keyframes sa-kepal{to{transform:translate(var(--dx),115vh)}}',
            '.sa-tutup{position:absolute;top:14px;right:14px;z-index:7;width:40px;height:40px;min-width:40px;padding:0;border-radius:50%;border:0;background:rgba(255,255,255,.7);color:#35508a;cursor:pointer;display:grid;place-items:center;line-height:0}.sa-tutup svg{width:18px;height:18px;display:block}',
            '.sa-cepat{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#cfdcff;font-size:13px;letter-spacing:.08em;opacity:.7;pointer-events:none;z-index:4;transition:opacity .4s}',
            /* amplop */
            '.sa-surat{position:absolute;z-index:3;border:0;background:none;cursor:pointer;padding:0;transition:left 1s cubic-bezier(.2,.9,.2,1.05),top 1s cubic-bezier(.2,.9,.2,1.05),width 1s cubic-bezier(.2,.9,.2,1.05),transform .9s cubic-bezier(.2,.9,.2,1)}',
            '.sa-surat svg{width:100%;display:block;overflow:visible;filter:drop-shadow(0 18px 24px rgba(120,130,200,.35))}',
            '.sa-melayang{animation:sa-ambang 3.4s ease-in-out infinite}@keyframes sa-ambang{50%{transform:translateY(-14px) rotate(1deg)}}',
            '.sa-surat.sa-buka{animation:none;transform:scale(1.06)}',
            '.sa-cahaya{position:absolute;left:50%;top:50%;width:150%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,220,240,.5) 40%,transparent 68%);opacity:0;z-index:-1;transition:opacity 1s}',
            '.sa-surat.sa-nunggu .sa-cahaya{opacity:.8;animation:sa-denyut 3s ease-in-out infinite}@keyframes sa-denyut{50%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}}',
            '#sa-flapF,#sa-flapB{transform-origin:0 64px}#sa-flapB{transform:scaleY(0)}#sa-segel{transform-origin:170px 150px}',
            '.sa-buka #sa-segel{animation:sa-segel .35s ease-in forwards}.sa-buka #sa-flapF{animation:sa-l1 .25s ease-in .35s forwards}.sa-buka #sa-flapB{animation:sa-l2 .3s ease-out .58s forwards}.sa-buka #sa-kertas{animation:sa-naik .85s cubic-bezier(.2,.9,.2,1.08) .85s forwards}',
            '@keyframes sa-segel{40%{transform:scale(1.35)}to{transform:scale(0);opacity:0}}@keyframes sa-l1{to{transform:scaleY(0)}}@keyframes sa-l2{to{transform:scaleY(1)}}@keyframes sa-naik{to{transform:translateY(-100px)}}',
            '.sa-petunjuk{position:absolute;left:0;right:0;text-align:center;color:#35508a;letter-spacing:.14em;font-size:14px;opacity:0;z-index:3;transition:opacity .8s;pointer-events:none}.sa-petunjuk.on{opacity:.85;animation:sa-napas 2.2s ease-in-out infinite}@keyframes sa-napas{50%{opacity:.3}}',
            '.sa-riak{position:absolute;border-radius:50%;transform:translate(-50%,-50%) scale(0);animation:sa-riak 1.15s cubic-bezier(.22,.8,.2,1) forwards;pointer-events:none;z-index:2}',
            '.sa-riak.sa-cincin{background:transparent;animation-name:sa-cincin;animation-duration:1.5s}',
            '@keyframes sa-riak{to{transform:translate(-50%,-50%) scale(1)}}@keyframes sa-cincin{0%{opacity:.9}to{transform:translate(-50%,-50%) scale(1);opacity:0}}',
            '.sa-perc{position:absolute;border-radius:50%;pointer-events:none;z-index:6;animation:sa-perc 1.1s cubic-bezier(.1,.7,.3,1) forwards}@keyframes sa-perc{to{transform:translate(var(--dx),var(--dy)) scale(.1);opacity:0}}',
            /* malam + kredit */
            '.sa-malam{position:absolute;inset:0;background:linear-gradient(180deg,#07122e,#14295e 50%,#4a4a9a 85%,#b67fc4);opacity:0;transition:opacity 1.4s;overflow:hidden}.sa-malam.tampil{opacity:1}',
            '.sa-aurora{position:absolute;left:-20%;right:-20%;top:2%;height:42%;filter:blur(40px);opacity:.5;mix-blend-mode:screen;background:linear-gradient(90deg,transparent,#5cf2c0,#6fb7ff,transparent);animation:sa-gel 9s ease-in-out infinite alternate}@keyframes sa-gel{from{transform:translateX(-6%) skewY(-4deg)}to{transform:translateX(6%) skewY(4deg) scaleY(1.2)}}',
            '.sa-bintang{position:absolute;border-radius:50%;background:#fff;animation:sa-kerlip 3s infinite ease-in-out}@keyframes sa-kerlip{50%{opacity:.15}}',
            '.sa-salju{position:absolute;top:-10px;border-radius:50%;background:#fff;opacity:.8;animation:sa-turun linear infinite}@keyframes sa-turun{to{transform:translateY(110vh)}}',
            '.sa-bukit{position:absolute;left:0;right:0;bottom:0;height:12vh;background:linear-gradient(180deg,#fff,#eaf2ff);border-radius:50% 50% 0 0/100% 100% 0 0;transform:scaleX(1.3) translateY(100%);transition:transform 1.4s cubic-bezier(.2,.9,.2,1) .6s;z-index:3}.sa-malam.tampil .sa-bukit{transform:scaleX(1.3)}',
            '.sa-tali{position:absolute;left:0;top:0;width:100%;height:110px;overflow:visible;z-index:3;transform:translateY(-130%);transition:transform 1.5s cubic-bezier(.2,1.25,.3,1) .8s;pointer-events:none}.sa-malam.tampil .sa-tali{transform:none}',
            '.sa-bohlam{animation:sa-nyala 2.6s ease-in-out infinite}@keyframes sa-nyala{50%{opacity:.35}}',
            /* pembuka kredit */
            '.sa-intro{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;color:#fff;z-index:2;padding:0 20px;transition:opacity 1.2s,transform 1.4s cubic-bezier(.5,0,.8,.4)}',
            '.sa-intro.pergi{opacity:0;transform:translateY(-190%) scale(.8)}',
            '.sa-intro .sa-kecil{display:block;font-size:clamp(12px,2.6vw,16px);letter-spacing:.9em;text-transform:uppercase;color:#a9c4ff;opacity:0;transition:letter-spacing 2.6s cubic-bezier(.2,.8,.2,1),opacity 1.4s}.sa-intro.on .sa-kecil{letter-spacing:.4em;opacity:1}',
            '.sa-intro h1{font-size:clamp(44px,12vw,92px);font-weight:300;letter-spacing:.06em;margin:16px 0;text-shadow:0 0 28px rgba(170,200,255,.9),0 0 70px rgba(150,170,255,.6)}',
            '.sa-intro h1 .h{display:inline-block;opacity:0;transform:translateY(40px) scale(.6);filter:blur(10px)}.sa-intro.on h1 .h{animation:sa-h .9s cubic-bezier(.2,1.2,.3,1) forwards;animation-delay:calc(var(--i)*70ms + .5s)}',
            '.sa-intro h1 b{font-weight:600}@keyframes sa-h{to{opacity:1;transform:none;filter:blur(0)}}',
            '.sa-intro .sa-tgl{display:block;font-size:clamp(14px,3.4vw,19px);letter-spacing:.2em;color:#dfe8ff;opacity:0;transition:opacity 1.4s 1.9s}.sa-intro.on .sa-tgl{opacity:.9}',
            '.sa-intro .sa-garis{display:block;width:min(46vw,260px);height:2px;margin:18px auto;background:linear-gradient(90deg,transparent,#9fc9ff,#ffb3d1,transparent);transform:scaleX(0);transition:transform 1.6s cubic-bezier(.2,.9,.2,1) 1.5s}.sa-intro.on .sa-garis{transform:scaleX(1)}',
            '.sa-kaca{position:absolute;inset:0;overflow:hidden;z-index:4;-webkit-mask-image:linear-gradient(transparent 0,#000 9%,#000 86%,transparent 100%);mask-image:linear-gradient(transparent 0,#000 9%,#000 86%,transparent 100%)}',
            '.sa-gulung{position:absolute;left:0;right:0;top:100%;text-align:center;color:#fff;text-shadow:0 0 18px rgba(170,200,255,.8);padding:0 24px;animation:sa-naik-k linear forwards;animation-play-state:paused;transition:opacity .9s}.sa-gulung.habis{opacity:0}',
            '@keyframes sa-naik-k{to{transform:translateY(calc(-100% - 52vh))}}',
            '.sa-gulung h3{font-size:14px;letter-spacing:.3em;text-transform:uppercase;color:#a9c4ff;margin:34px 0 10px;font-weight:400}',
            '.sa-gulung p{font-size:clamp(20px,5vw,30px);margin:6px 0}.sa-gulung .sa-lead p{font-size:clamp(28px,7vw,44px);font-weight:600}',
            '.sa-orang{margin:0 0 16px}.sa-nm{font-weight:600}.sa-gulung .sa-kj{font-size:clamp(14px,3.4vw,18px);color:#cfdcff;margin:2px 0;text-shadow:none;opacity:.9}.sa-terima{margin-top:60px}',
            '.sa-gulung .sa-penutup{margin-top:90px;font-size:15px;opacity:.8;letter-spacing:.1em}',
            '.sa-malam.pesta .sa-aurora{opacity:.9;transition:opacity 2s}',
            '.sa-final{position:absolute;left:0;right:0;top:46%;transform:translateY(-50%);text-align:center;color:#fff;z-index:5;padding:0 20px;pointer-events:none}',
            '.sa-final .sa-kecil{display:block;font-size:clamp(12px,2.6vw,16px);letter-spacing:.9em;text-transform:uppercase;color:#a9c4ff;opacity:0;transition:letter-spacing 2.4s cubic-bezier(.2,.8,.2,1),opacity 1.2s}.sa-final.on .sa-kecil{letter-spacing:.45em;opacity:1}',
            '.sa-final h1{font-size:clamp(46px,13vw,104px);font-weight:300;letter-spacing:.04em;margin:14px 0;text-shadow:0 0 30px rgba(190,215,255,.95),0 0 80px rgba(170,150,255,.8)}',
            '.sa-final h1 .h{display:inline-block;opacity:0;transform:translateY(60px) scale(.4) rotate(8deg);filter:blur(12px)}.sa-final.on h1 .h{animation:sa-h 1s cubic-bezier(.2,1.4,.3,1) forwards;animation-delay:calc(var(--i)*75ms + .3s)}',
            '.sa-final h1 b{font-weight:600}.sa-final.on h1{animation:sa-kilau-h 3.2s ease-in-out 1.6s infinite}@keyframes sa-kilau-h{50%{text-shadow:0 0 44px #fff,0 0 110px rgba(190,170,255,1)}}',
            '.sa-final .sa-tgl{display:block;font-size:clamp(14px,3.4vw,20px);letter-spacing:.2em;color:#e6eeff;opacity:0;transition:opacity 1.6s 1.8s}.sa-final.on .sa-tgl{opacity:.95}',
            '.sa-selesai{position:absolute;left:50%;bottom:16vh;transform:translate(-50%,20px);z-index:6;font:inherit;font-size:16px;letter-spacing:.1em;padding:13px 32px;border:1px solid rgba(255,255,255,.7);border-radius:999px;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 0 28px rgba(160,200,255,.6);opacity:0;transition:opacity 1.2s 3.4s,transform 1.2s 3.4s}.sa-selesai.on{opacity:1;transform:translate(-50%,0)}.sa-selesai:hover{background:rgba(255,255,255,.3)}',
            '.sa-api{position:absolute;border-radius:50%;pointer-events:none;z-index:5;animation:sa-api 1.8s cubic-bezier(.1,.7,.3,1) forwards}@keyframes sa-api{65%{opacity:1}to{transform:translate(var(--dx),calc(var(--dy) + 70px)) scale(.15);opacity:0}}',
            '.sa-kilat{position:absolute;border-radius:50%;pointer-events:none;z-index:5;transform:translate(-50%,-50%) scale(0);animation:sa-kilat .7s ease-out forwards}@keyframes sa-kilat{40%{opacity:.9}to{transform:translate(-50%,-50%) scale(1);opacity:0}}',
            /* gelembung pesan di chat */
            '.sa-baris{animation:sa-pop .55s cubic-bezier(.2,1.4,.35,1)}@keyframes sa-pop{from{opacity:0;transform:translateY(18px) scale(.8)}}',
            '.sa-gelembung{display:flex;align-items:center;gap:12px;border:0;cursor:pointer;font:inherit;text-align:left;padding:10px 16px 8px 10px;border-radius:16px 16px 4px 16px;background:linear-gradient(135deg,#ffe3f0,#e6dcff);color:#35508a;box-shadow:0 3px 14px rgba(150,130,200,.35);max-width:min(78%,320px)}',
            '.sa-gelembung:hover{filter:brightness(1.04)}.sa-gelembung svg{width:54px;flex:none;filter:drop-shadow(0 4px 6px rgba(120,130,200,.4));animation:sa-goyang 3s ease-in-out infinite}@keyframes sa-goyang{50%{transform:rotate(-6deg) translateY(-3px)}}',
            '.sa-gelembung b{display:block;font-size:15px}.sa-gelembung small{display:block;font-size:12px;opacity:.75;margin-top:2px}.sa-gelembung time{display:block;text-align:right;font-size:11px;opacity:.6;margin-top:4px}',
            '@media (prefers-reduced-motion:reduce){.sa-melayang,.sa-gelembung svg,.sa-bintang,.sa-salju,.sa-aurora,.sa-bohlam{animation:none}}'
        ].join('');
        document.head.appendChild(s);
    }

    var SVG_AMPLOP = '<svg viewBox="0 -50 340 300"><rect x="6" y="64" width="328" height="170" rx="14" fill="#f3e8ff" stroke="#f3b8d2" stroke-width="3"/>' +
        '<g id="sa-flapB"><path d="M6 78Q6 62 14 60L170 -36L326 60Q334 62 334 78Z" fill="#ffd9ea"/><path d="M6 78Q6 62 14 60L170 -36L326 60Q334 62 334 78" fill="none" stroke="#f3b8d2" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g>' +
        '<clipPath id="sa-potong"><rect x="6" y="-120" width="328" height="352"/></clipPath><g clip-path="url(#sa-potong)"><g id="sa-kertas"><rect x="32" y="84" width="276" height="200" rx="6" fill="#fffdf7" stroke="#f1e6d6" stroke-width="2"/><g stroke="#e9dcc6" stroke-width="3" stroke-linecap="round"><path d="M60 112h220M60 134h200M60 156h215"/></g><g stroke="#9fc9ff" stroke-width="3" stroke-linecap="round"><path d="M170 176v22M160 182l20 10M180 182l-20 10"/></g></g></g>' +
        '<path d="M6 78L170 170L334 78V220Q334 234 320 234H20Q6 234 6 220Z" fill="#fff6fb" stroke="#f3b8d2" stroke-width="3" stroke-linejoin="round"/><path d="M10 229L128.5 146.7M330 229L211.5 146.7" stroke="#f3b8d2" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path id="sa-flapF" d="M6 78Q6 56 20 56H320Q334 56 334 78L170 170Z" fill="#ffe3f0" stroke="#f3b8d2" stroke-width="3" stroke-linejoin="round"/>' +
        '<g id="sa-segel"><circle cx="170" cy="150" r="26" fill="#9fc9ff" stroke="#fff" stroke-width="4"/><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M170 134v32M156 142l28 16M184 142l-28 16"/></g></g></svg>';
    var SVG_MINI = '<svg viewBox="0 0 340 240"><rect x="6" y="64" width="328" height="170" rx="14" fill="#fff6fb" stroke="#f3b8d2" stroke-width="6"/><path d="M14 76L170 175L326 76" fill="none" stroke="#f3b8d2" stroke-width="6"/><path d="M10 229L127 147.7M330 229L213 147.7" stroke="#f3b8d2" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="170" cy="150" r="30" fill="#9fc9ff" stroke="#fff" stroke-width="6"/></svg>';

    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function tutup() { if (aktif) { aktif.remove(); aktif = null; } }

    function riak(wadah, x, y, warna, jeda, cincin) {
        var d = document.createElement('div'); d.className = 'sa-riak' + (cincin ? ' sa-cincin' : '');
        var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 2.1;
        d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + R + 'px;height:' + R + 'px;animation-delay:' + jeda + 's;' + (cincin ? 'border:3px solid rgba(255,255,255,.95);box-shadow:0 0 24px #fff' : 'background:' + warna + ';box-shadow:0 0 40px ' + warna);
        wadah.appendChild(d); return d;
    }
    function ledak(wadah, x, y, n) {
        var w = ['#fff', '#bfe3ff', '#ffd3e6', '#d9ccff', '#fff3a8', '#c9f3e4'];
        for (var i = 0; i < n; i++) {
            var a = Math.random() * 6.283, r = 70 + Math.random() * 200, u = 4 + Math.random() * 8, d = document.createElement('i');
            d.className = 'sa-perc';
            d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + u + 'px;height:' + u + 'px;background:' + w[i % w.length] + ';box-shadow:0 0 10px ' + w[i % w.length] + ';--dx:' + Math.cos(a) * r + 'px;--dy:' + Math.sin(a) * r + 'px;animation-delay:' + Math.random() * .12 + 's';
            wadah.appendChild(d); (function (n2) { setTimeout(function () { n2.remove(); }, 1500); })(d);
        }
    }
    function tali(W) {
        var panjang = W < 700 ? 150 : 250, n = Math.max(3, Math.round(W / panjang)), seg = W / n, y0 = 8, dlm = 34, d = 'M0 ' + y0, h = '', k = 0, w = ['#ff8fb8', '#7fd0ff', '#ffe97a', '#b79bff', '#7ff0c0'];
        for (var i = 0; i < n; i++) {
            var x0 = i * seg, x1 = x0 + seg, cx = x0 + seg / 2, cy = y0 + dlm * 2;
            d += ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y0;
            for (var j = 1; j <= 4; j++) {
                var t = j / 5, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y0, c = w[k % 5];
                h += '<g class="sa-bohlam" style="animation-delay:' + ((k * .53) % 2.6).toFixed(2) + 's"><line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 9) + '" stroke="#7f95c8" stroke-width="2"/><ellipse cx="' + x + '" cy="' + (y + 24) + '" rx="16" ry="19" fill="' + c + '" opacity=".22"/><ellipse cx="' + x + '" cy="' + (y + 24) + '" rx="7.5" ry="11" fill="' + c + '"/></g>'; k++;
            }
        }
        return '<svg class="sa-tali" viewBox="0 0 ' + W + ' 110"><path d="' + d + '" fill="none" stroke="#7f95c8" stroke-width="3"/>' + h + '</svg>';
    }

    /* ---------- membuka surat (zoom ke tengah -> riak -> menunggu ketukan) ---------- */
    function buka(asal) {
        if (aktif) return;
        pasangGaya();
        var ow = innerWidth, oh = innerHeight;
        var ax = asal ? asal.left + asal.width / 2 : ow / 2, ay = asal ? asal.top + asal.height / 2 : oh / 2;
        var aw = asal ? Math.max(asal.width, 40) : 60;
        var tw = Math.min(ow * .78, 320), tx = ow / 2 - tw / 2, ty = oh / 2 - tw * .88 / 2 - 10;
        var el = aktif = document.createElement('div'); el.className = 'sa';
        el.style.setProperty('--ox', ax + 'px'); el.style.setProperty('--oy', ay + 'px');
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Surat');
        el.innerHTML = '<div class="sa-latar"></div>' +
            '<button class="sa-surat" type="button" aria-label="Buka surat" style="left:' + (ax - aw / 2) + 'px;top:' + (ay - aw * .44) + 'px;width:' + aw + 'px"><div class="sa-cahaya"></div>' + SVG_AMPLOP + '</button>' +
            '<div class="sa-petunjuk" style="top:' + (ty + tw * .88 + 40) + 'px">ketuk amplop untuk membuka</div>';
        document.body.appendChild(el);
        var sampul = el.querySelector('.sa-surat'), sudah = false, petunjuk = el.querySelector('.sa-petunjuk');
        // 1) amplop membesar ke tengah, riak memenuhi layar
        requestAnimationFrame(function () { requestAnimationFrame(function () {
            el.classList.add('siap');
            sampul.style.left = tx + 'px'; sampul.style.top = ty + 'px'; sampul.style.width = tw + 'px';
        }); });
        // 2) menunggu diketuk
        setTimeout(function () { if (!aktif) return; sampul.classList.add('sa-nunggu', 'sa-melayang'); petunjuk.classList.add('on'); ledak(el, ow / 2, oh / 2, 16); }, 1300);
        sampul.onclick = function () {
            if (sudah || !el.classList.contains('siap')) return; sudah = true;
            petunjuk.classList.remove('on'); petunjuk.style.display = 'none';
            sampul.classList.remove('sa-melayang'); sampul.classList.add('sa-buka');
            var r = sampul.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .45;
                        setTimeout(function () { ledak(el, x, y, 22); }, 900);
            // riak pastel biasa, makin lama makin terang, ditutup putih
            var urut = ['#ffd3e6', '#d9ccff', '#bfe3ff', '#c9f3e4'], mulai = 1800, gap = 1000;
            var ch = sampul.querySelector('.sa-cahaya'); if (ch) { ch.style.animation = 'none'; ch.style.transition = 'opacity 1s'; ch.style.opacity = 0; }
            urut.forEach(function (w, i) { setTimeout(function () { if (!aktif) return; var d = riak(el, x, y, w, 0, false); d.style.zIndex = 6; d.style.animationDuration = '1.6s'; d.style.boxShadow = 'none'; }, mulai + i * gap); });
            var tPutih = mulai + urut.length * gap + 300;
            setTimeout(function () {
                if (!aktif) return;
                var R = Math.hypot(Math.max(x, ow - x), Math.max(y, oh - y)) * 2.1, d = document.createElement('div');
                d.className = 'sa-putih'; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + R + 'px;height:' + R + 'px';
                el.appendChild(d);
            }, tPutih);
            setTimeout(function () {
                if (!aktif) return;
                sampul.remove();
                var lt = el.querySelector('.sa-latar'); if (lt) lt.remove();
                mulaiKredit(el); runtuh(el);
            }, tPutih + 1300);
        };
    }

    /* ---------- putih runtuh seperti salju jatuh ---------- */
    function runtuh(el) {
        var t = document.createElement('div'); t.className = 'sa-tirai';
        var n = Math.ceil(innerWidth / 64), w = innerWidth / n, h = '';
        for (var i = 0; i < n; i++) h += '<i class="sa-lajur" style="left:' + (i * w - 1) + 'px;width:' + (w + 2) + 'px;animation-delay:' + (Math.random() * .7).toFixed(2) + 's;animation-duration:' + (1.2 + Math.random() * .7).toFixed(2) + 's"></i>';
        for (var j = 0; j < 60; j++) { var z = 3 + Math.random() * 7; h += '<i class="sa-kepal" style="left:' + (Math.random() * 100) + '%;width:' + z + 'px;height:' + z + 'px;animation-delay:' + (Math.random() * .8).toFixed(2) + 's;--dx:' + ((Math.random() - .5) * 80).toFixed(0) + 'px"></i>'; }
        t.innerHTML = h; el.appendChild(t);
        el.querySelectorAll('.sa-putih').forEach(function (n2) { n2.remove(); });
        setTimeout(function () { t.remove(); }, 3200);
    }

    /* ---------- malam salju: pembuka + kredit ---------- */
    function mulaiKredit(el) {
        var malam = document.createElement('div'); malam.className = 'sa-malam';
        var h = '<div class="sa-aurora"></div>';
        for (var i = 0; i < 70; i++) h += '<i class="sa-bintang" style="left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 90) + '%;width:' + (1 + Math.random() * 3) + 'px;height:' + (1 + Math.random() * 3) + 'px;animation-delay:' + (Math.random() * 3) + 's"></i>';
        for (var j = 0; j < 45; j++) h += '<i class="sa-salju" style="left:' + (Math.random() * 100) + '%;width:' + (2 + Math.random() * 4) + 'px;height:' + (2 + Math.random() * 4) + 'px;animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:-' + (Math.random() * 12) + 's"></i>';
        h += tali(innerWidth) + '<div class="sa-bukit"></div>';
        var huruf = function (t) { return t.split('').map(function (c, i) { return c === ' ' ? ' ' : '<span class="h" style="--i:' + i + '">' + c + '</span>'; }).join(''); };
        h += '<div class="sa-intro"><span class="sa-kecil">Ngumpul</span><h1>' + huruf('Winter ') + '<b>' + huruf('Letter').replace(/--i:(\d)/g, function (m, d) { return '--i:' + (parseInt(d, 10) + 7); }) + '</b></h1><i class="sa-garis"></i><span class="sa-tgl">sebuah surat dari kami semua</span></div>';
        var g = '<div class="sa-gulung">';
        g += '<div class="sa-lead"><h3>' + esc(LEADER.judul) + '</h3>' + LEADER.nama.map(function (n) { return '<p>' + esc(n) + '</p>'; }).join('') + '</div>';
        TIM.forEach(function (b) { g += '<div><h3>' + esc(b.judul) + '</h3>' + b.nama.map(function (n) { return '<p>' + esc(n) + '</p>'; }).join('') + '</div>'; });
        g += '<div class="sa-kontrib"><h3>Kontributor</h3>' + KONTRIBUTOR.map(function (k) {
            return '<div class="sa-orang"><p class="sa-nm">' + esc(k.nama) + '</p>' + k.kerja.map(function (j) { return '<p class="sa-kj">' + esc(j) + '</p>'; }).join('') + '</div>';
        }).join('') + '</div>';
        g += '<div class="sa-terima"><h3>Terima kasih banyak</h3>' + TERIMA_KASIH.map(function (t) { return '<p>' + esc(t.nama) + '</p><p class="sa-kj">' + esc(t.peran) + '</p>'; }).join('') + '</div>';
        g += '<div class="sa-penutup">Ngumpul — sampai jumpa ❄</div></div>';
        malam.innerHTML = h + '<div class="sa-kaca">' + g + '</div>';
        el.insertBefore(malam, el.firstChild);
        
        malam.style.transition = 'none'; malam.classList.add('tampil');
        el.querySelectorAll('.sa-riak,.sa-perc,.sa-latar').forEach(function (n) { n.remove(); });
        var intro = malam.querySelector('.sa-intro'), gl = malam.querySelector('.sa-gulung');
        setTimeout(function () { intro.classList.add('on'); }, 900);
        gl.style.animationDuration = Math.max(30, (gl.scrollHeight + innerHeight * .52) / 120) + 's';
        setTimeout(function () { intro.classList.add('pergi'); gl.style.animationPlayState = 'running'; }, 4600);
        gl.addEventListener('animationend', function () { gl.classList.add('habis'); setTimeout(function () { penutup(el, malam); }, 700); });
        var petunjuk = document.createElement('div'); petunjuk.className = 'sa-cepat'; petunjuk.textContent = 'tahan layar untuk mempercepat';
        el.appendChild(petunjuk);
        function laju(v) { var a = gl.getAnimations()[0]; if (a) a.playbackRate = v; }
        el.addEventListener('pointerdown', function (e) { if (e.target.closest('.sa-tutup')) return; laju(3); petunjuk.style.opacity = 0; });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, function () { laju(1); }); });
    }

    /* ---------- ending: kembang api + terima kasih ---------- */
    var PALET = ['#ffffff', '#bfe3ff', '#ffd3e6', '#d9ccff', '#fff3a8', '#c9f3e4', '#ff9fd2', '#7fd0ff'];
    function letus(wadah, x, y, warna) {
        var k = document.createElement('i'); k.className = 'sa-kilat';
        k.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:260px;height:260px;background:radial-gradient(circle,' + warna + ',transparent 65%)';
        wadah.appendChild(k); setTimeout(function () { k.remove(); }, 800);
        var n = 40;
        for (var i = 0; i < n; i++) {
            var a = i / n * 6.283 + Math.random() * .2, r = 70 + Math.random() * 120, u = 3 + Math.random() * 5, d = document.createElement('i');
            var w = i % 5 === 0 ? '#fff' : warna;
            d.className = 'sa-api';
            d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + u + 'px;height:' + u + 'px;background:' + w + ';box-shadow:0 0 10px ' + w + ';--dx:' + Math.cos(a) * r + 'px;--dy:' + Math.sin(a) * r + 'px';
            wadah.appendChild(d); (function (n2) { setTimeout(function () { n2.remove(); }, 1900); })(d);
        }
    }
    function penutup(el, malam) {
        if (!aktif) return;
        try { localStorage.setItem(kunciSelesai(), '1'); } catch (_) {}
        malam.classList.add('pesta');
        var huruf = function (t, o) { return t.split('').map(function (c, i) { return c === ' ' ? ' ' : '<span class="h" style="--i:' + (i + o) + '">' + c + '</span>'; }).join(''); };
        var fin = document.createElement('div'); fin.className = 'sa-final';
        fin.innerHTML = '<span class="sa-kecil">Winter Letter</span><h1>' + huruf('Terima ', 0) + '<b>' + huruf('kasih', 7) + '</b></h1><span class="sa-tgl">sampai jumpa di Ngumpul &#10052;</span>';
        var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'sa-selesai'; tb.textContent = 'Tutup surat \u2744'; tb.onclick = tutup;
        el.appendChild(fin); el.appendChild(tb);
        requestAnimationFrame(function () { fin.classList.add('on'); tb.classList.add('on'); });
        var wadah = malam, mulai = 0;
        function babak() {
            if (!aktif) return;
            letus(wadah, innerWidth * (.12 + Math.random() * .76), innerHeight * (.1 + Math.random() * .42), PALET[Math.floor(Math.random() * PALET.length)]);
            mulai++; setTimeout(babak, mulai < 14 ? 380 + Math.random() * 200 : 1100 + Math.random() * 700);
        }
        babak(); setTimeout(babak, 200);
        riak(el, innerWidth / 2, innerHeight * .46, '#fff', 0, true); riak(el, innerWidth / 2, innerHeight * .46, '#fff', .3, true);
    }

    /* ---------- amplop sebagai "pesan" di chat pribadi ---------- */
    function kunciSelesai() { return 'ngumpul_surat_selesai_' + (typeof userAktif !== 'undefined' && userAktif ? userAktif.id : 'x'); }
    function sudahSelesai() { try { return localStorage.getItem(kunciSelesai()) === '1'; } catch (_) { return false; } }
    function kunciPenyimpan() { return 'ngumpul_surat_' + (typeof userAktif !== 'undefined' && userAktif ? userAktif.id : 'x'); }
    function baca() { try { return JSON.parse(localStorage.getItem(kunciPenyimpan())) || {}; } catch (_) { return {}; } }
    function simpan(o) { try { localStorage.setItem(kunciPenyimpan(), JSON.stringify(o)); } catch (_) {} }
    function jam(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2); }
    function peerAktif() { try { return typeof chatAktifId !== 'undefined' ? chatAktifId : null; } catch (_) { return null; } }

    function pasangBaris(waktu, baru) {
        var baris = document.createElement('div');
        baris.className = 'message-row kirim sa-baris'; if (!baru) baris.style.animation = 'none';
        baris.innerHTML = '<button type="button" class="sa-gelembung" aria-label="Surat, ketuk untuk membuka">' + SVG_MINI + '<span><b>Surat untukmu</b><small>ketuk untuk membuka</small><time>' + jam(waktu) + '</time></span></button>';
        baris.querySelector('.sa-gelembung').onclick = function () { pasangGaya(); buka(baris.querySelector('svg').getBoundingClientRect()); };
        return baris;
    }
    function pastikan(baru) {
        if (!box || sedangPasang) return;
        var peer = peerAktif(); if (!peer) return;
        var rec = baca()[peer]; if (!rec) return;
        if (box.querySelector('.sa-baris')) return;
        sedangPasang = true;
        box.appendChild(pasangBaris(rec, baru));
        if (baru) box.scrollTop = box.scrollHeight;
        setTimeout(function () { sedangPasang = false; }, 0);
    }
    function pasangPengamat() {
        if (pengamat) return;
        box = document.getElementById('box-list-pesan'); if (!box) return;
        pasangGaya();
        pengamat = new MutationObserver(function () { pastikan(false); });
        pengamat.observe(box, { childList: true });
        pastikan(false);
    }
    function kirim() {
        var peer = peerAktif(); if (!peer) return false;
        pasangPengamat(); if (!box) return false;
        var o = baca(); o[peer] = Date.now(); simpan(o);
        var lama = box.querySelector('.sa-baris'); if (lama) lama.remove();
        pastikan(true);
        return true;
    }
    document.addEventListener('keydown', function (e) { if (aktif && e.key === 'Escape') tutup(); });
    // ketik END_reset di pencarian pesan -> ulang dari awal
    document.addEventListener('input', function (e) {
        var t = e.target; if (!t || t.id !== 'input-cari-pesan' || !/^end_reset$/i.test(String(t.value).trim())) return;
        try { localStorage.removeItem(kunciPenyimpan()); localStorage.removeItem(kunciSelesai()); } catch (_) {}
        document.querySelectorAll('.sa-baris').forEach(function (n) { n.remove(); });
        t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true }));
    });
    pasangGaya();
    if (document.readyState !== 'loading') pasangPengamat(); else document.addEventListener('DOMContentLoaded', pasangPengamat);

    window.NgumpulSurat = {
        cocok: function (teks) { return !sudahSelesai() && PERINTAH.test(String(teks || '').trim()); },
        selesai: sudahSelesai,
        kirim: kirim,
        buka: buka
    };
}());
