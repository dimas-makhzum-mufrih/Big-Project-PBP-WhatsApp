/* Sebut anggota (@) di ruang grup: ketik @ lalu pilih nama dari daftar, seperti WhatsApp dan Discord.
 * Dipakai: NgumpulSebutan.pasang(textarea, () => [{ id, nama, username }]).
 * Chat pribadi tidak memakainya: sebutan hanya untuk grup. */
(function () {
    if (window.NgumpulSebutan) return;

    function el(tag, kelas, teks) {
        var e = document.createElement(tag);
        if (kelas) e.className = kelas;
        if (teks !== undefined) e.textContent = teks;
        return e;
    }

    function awal(nama) { return String(nama || "?").trim().charAt(0).toUpperCase() || "?"; }

    function pasang(area, ambilDaftar) {
        if (!area || area.dataset.sebutan === "1") return;
        area.dataset.sebutan = "1";
        var popup = null, hasil = [], urut = 0, mulai = -1;

        function tutup() {
            if (popup) { popup.remove(); popup = null; }
            hasil = []; mulai = -1;
        }

        // cari "@kata" tepat sebelum kursor
        function cari() {
            var pos = area.selectionStart;
            var sebelum = area.value.slice(0, pos);
            var m = /(^|[\s(])@((?:[a-z0-9_.\u00c0-\u024f]+(?: [a-z0-9_.\u00c0-\u024f]+)?)?)$/i.exec(sebelum);
            if (!m || m[2].length > 24) return null;
            // spasi di tengah nama boleh (cari nama tampilan), tapi tidak setelah spasi kosong
            return { dari: pos - m[2].length - 1, kata: m[2] };
        }

        function saring(kata) {
            var q = kata.trim().toLowerCase();
            var semua = [];
            try { semua = ambilDaftar() || []; } catch (e) { semua = []; }
            return semua.filter(function (a) { return a && a.username; }).map(function (a) {
                var nama = String(a.nama || "").toLowerCase(), un = String(a.username).toLowerCase();
                var skor = !q ? 1 : un.indexOf(q) === 0 ? 3 : nama.indexOf(q) === 0 ? 3 : (un.indexOf(q) > -1 || nama.indexOf(q) > -1) ? 2 : 0;
                return { a: a, skor: skor };
            }).filter(function (x) { return x.skor > 0; })
                .sort(function (x, y) { return y.skor - x.skor || String(x.a.nama).localeCompare(String(y.a.nama), "id"); })
                .slice(0, 8).map(function (x) { return x.a; });
        }

        function pilih(a) {
            var sisa = area.value.slice(area.selectionStart);
            var depan = area.value.slice(0, mulai);
            var sisip = "@" + a.username + " ";
            area.value = depan + sisip + sisa.replace(/^ /, "");
            var pos = (depan + sisip).length;
            area.setSelectionRange(pos, pos);
            tutup();
            area.dispatchEvent(new Event("input", { bubbles: true }));
            area.focus();
        }

        function gambar() {
            if (!popup) {
                popup = el("div", "sbt-popup");
                popup.setAttribute("role", "listbox");
                popup.setAttribute("aria-label", "Pilih anggota yang disebut");
                var induk = area.closest("form") || area.parentNode;
                induk.style.position = induk.style.position || "relative";
                induk.appendChild(popup);
            }
            popup.replaceChildren();
            popup.appendChild(el("div", "sbt-judul", "Sebut anggota"));
            if (!hasil.length) { popup.appendChild(el("div", "sbt-kosong", "Tidak ada anggota yang cocok")); return; }
            hasil.forEach(function (a, i) {
                var b = el("button", "sbt-item" + (i === urut ? " aktif" : ""));
                b.type = "button";
                b.setAttribute("role", "option");
                b.setAttribute("aria-selected", String(i === urut));
                var foto = el("span", "sbt-foto", awal(a.nama || a.username));
                var teks = el("span", "sbt-teks");
                teks.appendChild(el("strong", "", a.nama || a.username));
                teks.appendChild(el("small", "", "@" + a.username));
                b.append(foto, teks);
                b.addEventListener("mousedown", function (e) { e.preventDefault(); pilih(a); });
                b.addEventListener("mouseenter", function () { urut = i; popup.querySelectorAll(".sbt-item").forEach(function (n, j) { n.classList.toggle("aktif", j === i); }); });
                popup.appendChild(b);
            });
            var aktif = popup.querySelector(".sbt-item.aktif");
            if (aktif && aktif.scrollIntoView) aktif.scrollIntoView({ block: "nearest" });
        }

        function periksa() {
            var c = cari();
            if (!c) { tutup(); return; }
            mulai = c.dari;
            hasil = saring(c.kata);
            if (!hasil.length && c.kata.length > 2) { tutup(); return; }
            if (urut >= hasil.length) urut = 0;
            gambar();
        }

        area.addEventListener("input", function () { urut = 0; periksa(); });
        area.addEventListener("click", periksa);
        area.addEventListener("blur", function () { setTimeout(tutup, 120); });
        // capture: tombol Enter/panah dipakai daftar lebih dulu daripada pengirim pesan
        area.addEventListener("keydown", function (e) {
            if (!popup) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault(); e.stopImmediatePropagation();
                if (hasil.length) urut = (urut + (e.key === "ArrowDown" ? 1 : hasil.length - 1)) % hasil.length;
                gambar();
            } else if ((e.key === "Enter" || e.key === "Tab") && hasil.length && !e.isComposing) {
                e.preventDefault(); e.stopImmediatePropagation();
                pilih(hasil[urut]);
            } else if (e.key === "Escape") {
                e.preventDefault(); e.stopImmediatePropagation();
                tutup();
            }
        }, true);
    }

    window.NgumpulSebutan = { pasang: pasang };
})();
