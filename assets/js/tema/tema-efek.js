/**
 * NGUMPUL - Efek & latar hidup tema (dashboard saja, dimuat otomatis oleh theme.js)
 *  - latar hidup di belakang chat: Nebula/Stardust (paralaks berlapis), Lavender (ladang + serbuk sari), Sunflower (ladang bunga matahari),
 *    Lotus (kolam + riak), Rainy Window (kaca berembun bisa diusap), Deep Ocean, Campfire
 *  - efek saat pesan terkirim (bintang, riak, kelopak, kilat, konfeti, gelembung, percikan, air)
 *  - matahari Sunflower mengikuti jam, boot Terminal
 * Pengaturan dibaca dari atribut <html>:
 *   data-hiasan (penuh|ringan|polos), data-objek, data-efek, data-kecepatan, data-rapat, data-hujan
 * Tidak mengubah logika chat: pesan terkirim dikenali dari DOM daftar pesan.
 */
(function () {
    "use strict";

    var html = document.documentElement;
    var instansiKe = 0;

    function pasang(room, daftar, pertama) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function attr(k, d) { return html.getAttribute("data-" + k) || d; }
    function def() { var T = window.NgumpulTheme; return T ? T.daftar[T.getTheme()] : null; }
    function acak(a, b) { return a + Math.random() * (b - a); }
    function pilih(a) { return a[Math.floor(Math.random() * a.length)]; }
    function mode() {
        var h = attr("hiasan", "penuh");
        if (h === "polos") return "polos";
        return (h === "ringan" || reduce) ? "ringan" : "penuh";
    }
    function kec() { var k = attr("kecepatan", "normal"); return k === "pelan" ? 0.5 : k === "cepat" ? 1.8 : 1; }
    function rapat() { var r = attr("rapat", "normal"); return r === "sedikit" ? 0.5 : r === "banyak" ? 1.8 : 1; }
    function objekTampil() { return attr("objek", "tampil") !== "sembunyi"; }
    function dpr() { return Math.min(window.devicePixelRatio || 1, 2); }
    function el(tag, cls, css) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (css) e.style.cssText = css;
        return e;
    }
    function svgEl(tag, a) {
        var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (var k in a) e.setAttribute(k, a[k]);
        return e;
    }
    function kanvas(host, W, H) {
        var c = el("canvas"), r = dpr();
        c.width = Math.round(W * r); c.height = Math.round(H * r);
        var x = c.getContext("2d");
        x.setTransform(r, 0, 0, r, 0, 0);
        host.appendChild(c);
        return { c: c, x: x };
    }

    // =====================================================================
    // Latar hidup
    // =====================================================================
    var latar = null;      // { host, kunci, update, destroy, resik }
    var kunciLatar = "";
    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    var scrollY = 0;

    // ---- bintang berlapis (Nebula, Stardust) ----
    function bintangBerlapis(host, W, H, o) {
        var m = rapat();
        var warna = o.warna;
        var lapis = [];
        o.lapis.forEach(function (L) {
            var d = el("div", "lapis"); d.style.setProperty("--f", L.f);
            var b = el("div", "b");
            var n = Math.round(L.n * m * (W * H) / (900 * 600)), s = [], i;
            for (i = 0; i < n; i++) {
                s.push(acak(0, W + 140).toFixed(0) + "px " + acak(0, H + 140).toFixed(0) + "px 0 " + (L.r * acak(0, 0.6)).toFixed(1) + "px " + pilih(warna));
            }
            b.style.width = L.r + "px"; b.style.height = L.r + "px";
            b.style.boxShadow = s.join(",");
            b.style.setProperty("--t", acak(3, 7).toFixed(1) + "s");
            b.style.animationDelay = (-acak(0, 6)).toFixed(1) + "s";
            d.appendChild(b); host.appendChild(d); lapis.push(d);
        });
        if (o.sparkle && objekTampil()) {
            var d2 = el("div", "lapis"); d2.style.setProperty("--f", 30);
            for (var i = 0; i < Math.round(7 * m); i++) {
                var s = el("i", "b", "left:" + acak(5, 95).toFixed(0) + "%;top:" + acak(5, 95).toFixed(0) + "%;width:3px;height:3px;background:#e8c874;box-shadow:0 0 10px 3px rgba(232,200,116,.7)");
                s.style.setProperty("--t", acak(1.6, 3.4).toFixed(1) + "s");
                d2.appendChild(s);
            }
            host.appendChild(d2);
        }
        return {
            update: function (t) {
                // mouse (lerp) + hanyut pelan saat diam
                mouse.x += (mouse.tx - mouse.x) * 0.06;
                mouse.y += (mouse.ty - mouse.y) * 0.06;
                var k = kec(), dx = Math.sin(t / 5200 * k) * 0.35, dy = Math.cos(t / 6700 * k) * 0.25;
                room.style.setProperty("--px", (mouse.x + dx).toFixed(3));
                room.style.setProperty("--py", (mouse.y + dy).toFixed(3));
                room.style.setProperty("--sc", scrollY.toFixed(0));
            },
            diam: true
        };
    }

    function nebula(host, W, H) {
        var awan = el("div", "lapis"); awan.style.setProperty("--f", 5);
        awan.innerHTML = '<div class="awan" style="background:' +
            'radial-gradient(ellipse 30% 22% at 30% 30%,rgba(190,150,255,.22),transparent 70%),' +
            'radial-gradient(ellipse 26% 20% at 72% 62%,rgba(90,170,255,.2),transparent 70%),' +
            'radial-gradient(ellipse 20% 16% at 50% 88%,rgba(255,120,200,.14),transparent 70%)"></div>';
        host.appendChild(awan);
        return bintangBerlapis(host, W, H, {
            warna: ["#ffffff", "#cfe0ff", "#d9c8ff", "#fff4d6"],
            lapis: [{ f: 10, n: 70, r: 1 }, { f: 22, n: 34, r: 2 }, { f: 40, n: 14, r: 3 }]
        });
    }
    function stardust(host, W, H) {
        return bintangBerlapis(host, W, H, {
            warna: ["#e8c874", "#fff1c2", "#ffffff", "#c9a64a"],
            lapis: [{ f: 8, n: 55, r: 1 }, { f: 18, n: 26, r: 2 }],
            sparkle: true
        });
    }

    // ---- Lavender ----
    function lavender(host, W, H) {
        var m = rapat(), tinggi = 130;
        var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + tinggi, width: W, height: tinggi, preserveAspectRatio: "none" });
        var n = Math.round(W / 15 * m), i, j;
        var ungu = ["#8b6fcf", "#9d83dc", "#7a5cc0", "#b196ea"];
        // urut dari belakang (pendek) ke depan (tinggi)
        for (i = 0; i < n; i++) {
            var x = acak(0, W), h = acak(55, 120), lean = acak(-6, 6);
            var g = svgEl("g", { "class": "goyang" });
            g.style.transformOrigin = x.toFixed(0) + "px " + tinggi + "px";
            g.style.setProperty("--d", (-acak(0, 4)).toFixed(1) + "s");
            g.style.setProperty("--t", acak(3, 5.5).toFixed(1) + "s");
            var top = tinggi - h;
            g.appendChild(svgEl("path", { d: "M" + x + "," + tinggi + " Q" + (x + lean) + "," + (tinggi - h / 2) + " " + (x + lean) + "," + top, stroke: "#5f9a62", "stroke-width": 1.6, fill: "none" }));
            var c = pilih(ungu), nb = 7;
            for (j = 0; j < nb; j++) {
                var yy = top + j * 4.2, rr = 3.6 - j * 0.28;
                g.appendChild(svgEl("ellipse", { cx: x + lean + (j % 2 ? 1.4 : -1.4), cy: yy + 3, rx: Math.max(rr, 1.6), ry: 3.2, fill: c, opacity: 0.9 }));
            }
            svg.appendChild(g);
        }
        host.appendChild(svg);
        if (objekTampil()) {
            // serbuk sari: titik cahaya kecil yang melayang naik pelan dari ladang
            for (i = 0; i < Math.round(16 * m); i++) {
                var sb = el("i", "serbuk");
                sb.style.setProperty("--x", acak(3, 97).toFixed(0) + "%");
                sb.style.setProperty("--s", acak(2, 5).toFixed(1) + "px");
                sb.style.setProperty("--t", acak(11, 22).toFixed(0) + "s");
                sb.style.setProperty("--d", (-acak(0, 22)).toFixed(0) + "s");
                sb.style.setProperty("--dx", acak(-40, 40).toFixed(0) + "px");
                host.appendChild(sb);
            }
        }
        return null;
    }

    // ---- Sunflower (ladang bunga matahari, kepala condong ke arah matahari) ----
    var kepalaSurya = [];
    function arahSurya() {
        var m = parseFloat(room.style.getPropertyValue("--mt-x"));
        return isNaN(m) ? 70 : m;
    }
    function condongkan() {
        var sx = arahSurya();
        kepalaSurya.forEach(function (k) {
            var d = Math.max(-1, Math.min(1, (sx - k.px) / 55));
            k.g.setAttribute("transform", "rotate(" + (d * 16).toFixed(1) + " " + k.cx + " " + k.cy + ")");
        });
    }
    function bunMatahari(host, W, H) {
        kepalaSurya = [];
        if (!objekTampil()) return null;
        var m = rapat(), tinggi = 210, i, j, k;
        var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + tinggi, width: W, height: tinggi, preserveAspectRatio: "none" });
        var uid = "sf" + (++instansiKe);
        var defs = svgEl("defs", {});
        var rg = svgEl("radialGradient", { id: uid });
        rg.appendChild(svgEl("stop", { offset: "0", "stop-color": "#3a2108" }));
        rg.appendChild(svgEl("stop", { offset: "0.7", "stop-color": "#6a3f10" }));
        rg.appendChild(svgEl("stop", { offset: "1", "stop-color": "#8a5618" }));
        defs.appendChild(rg); svg.appendChild(defs);
        var n = Math.max(7, Math.round(W / 52 * m));
        var daftarB = [];
        for (i = 0; i < n; i++) daftarB.push({ x: Math.min(W - 10, Math.max(10, (i + acak(0.1, 0.9)) * W / n)), d: Math.random() });
        daftarB.sort(function (a, b) { return a.d - b.d; });   // belakang (kecil) dulu

        function petal(cx, cy, r0, r1, w, jumlah, geser) {
            var d = "";
            for (var q = 0; q < jumlah; q++) {
                var a = q * 6.2832 / jumlah + geser, c = Math.cos(a), sn = Math.sin(a);
                var bx = cx + c * r0, by = cy + sn * r0, tx = cx + c * r1, ty = cy + sn * r1;
                var mx = (bx + tx) / 2, my = (by + ty) / 2, px = -sn * w, py = c * w;
                d += "M" + bx.toFixed(1) + "," + by.toFixed(1) + " Q" + (mx + px).toFixed(1) + "," + (my + py).toFixed(1) + " " + tx.toFixed(1) + "," + ty.toFixed(1) +
                    " Q" + (mx - px).toFixed(1) + "," + (my - py).toFixed(1) + " " + bx.toFixed(1) + "," + by.toFixed(1) + "Z ";
            }
            return d;
        }
        daftarB.forEach(function (b) {
            var sk = 0.55 + b.d * 0.65, x = b.x, h = (66 + b.d * 84 + acak(0, 24)), lean = acak(-7, 7);
            var cx = x + lean, cy = tinggi - h, R = 18 * sk;
            var g = svgEl("g", { "class": "goyang" });
            g.style.transformOrigin = x.toFixed(0) + "px " + tinggi + "px";
            g.style.setProperty("--d", (-acak(0, 4)).toFixed(1) + "s");
            g.style.setProperty("--t", acak(3.4, 6) .toFixed(1) + "s");
            g.style.opacity = (0.82 + b.d * 0.18).toFixed(2);
            var hijau = b.d > 0.5 ? "#4f9238" : "#5aa043";
            g.appendChild(svgEl("path", { d: "M" + x + "," + tinggi + " Q" + (x + lean * 0.3) + "," + (tinggi - h * 0.55) + " " + cx + "," + cy, stroke: hijau, "stroke-width": (2.6 * sk).toFixed(1), fill: "none", "stroke-linecap": "round" }));
            // daun
            var ly = tinggi - h * 0.42, ls = 15 * sk;
            g.appendChild(svgEl("path", { d: "M" + (x + lean * 0.2) + "," + ly + " q" + (-ls * 1.5) + "," + (-ls * 0.9) + " " + (-ls * 2) + "," + (ls * 0.2) + " q" + (ls * 1.2) + "," + (ls * 0.7) + " " + (ls * 2) + "," + (-ls * 0.2) + "z", fill: "#6cb04a" }));
            g.appendChild(svgEl("path", { d: "M" + (x + lean * 0.35) + "," + (ly - ls * 0.9) + " q" + (ls * 1.5) + "," + (-ls * 0.9) + " " + (ls * 2) + "," + (ls * 0.2) + " q" + (-ls * 1.2) + "," + (ls * 0.7) + " " + (-ls * 2) + "," + (-ls * 0.2) + "z", fill: "#5da53f" }));
            // kepala
            var kg = svgEl("g", {});
            kg.appendChild(svgEl("path", { d: petal(cx, cy, R * 0.55, R * 1.45, R * 0.34, 18, 0.1), fill: "#ee9d00" }));
            kg.appendChild(svgEl("path", { d: petal(cx, cy, R * 0.5, R * 1.28, R * 0.32, 18, 0.1 + 0.17), fill: "#ffc81a" }));
            kg.appendChild(svgEl("circle", { cx: cx, cy: cy, r: R * 0.62, fill: "url(#" + uid + ")" }));
            var biji = "";
            for (k = 1; k <= 14; k++) {
                var rr = R * 0.5 * Math.sqrt(k / 14), th = k * 2.39996;
                biji += "M" + (cx + Math.cos(th) * rr - 0.9).toFixed(1) + "," + (cy + Math.sin(th) * rr).toFixed(1) + " a0.9,0.9 0 1,0 1.8,0 a0.9,0.9 0 1,0 -1.8,0 ";
            }
            kg.appendChild(svgEl("path", { d: biji, fill: "#2a1606", opacity: 0.75 }));
            g.appendChild(kg);
            svg.appendChild(g);
            kepalaSurya.push({ g: kg, px: x / W * 100, cx: cx, cy: cy });
        });
        host.appendChild(svg);
        // serbuk sari
        for (j = 0; j < Math.round(12 * m); j++) {
            var sb = el("i", "serbuk kuning");
            sb.style.setProperty("--x", acak(3, 97).toFixed(0) + "%");
            sb.style.setProperty("--s", acak(2, 4.5).toFixed(1) + "px");
            sb.style.setProperty("--t", acak(12, 24).toFixed(0) + "s");
            sb.style.setProperty("--d", (-acak(0, 24)).toFixed(0) + "s");
            sb.style.setProperty("--dx", acak(-40, 40).toFixed(0) + "px");
            host.appendChild(sb);
        }
        condongkan();
        return null;
    }

    // ---- Lotus Pond (kanvas) ----
    var lotusApi = null;
    function lotus(host, W, H) {
        var C = kanvas(host, W, H), x = C.x;
        var m = rapat();
        var ripples = [], drops = [], pads = [], flowers = [], i;

        function posBubble(b) {
            var rr = room.getBoundingClientRect(), br = b.getBoundingClientRect();
            return { x: br.left - rr.left + br.width * acak(0.2, 0.8), y: br.bottom - rr.top + 4, atas: br.top - rr.top };
        }
        function riak(px, py, maks, tunda) {
            ripples.push({ x: px, y: py, r: 2, max: maks || acak(40, 80), t: tunda || 0 });
        }
        function jatuhkan(b) {
            var p = posBubble(b);
            if (p.y < 0 || p.y > H + 20) return;
            drops.push({ x: p.x, y: Math.max(-10, p.y - 150), ty: p.y, v: 0 });
        }
        lotusApi = { jatuh: jatuhkan };

        if (objekTampil()) {
            var np = Math.round(5 * m);
            for (i = 0; i < np; i++) {
                var sisi = i % 2 ? acak(0.04, 0.22) : acak(0.78, 0.96);
                pads.push({ x: W * sisi, y: H * acak(0.6, 0.94), rx: acak(26, 44), rot: acak(0, 6.28), ph: acak(0, 6.28) });
            }
            for (i = 0; i < Math.min(3, np); i++) flowers.push({ pad: pads[i], s: acak(0.8, 1.15), c: pilih(["#ff9dc4", "#ffc2dc", "#fff0f6"]) });
        }

        function daun(p, t) {
            var bob = Math.sin(t / 1600 + p.ph) * 1.2;
            x.save(); x.translate(p.x, p.y + bob); x.rotate(p.rot); x.scale(1, 0.42);
            var g = x.createRadialGradient(0, 0, 2, 0, 0, p.rx);
            g.addColorStop(0, "#7fc77a"); g.addColorStop(1, "#4a9a62");
            x.fillStyle = g; x.beginPath(); x.arc(0, 0, p.rx, 0.22, Math.PI * 2 - 0.22); x.lineTo(0, 0); x.closePath(); x.fill();
            x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1.2; x.stroke();
            x.restore();
        }
        function bunga(f, t) {
            var p = f.pad, bob = Math.sin(t / 1600 + p.ph) * 1.2;
            x.save(); x.translate(p.x, p.y + bob - 6); x.scale(f.s, f.s);
            for (var k = 0; k < 9; k++) {
                x.save(); x.rotate((k - 4) * 0.34);
                x.fillStyle = f.c; x.globalAlpha = 0.92;
                x.beginPath(); x.ellipse(0, -11, 5, 13, 0, 0, Math.PI * 2); x.fill();
                x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 0.8; x.stroke();
                x.restore();
            }
            x.globalAlpha = 1; x.fillStyle = "#ffe27a"; x.beginPath(); x.arc(0, -4, 4, 0, 6.3); x.fill();
            x.restore();
        }
        var ambien = 0;
        return {
            update: function (t, dt, diam) {
                var sp = kec();
                x.clearRect(0, 0, W, H);
                // cahaya kaustik
                x.lineWidth = 1.4;
                for (i = 0; i < 6; i++) {
                    x.strokeStyle = "rgba(255,255,255," + (0.07 + 0.03 * Math.sin(t / 1800 + i)) + ")";
                    x.beginPath();
                    for (var px = 0; px <= W; px += 24) {
                        var py = H * (0.14 + i * 0.15) + Math.sin(px / 70 + t / (1400 / sp) + i * 1.7) * 9 + Math.sin(px / 33 - t / (900 / sp)) * 3;
                        if (px === 0) x.moveTo(px, py); else x.lineTo(px, py);
                    }
                    x.stroke();
                }
                pads.forEach(function (p) { daun(p, t); });
                flowers.forEach(function (f) { bunga(f, t); });

                if (!diam) {
                    // riak ambien di bawah bubble yang terlihat
                    ambien -= dt;
                    if (ambien <= 0) {
                        ambien = acak(1.4, 3.2) / sp;
                        var bs = room.querySelectorAll(".chat-bubble");
                        if (bs.length) {
                            var p = posBubble(pilih(Array.prototype.slice.call(bs)));
                            if (p.y > 0 && p.y < H) riak(p.x, p.y, acak(30, 60));
                        }
                    }
                }
                // tetes jatuh
                for (i = drops.length - 1; i >= 0; i--) {
                    var d = drops[i]; d.v += 900 * dt; d.y += d.v * dt;
                    if (d.y >= d.ty) { riak(d.x, d.ty, 70); riak(d.x, d.ty, 48, 0.12); riak(d.x, d.ty, 30, 0.24); drops.splice(i, 1); continue; }
                    x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.ellipse(d.x, d.y, 2.2, 4, 0, 0, 6.3); x.fill();
                }
                // riak
                for (i = ripples.length - 1; i >= 0; i--) {
                    var r = ripples[i];
                    if (r.t > 0) { r.t -= dt; continue; }
                    r.r += 38 * dt * sp;
                    var a = 1 - r.r / r.max;
                    if (a <= 0) { ripples.splice(i, 1); continue; }
                    x.strokeStyle = "rgba(255,255,255," + (a * 0.7).toFixed(2) + ")"; x.lineWidth = 1.6;
                    x.beginPath(); x.ellipse(r.x, r.y, r.r, r.r * 0.36, 0, 0, 6.3); x.stroke();
                }
            },
            resik: function () { lotusApi = null; }
        };
    }

    // ---- Rainy Window (kaca berembun: tetes menyatu & meluncur, hujan di balik kaca, kilat, bisa diusap) ----
    function hujan(host, W, H) {
        var F = kanvas(host, W, H), D = kanvas(host, W, H);
        var fx = F.x, dx = D.x, level = attr("hujan", "gerimis");
        var deras = level === "deras", hidup = level !== "mati";
        var statis = [], gelincir = [], garis = [], i;
        var BOKEH = ["255,190,90", "90,200,255", "255,90,170", "255,230,140", "120,255,200"];
        var kilatEl = el("div", "kilat-hujan");
        host.appendChild(kilatEl);

        function kabut() {
            var g = fx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, "rgba(160,184,208,.30)"); g.addColorStop(1, "rgba(176,199,219,.58)");
            fx.globalCompositeOperation = "source-over"; fx.fillStyle = g; fx.fillRect(0, 0, W, H);
        }
        kabut();
        function tetesBaru(px, py, r) { return { x: px, y: py, r: r, c: BOKEH[Math.floor(Math.random() * BOKEH.length)] }; }
        var n0 = Math.min(240, Math.round(W * H / 3600 * rapat()));
        for (i = 0; i < n0; i++) statis.push(tetesBaru(acak(0, W), acak(0, H), 1.1 + Math.pow(Math.random(), 2.1) * 5.4));
        var nGaris = hidup ? Math.round((deras ? 90 : 30) * rapat()) : 0;
        for (i = 0; i < nGaris; i++) garis.push({ x: acak(-40, W), y: acak(0, H), v: acak(900, 1500), p: acak(20, 52), a: acak(0.1, 0.3) });

        // satu tetes kaca: bayangan, badan bening, pantulan lampu kota di tepi bawah, kilau
        function gambar(d, melar) {
            var r = d.r, ry = r * (melar || 1.0);
            dx.fillStyle = "rgba(0,0,0,.16)"; dx.beginPath(); dx.ellipse(d.x, d.y + r * 0.35, r * 1.05, ry * 1.05, 0, 0, 6.3); dx.fill();
            var g = dx.createRadialGradient(d.x - r * 0.25, d.y - ry * 0.35, r * 0.1, d.x, d.y, ry * 1.1);
            g.addColorStop(0, "rgba(235,246,255,.34)"); g.addColorStop(0.7, "rgba(200,225,245,.16)"); g.addColorStop(1, "rgba(150,185,215,.3)");
            dx.fillStyle = g; dx.beginPath(); dx.ellipse(d.x, d.y, r, ry, 0, 0, 6.3); dx.fill();
            dx.strokeStyle = "rgba(255,255,255,.32)"; dx.lineWidth = 0.8; dx.stroke();
            if (r > 2) {
                dx.fillStyle = "rgba(" + d.c + ",.42)"; dx.beginPath(); dx.ellipse(d.x + r * 0.1, d.y + ry * 0.45, r * 0.5, ry * 0.26, 0, 0, 6.3); dx.fill();
            }
            dx.fillStyle = "rgba(255,255,255,.88)"; dx.beginPath(); dx.arc(d.x - r * 0.3, d.y - ry * 0.4, Math.max(0.6, r * 0.2), 0, 6.3); dx.fill();
        }

        function usap(px, py, r) {
            fx.globalCompositeOperation = "destination-out";
            var g = fx.createRadialGradient(px, py, 0, px, py, r);
            g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
            fx.fillStyle = g; fx.beginPath(); fx.arc(px, py, r, 0, 6.3); fx.fill();
            fx.globalCompositeOperation = "source-over";
        }
        function onMove(e) {
            var rr = room.getBoundingClientRect();
            usap(e.clientX - rr.left, e.clientY - rr.top, 28);
        }
        if (mode() === "penuh") room.addEventListener("pointermove", onMove, { passive: true });

        var regrow = 0, tKilat = acak(7, 16), tKilatHapus = null;
        function luncurkan() {
            gelincir.push({ x: acak(0, W), y: acak(-10, H * 0.45), r: deras ? acak(3, 5.4) : acak(2.4, 4.2), v: 0, tunggu: acak(0.1, 1.6), c: BOKEH[Math.floor(Math.random() * BOKEH.length)], jejak: 0 });
        }
        return {
            update: function (t, dt, diam) {
                var sp = kec(), a, d, k;
                dx.clearRect(0, 0, W, H);
                if (!diam && hidup) {
                    // embun tumbuh kembali pelan
                    regrow -= dt;
                    if (regrow <= 0) { regrow = 0.8; fx.fillStyle = "rgba(170,192,212,.025)"; fx.fillRect(0, 0, W, H); }
                    if (Math.random() < (deras ? 0.32 : 0.06) * sp && gelincir.length < (deras ? 38 : 12)) luncurkan();
                    // kilat (deras saja)
                    if (deras) {
                        tKilat -= dt;
                        if (tKilat <= 0) {
                            tKilat = acak(9, 22);
                            kilatEl.classList.remove("nyala"); void kilatEl.offsetWidth; kilatEl.classList.add("nyala");
                        }
                    }
                }
                // hujan di balik kaca
                if (nGaris) {
                    dx.lineWidth = 1; dx.lineCap = "round";
                    for (i = 0; i < garis.length; i++) {
                        a = garis[i];
                        if (!diam) { a.y += a.v * dt * sp; a.x -= a.v * dt * sp * 0.18; if (a.y > H + 40) { a.y = -40; a.x = acak(0, W + 80); } }
                        dx.strokeStyle = "rgba(205,228,250," + a.a.toFixed(2) + ")";
                        dx.beginPath(); dx.moveTo(a.x, a.y); dx.lineTo(a.x + a.p * 0.18, a.y - a.p); dx.stroke();
                    }
                }
                // tetes diam
                for (i = 0; i < statis.length; i++) gambar(statis[i]);
                // tetes meluncur: menyerap tetes diam, meninggalkan jejak bersih + titik kecil
                for (i = gelincir.length - 1; i >= 0; i--) {
                    d = gelincir[i];
                    if (!diam) {
                        if (d.tunggu > 0) d.tunggu -= dt;
                        else {
                            d.v = Math.min(d.v + (Math.random() < 0.1 ? acak(90, 300) : -40) * dt * 6, (deras ? 460 : 330) * sp);
                            if (d.v < 10) { d.v = 0; d.tunggu = acak(0.1, 1.1); }
                            var oy = d.y; d.y += d.v * dt * sp;
                            fx.globalCompositeOperation = "destination-out"; fx.strokeStyle = "rgba(0,0,0,.6)"; fx.lineWidth = d.r * 1.35; fx.lineCap = "round";
                            fx.beginPath(); fx.moveTo(d.x, oy); fx.lineTo(d.x, d.y); fx.stroke(); fx.globalCompositeOperation = "source-over";
                            d.jejak += d.y - oy;
                            if (d.jejak > 22 && d.r > 2.4) {
                                d.jejak = 0; d.r *= 0.985;
                                if (statis.length < n0 + 260) statis.push(tetesBaru(d.x + acak(-1, 1), d.y - d.r * 1.8, acak(0.7, 1.5)));
                            }
                            for (k = statis.length - 1; k >= 0; k--) {
                                var s = statis[k], jx = s.x - d.x, jy = s.y - d.y;
                                if (jx * jx + jy * jy < (d.r + s.r) * (d.r + s.r) * 0.8) {
                                    d.r = Math.min(7.5, Math.sqrt(d.r * d.r + s.r * s.r * 0.7)); statis.splice(k, 1);
                                }
                            }
                        }
                    }
                    if (d.y > H + 12) {
                        gelincir.splice(i, 1);
                        if (statis.length < n0 + 260) statis.push(tetesBaru(acak(0, W), acak(0, H * 0.4), 1 + Math.pow(Math.random(), 2.4) * 3));
                        continue;
                    }
                    gambar(d, 1.45);
                }
            },
            resik: function () { room.removeEventListener("pointermove", onMove); }
        };
    }

    // ---- Deep Ocean ----
    function laut(host, W, H) {
        var m = rapat(), i;
        host.appendChild(el("div", "sinar"));
        for (i = 0; i < Math.round(16 * m); i++) {
            var g = el("div", "gel");
            g.style.setProperty("--x", acak(2, 98).toFixed(0) + "%");
            g.style.setProperty("--s", acak(5, 18).toFixed(0) + "px");
            g.style.setProperty("--t", acak(9, 18).toFixed(0) + "s");
            g.style.setProperty("--d", (-acak(0, 18)).toFixed(0) + "s");
            g.style.setProperty("--dx", acak(-30, 30).toFixed(0) + "px");
            host.appendChild(g);
        }
        if (objekTampil()) {
            // plankton bercahaya: titik kecil yang hanyut pelan di arus
            for (i = 0; i < Math.round(22 * m); i++) {
                var pl = el("i", "plankton");
                pl.style.setProperty("--x", acak(2, 98).toFixed(0) + "%");
                pl.style.setProperty("--y", acak(8, 92).toFixed(0) + "%");
                pl.style.setProperty("--s", acak(2, 4.5).toFixed(1) + "px");
                pl.style.setProperty("--t", acak(7, 15).toFixed(0) + "s");
                pl.style.setProperty("--d", (-acak(0, 15)).toFixed(0) + "s");
                pl.style.setProperty("--dx", acak(-50, 50).toFixed(0) + "px");
                host.appendChild(pl);
            }
        }
        return null;
    }

    // ---- Campfire ----
    function api(host, W, H) {
        if (!objekTampil()) return null;
        for (var i = 0; i < Math.round(26 * rapat()); i++) {
            var b = el("div", "bara");
            b.style.setProperty("--x", acak(15, 85).toFixed(0) + "%");
            b.style.setProperty("--s", acak(3, 7).toFixed(0) + "px");
            b.style.setProperty("--t", acak(5, 11).toFixed(1) + "s");
            b.style.setProperty("--d", (-acak(0, 11)).toFixed(1) + "s");
            b.style.setProperty("--dx", acak(-90, 90).toFixed(0) + "px");
            host.appendChild(b);
        }
        return null;
    }

    // ---- Proxima Terra: planet bercincin + bulan + bintang berlapis (paralaks) ----
    function exoplanet(host, W, H) {
        var l = el("div", "lapis"); l.style.setProperty("--f", 7);
        l.innerHTML = '<i class="planet"></i><i class="matahari"></i>' +
            '<i class="bulan" style="--s:' + Math.round(Math.min(W, H) * 0.05) + 'px;--x:' + Math.round(W * 0.58) + 'px;--y:' + Math.round(H * 0.2) + 'px;--t:9s"></i>' +
            '<i class="bulan" style="--s:' + Math.round(Math.min(W, H) * 0.028) + 'px;--x:' + Math.round(W * 0.43) + 'px;--y:' + Math.round(H * 0.34) + 'px;--t:12s"></i>';
        host.appendChild(l);
        return bintangBerlapis(host, W, H, {
            warna: ["#ffffff", "#bff7ec", "#ffe2b0", "#d8f0ff"],
            lapis: [{ f: 9, n: 60, r: 1 }, { f: 20, n: 28, r: 2 }, { f: 34, n: 10, r: 3 }]
        });
    }

    // ---- Event Horizon: lubang hitam. Cakram akresi merah (garis tipis), cincin foton, pelensaan gravitasi ----
    function lubangHitam(host, W, H) {
        var C = kanvas(host, W, H), x = C.x;
        var cx = W * 0.7, cy = H * 0.36, r = Math.max(34, Math.min(W, H) * 0.1), miring = -0.2;
        var bintang = [], butir = [], i;
        for (i = 0; i < Math.round(90 * rapat()); i++) bintang.push({ x: acak(0, W), y: acak(0, H), a: acak(0.15, 0.55), s: acak(0.4, 1.1), p: acak(0, 6.28) });
        for (i = 0; i < Math.round(170 * rapat()); i++) { var rr = acak(1.35, 3.3); butir.push({ a: rr, th: acak(0, 6.28), om: 1.5 / Math.pow(rr, 1.5), s: acak(0.6, 1.8), l: acak(0.3, 1) }); }
        function titik(a, th) { var px = a * Math.cos(th), py = a * 0.26 * Math.sin(th); return [cx + px * Math.cos(miring) - py * Math.sin(miring), cy + px * Math.sin(miring) + py * Math.cos(miring)]; }
        function cincin(a, depan, alfa, lw) {
            x.beginPath();
            for (var k = 0; k <= 60; k++) {
                var th = (depan ? 0 : Math.PI) + k / 60 * Math.PI, p = titik(a * r, th);
                if (k === 0) x.moveTo(p[0], p[1]); else x.lineTo(p[0], p[1]);
            }
            x.strokeStyle = "rgba(255," + Math.round(50 + (3.3 - a) * 40) + ",30," + alfa + ")"; x.lineWidth = lw; x.stroke();
        }
        function gambar(t) {
            x.clearRect(0, 0, W, H);
            x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
            bintang.forEach(function (b) { x.globalAlpha = b.a * (0.7 + 0.3 * Math.sin(t / 900 + b.p)); x.fillStyle = "#ffe9e4"; x.fillRect(b.x, b.y, b.s, b.s); });
            x.globalAlpha = 1;
            var g = x.createRadialGradient(cx, cy, r, cx, cy, r * 4.2);
            g.addColorStop(0, "rgba(255,45,31,.28)"); g.addColorStop(0.35, "rgba(255,45,31,.08)"); g.addColorStop(1, "rgba(255,45,31,0)");
            x.fillStyle = g; x.fillRect(0, 0, W, H);
            x.lineCap = "round"; x.shadowColor = "#ff2d1f"; x.shadowBlur = 8;
            for (var a = 1.4; a <= 3.3; a += 0.19) cincin(a, false, 0.5 - (a - 1.4) * 0.12, 0.8);           // sisi belakang cakram
            // pelensaan: cakram sisi belakang melengkung di atas lubang
            x.beginPath(); x.arc(cx, cy, r * 1.34, Math.PI * 1.06, Math.PI * 1.94); x.strokeStyle = "rgba(255,120,80,.85)"; x.lineWidth = 1.6; x.shadowBlur = 14; x.stroke();
            x.beginPath(); x.arc(cx, cy, r * 1.52, Math.PI * 1.12, Math.PI * 1.88); x.strokeStyle = "rgba(255,45,31,.5)"; x.lineWidth = 1; x.stroke();
            x.beginPath(); x.arc(cx, cy, r * 1.26, Math.PI * 0.2, Math.PI * 0.8); x.strokeStyle = "rgba(255,70,40,.45)"; x.lineWidth = 1; x.stroke();
            // lubang hitam
            x.shadowBlur = 22; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fillStyle = "#000"; x.fill();
            x.shadowBlur = 10; x.strokeStyle = "rgba(255,150,110,.95)"; x.lineWidth = 1.5; x.stroke();
            for (var b2 = 1.4; b2 <= 3.3; b2 += 0.19) cincin(b2, true, 0.75 - (b2 - 1.4) * 0.2, 1);        // sisi depan cakram
            // butir plasma yang berputar (cepat di dalam, lambat di luar), lebih terang di sisi yang mendekat
            x.shadowBlur = 6;
            butir.forEach(function (p) {
                var th = p.th + t / 1000 * p.om * 3, q = titik(p.a * r, th), depan = Math.sin(th) > 0;
                if (!depan && Math.hypot(q[0] - cx, q[1] - cy) < r * 1.05) return;
                var terang = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(th - 3.14)) * p.l;
                x.globalAlpha = terang; x.fillStyle = p.a < 2 ? "#ffd2a8" : "#ff4a30";
                x.beginPath(); x.arc(q[0], q[1], p.s, 0, 6.2832); x.fill();
            });
            x.globalAlpha = 1; x.shadowBlur = 0;
        }
        gambar(0);
        return { update: function (t) { gambar(t); }, diam: true };
    }

    // ---- Wisteria Dusk: dahan + untaian bunga menjuntai (kerucut kuntum) + daun + kunang-kunang ----
    function kunangKunang(host, W, H) {
        var m = rapat(), tinggi = Math.min(300, H * 0.46);
        var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + tinggi, width: W, height: tinggi, preserveAspectRatio: "xMidYMin slice" });
        var defs = svgEl("defs", {});
        var grad = svgEl("linearGradient", { id: "wis-g", x1: 0, y1: 0, x2: 0, y2: 1 });
        [["0", "#d9c9ff"], ["0.55", "#a98cf0"], ["1", "#7a55d8"]].forEach(function (s) { grad.appendChild(svgEl("stop", { offset: s[0], "stop-color": s[1] })); });
        defs.appendChild(grad); svg.appendChild(defs);
        // dahan melengkung di sisi atas
        var dahan = svgEl("path", { d: "M-10 6 C " + W * 0.25 + " 20, " + W * 0.5 + " -2, " + W * 0.75 + " 16 S " + (W + 10) + " 4, " + (W + 10) + " 8", stroke: "#3b2a2a", "stroke-width": 7, fill: "none", "stroke-linecap": "round", opacity: 0.9 });
        svg.appendChild(dahan);
        svg.appendChild(svgEl("path", { d: "M-10 4 C " + W * 0.25 + " 18, " + W * 0.5 + " -4, " + W * 0.75 + " 14 S " + (W + 10) + " 2, " + (W + 10) + " 6", stroke: "#5a4040", "stroke-width": 2, fill: "none", opacity: 0.7 }));
        function yDahan(px) { var t = px / W; return 8 + Math.sin(t * Math.PI * 2.2) * 5; }
        var i, j, k;
        var n = Math.max(6, Math.round(W / 85 * m));
        for (i = 0; i < n; i++) {
            var cxp = (i + acak(0.15, 0.85)) / n * W, top = yDahan(cxp) + 3, pj = acak(0.42, 1) * (tinggi - top - 14);
            var g = svgEl("g", { "class": "ayun" });
            g.style.setProperty("--ox", cxp.toFixed(0) + "px"); g.style.setProperty("--oy", top.toFixed(0) + "px");
            g.style.setProperty("--t", acak(4.5, 8).toFixed(1) + "s"); g.style.setProperty("--d", (-acak(0, 6)).toFixed(1) + "s");
            var lebarMaks = acak(13, 21), baris = Math.round(pj / 6.2);
            // tangkai
            g.appendChild(svgEl("path", { d: "M" + cxp + " " + top + " q" + acak(-3, 3).toFixed(1) + " 12 0 22", stroke: "#4f7a3a", "stroke-width": 1.6, fill: "none" }));
            for (j = 0; j < baris; j++) {
                var u = j / baris, y = top + 18 + j * 6.2;
                var lebar = lebarMaks * Math.pow(1 - u, 0.72) + 1.6;             // kerucut: lebar di atas, runcing di bawah
                var jum = Math.max(1, Math.round(lebar / 3.6));
                for (k = 0; k < jum; k++) {
                    var px = cxp + (jum === 1 ? acak(-1, 1) : (k / (jum - 1) - 0.5) * 2 * lebar) + acak(-1.2, 1.2), py = y + acak(-2, 2);
                    var ukur = 3.1 - u * 1.0;
                    var kk = svgEl("g", { transform: "translate(" + px.toFixed(1) + " " + py.toFixed(1) + ") rotate(" + acak(-25, 25).toFixed(0) + ")", opacity: (0.78 + (1 - u) * 0.2).toFixed(2) });
                    kk.appendChild(svgEl("ellipse", { cx: 0, cy: 0, rx: (ukur * 0.85).toFixed(1), ry: (ukur * 1.25).toFixed(1), fill: "url(#wis-g)" }));
                    kk.appendChild(svgEl("ellipse", { cx: 0, cy: (-ukur * 0.35).toFixed(1), rx: (ukur * 0.5).toFixed(1), ry: (ukur * 0.55).toFixed(1), fill: u < 0.5 ? "#f4ecff" : "#e6d9ff", opacity: 0.85 }));
                    g.appendChild(kk);
                }
            }
            svg.appendChild(g);
            // daun di pangkal
            if (Math.random() < 0.8) {
                var d = svgEl("ellipse", { cx: (cxp + acak(8, 18)).toFixed(1), cy: (top + acak(0, 6)).toFixed(1), rx: 9, ry: 3, fill: "#5f9a4c", opacity: 0.8, transform: "rotate(" + acak(-30, 20).toFixed(0) + " " + cxp.toFixed(0) + " " + top.toFixed(0) + ")" });
                svg.appendChild(d);
            }
        }
        host.appendChild(svg);
        var jml = Math.round(28 * m);
        for (i = 0; i < jml; i++) {
            var kn = el("i", "kunang");
            kn.style.setProperty("--x", acak(3, 97).toFixed(1) + "%"); kn.style.setProperty("--y", acak(22, 94).toFixed(1) + "%");
            kn.style.setProperty("--s", acak(3, 6).toFixed(1) + "px"); kn.style.setProperty("--t", acak(10, 22).toFixed(1) + "s");
            kn.style.setProperty("--k", acak(2, 4.5).toFixed(1) + "s"); kn.style.setProperty("--d", (-acak(0, 14)).toFixed(1) + "s");
            kn.style.setProperty("--dx", acak(-80, 80).toFixed(0) + "px"); kn.style.setProperty("--dy", acak(-70, 40).toFixed(0) + "px");
            host.appendChild(kn);
        }
        return null;
    }

    // ---- Kepler Azure: cincin orbit + inti bercahaya + bintang putih-biru (paralaks) ----
    function orbit(host, W, H) {
        var cx = W * 0.76, cy = H * 0.3, svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H });
        var l = el("div", "lapis"); l.style.setProperty("--f", 6);
        var i, rs = [54, 92, 140, 196, 262, 340];
        rs.forEach(function (r, idx) {
            var g = svgEl("g", { "class": "orb", style: "transform-origin:" + cx + "px " + cy + "px;--t:" + (40 + idx * 22) + "s;--arah:" + (idx % 2 ? -1 : 1) });
            g.appendChild(svgEl("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: idx % 2 ? "#6fb0ff" : "#ffffff", "stroke-opacity": 0.28 - idx * 0.025, "stroke-width": 1, "stroke-dasharray": idx % 3 === 0 ? "2 7" : idx % 3 === 1 ? "30 12 4 12" : "none" }));
            var ang = acak(0, 6.28);
            g.appendChild(svgEl("circle", { cx: (cx + r * Math.cos(ang)).toFixed(1), cy: (cy + r * Math.sin(ang)).toFixed(1), r: 3 + (idx % 2), fill: "#bfe0ff" }));
            svg.appendChild(g);
        });
        svg.appendChild(svgEl("circle", { cx: cx, cy: cy, r: 22, fill: "url(#orb-inti)" }));
        var defs = svgEl("defs", {}), rg = svgEl("radialGradient", { id: "orb-inti" });
        [["0", "#ffffff"], ["0.4", "#8fc4ff"], ["1", "rgba(61,139,255,0)"]].forEach(function (s) { rg.appendChild(svgEl("stop", { offset: s[0], "stop-color": s[1] })); });
        defs.appendChild(rg); svg.insertBefore(defs, svg.firstChild);
        l.appendChild(svg); host.appendChild(l);
        host.appendChild(el("div", "pindai"));
        return bintangBerlapis(host, W, H, {
            warna: ["#ffffff", "#bcd9ff", "#8fc4ff", "#e8f2ff"],
            lapis: [{ f: 9, n: 50, r: 1 }, { f: 22, n: 22, r: 2 }, { f: 36, n: 8, r: 3 }]
        });
    }

    // ---- Boomerang Nebula: dua cuping dingin (bentuk dasi kupu-kupu), filamen es, serpih beku ----
    function boomerang(host, W, H) {
        var cx = W * 0.58, cy = H * 0.42, u = Math.min(W, H) * 0.34;
        var l = el("div", "lapis"); l.style.setProperty("--f", 5);
        var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H });
        var defs = svgEl("defs", {}), g1 = svgEl("linearGradient", { id: "bm-a", x1: 0, y1: 0, x2: 1, y2: 0 });
        [["0", "rgba(160,225,255,0)"], ["0.55", "rgba(150,220,255,.5)"], ["1", "rgba(240,252,255,.92)"]].forEach(function (s) { g1.appendChild(svgEl("stop", { offset: s[0], "stop-color": s[1] })); });
        defs.appendChild(g1); svg.appendChild(defs);
        function cuping(arah, pjg, lbr, alfa) {   // kerucut dari pinggang (cx,cy) melebar ke ujung
            var x1 = cx + arah * pjg, d = "M" + cx + " " + (cy - 5) + " C " + (cx + arah * pjg * 0.4) + " " + (cy - lbr * 0.4) + ", " + (cx + arah * pjg * 0.8) + " " + (cy - lbr) + ", " + x1 + " " + (cy - lbr * 0.9) +
                " Q " + (x1 + arah * pjg * 0.1) + " " + cy + " " + x1 + " " + (cy + lbr * 0.9) + " C " + (cx + arah * pjg * 0.8) + " " + (cy + lbr) + ", " + (cx + arah * pjg * 0.4) + " " + (cy + lbr * 0.4) + ", " + cx + " " + (cy + 5) + " Z";
            var p = svgEl("path", { d: d, fill: "url(#bm-" + (arah > 0 ? "a" : "b") + ")", opacity: alfa });
            return p;
        }
        var g2 = svgEl("linearGradient", { id: "bm-b", x1: 1, y1: 0, x2: 0, y2: 0 });
        [["0", "rgba(160,225,255,0)"], ["0.55", "rgba(150,220,255,.5)"], ["1", "rgba(240,252,255,.92)"]].forEach(function (s) { g2.appendChild(svgEl("stop", { offset: s[0], "stop-color": s[1] })); });
        defs.appendChild(g2);
        var kel = svgEl("g", { "class": "bm-lobus", style: "transform-origin:" + cx + "px " + cy + "px;transform:rotate(-18deg)" });
        kel.appendChild(cuping(1, u * 1.5, u * 0.62, 0.55)); kel.appendChild(cuping(-1, u * 1.5, u * 0.62, 0.55));
        kel.appendChild(cuping(1, u * 1.15, u * 0.4, 0.5)); kel.appendChild(cuping(-1, u * 1.15, u * 0.4, 0.5));
        // filamen es
        for (var i = 0; i < 14; i++) {
            var a = i % 2 ? 1 : -1, yy = acak(-0.5, 0.5) * u * 0.8, p = svgEl("path", { d: "M" + cx + " " + cy + " Q " + (cx + a * u * 0.8) + " " + (cy + yy * 0.6) + " " + (cx + a * u * acak(1.1, 1.5)) + " " + (cy + yy), stroke: "#e8f8ff", "stroke-width": 0.6, "stroke-opacity": acak(0.15, 0.4).toFixed(2), fill: "none" });
            kel.appendChild(p);
        }
        kel.appendChild(svgEl("circle", { cx: cx, cy: cy, r: 5, fill: "#ffffff", opacity: 0.95 }));
        svg.appendChild(kel); l.appendChild(svg); host.appendChild(l);
        return bintangBerlapis(host, W, H, {
            warna: ["#ffffff", "#d6f4ff", "#a8e4ff", "#ffffff"],
            lapis: [{ f: 8, n: 60, r: 1 }, { f: 18, n: 26, r: 2 }]
        });
    }

    // ---- Winter Pastel (dan Night): salju turun pelan di area chat ----
    function saljuTurun(host, W, H) {
        var jml = Math.max(18, Math.round(W * H / 14000 * rapat())), i, e;
        for (i = 0; i < jml; i++) {
            e = el("i", "saljuh");
            e.style.setProperty("--x", acak(0, 100).toFixed(1) + "%");
            e.style.setProperty("--y", acak(4, 92).toFixed(0) + "%");
            e.style.setProperty("--s", acak(3, 8).toFixed(1) + "px");
            e.style.setProperty("--o", acak(0.45, 0.95).toFixed(2));
            e.style.setProperty("--t", acak(9, 20).toFixed(1) + "s");
            e.style.setProperty("--d", (-acak(0, 20)).toFixed(1) + "s");
            e.style.setProperty("--dx", acak(-50, 50).toFixed(0) + "px");
            host.appendChild(e);
        }
        return null;
    }

    // ---- Midnight Burst: kembang api (roket naik, meledak, partikel jatuh pelan) ----
    function kembangApi(host, W, H) {
        if (!objekTampil()) return null;
        var cv = kanvas(host, W, H), x = cv.x;
        var roket = [], percik = [], tunggu = 0.4;
        var WARNA = ["#ffc857", "#ff5d8f", "#5ee7ff", "#b794ff", "#9dffb0", "#ffffff"];
        function luncur() {
            roket.push({ x: acak(0.12, 0.88) * W, y: H + 8, vy: -acak(H * 0.5, H * 0.75), puncak: acak(0.16, 0.5) * H, w: pilih(WARNA) });
        }
        function meledak(x0, y0, w) {
            var n = Math.round(48 * rapat()), a, v, bunga = Math.random() < 0.4, i;
            var w2 = Math.random() < 0.5 ? pilih(WARNA) : w;
            for (i = 0; i < n; i++) {
                a = (Math.PI * 2 * i) / n + acak(-0.05, 0.05);
                v = acak(70, 150) * (bunga ? 0.55 + 0.45 * Math.abs(Math.sin(a * 3)) : 1);
                percik.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: acak(0.55, 1.05), w: i % 5 === 0 ? w2 : w });
            }
        }
        function langkah(dt) {
            var i, r, p;
            for (i = roket.length - 1; i >= 0; i--) {
                r = roket[i];
                r.y += r.vy * dt; r.vy *= 0.992;
                if (r.y <= r.puncak || r.vy > -40) { meledak(r.x, r.y, r.w); roket.splice(i, 1); }
            }
            for (i = percik.length - 1; i >= 0; i--) {
                p = percik[i];
                p.vy += 70 * dt; p.vx *= 0.985; p.vy *= 0.985;
                p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt / p.d;
                if (p.l <= 0) percik.splice(i, 1);
            }
        }
        function gambar(pudar) {
            var i, r, p;
            x.globalCompositeOperation = "destination-out";
            x.fillStyle = pudar ? "rgba(0,0,0,0.13)" : "rgba(0,0,0,1)";
            x.fillRect(0, 0, W, H);
            x.globalCompositeOperation = "lighter";
            for (i = 0; i < roket.length; i++) {
                r = roket[i];
                x.fillStyle = r.w; x.globalAlpha = 0.9;
                x.beginPath(); x.arc(r.x, r.y, 1.8, 0, 6.2832); x.fill();
            }
            for (i = 0; i < percik.length; i++) {
                p = percik[i];
                x.fillStyle = p.w; x.globalAlpha = Math.max(0, p.l);
                x.beginPath(); x.arc(p.x, p.y, 1.6 + 2.2 * p.l, 0, 6.2832); x.fill();
            }
            x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
        }
        return {
            update: function (t, dt, diam) {
                var i;
                if (diam) {   // mode ringan: satu frame diam
                    for (i = 0; i < 3; i++) meledak(acak(0.2, 0.8) * W, acak(0.15, 0.45) * H, pilih(WARNA));
                    langkah(0.45);
                    gambar(false);
                    return;
                }
                tunggu -= dt;
                if (tunggu <= 0) { luncur(); tunggu = acak(0.9, 2.2) / kec(); }
                langkah(dt);
                gambar(true);
            },
            resik: function () { roket.length = 0; percik.length = 0; }
        };
    }

    var PEMBANGUN = { kembangapi: kembangApi, saljuturun: saljuTurun, nebula: nebula, stardust: stardust, lavender: lavender, sunflower: bunMatahari, lotus: lotus, hujan: hujan, laut: laut, api: api, exoplanet: exoplanet, lubanghitam: lubangHitam, kunang: kunangKunang, orbit: orbit, boomerang: boomerang };

    function hentikan() {
        if (latar) {
            if (latar.obj && latar.obj.resik) latar.obj.resik();
            if (latar.host.parentNode) latar.host.parentNode.removeChild(latar.host);
        }
        latar = null; lotusApi = null;
        room.style.removeProperty("--px"); room.style.removeProperty("--py"); room.style.removeProperty("--sc");
    }

    function sinkron() {
        var d = def();
        var jenis = d && d.latar, md = mode();
        var W = room.clientWidth, H = room.clientHeight;
        var kunci = [jenis, md, attr("objek"), attr("rapat"), attr("hujan"), Math.round(W / 40), Math.round(H / 40)].join("|");
        if (kunci === kunciLatar) return;
        kunciLatar = kunci;
        hentikan();
        if (!jenis || md === "polos" || !PEMBANGUN[jenis] || W < 50 || H < 50) return;
        var host = el("div", "latar-hidup");
        host.setAttribute("data-jenis", jenis);
        host.setAttribute("aria-hidden", "true");
        room.insertBefore(host, room.firstChild);
        var obj = PEMBANGUN[jenis](host, W, H) || null;
        latar = { host: host, obj: obj };
        if (obj && md === "ringan") obj.update(0, 0, true);   // satu frame diam
    }

    // satu loop rAF untuk semua latar
    var tLalu = 0;
    function tick(t) {
        requestAnimationFrame(tick);
        if (document.hidden || !latar || !latar.obj || mode() !== "penuh") { tLalu = t; return; }
        var dt = Math.min(0.05, (t - tLalu) / 1000); tLalu = t;
        latar.obj.update(t, dt, false);
    }
    requestAnimationFrame(tick);

    new MutationObserver(sinkron).observe(html, { attributes: true, attributeFilter: ["data-theme", "data-hiasan", "data-objek", "data-rapat", "data-hujan"] });
    if (window.ResizeObserver) { var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(sinkron, 200); }).observe(room); }
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(sinkron, 200); });
    sinkron();
    setTimeout(sinkron, 400);   // ukuran ruang bisa baru stabil setelah render awal

    // paralaks: kursor + gulir
    document.addEventListener("mousemove", function (e) {
        if (!latar || latar.host.getAttribute("data-jenis").search(/nebula|stardust|exoplanet|orbit|boomerang/) < 0) return;
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    room.addEventListener("scroll", function (e) {
        var t = e.target;
        if (t && typeof t.scrollTop === "number") scrollY = t.scrollTop;
    }, true);

    // =====================================================================
    // Efek kirim
    // =====================================================================
    function buatEfek(jenis, baris) {
        var w = el("div", "efek-kirim");
        w.setAttribute("aria-hidden", "true");
        var i, e;

        if (jenis === "air") {
            if (lotusApi) { var b = baris && baris.querySelector(".chat-bubble"); if (b) lotusApi.jatuh(b); }
            return;
        } else if (jenis === "bintang") {
            for (i = 0; i < 3; i++) {
                e = el("i", "bintang");
                e.style.setProperty("--x", acak(45, 92).toFixed(0) + "%");
                e.style.setProperty("--y", acak(2, 28).toFixed(0) + "%");
                e.style.setProperty("--len", acak(90, 150).toFixed(0) + "px");
                e.style.setProperty("--dur", acak(0.8, 1.2).toFixed(2) + "s");
                e.style.setProperty("--d", (i * 0.18).toFixed(2) + "s");
                w.appendChild(e);
            }
        } else if (jenis === "riak") {
            for (i = 0; i < 3; i++) { e = el("i", "riak"); e.style.setProperty("--d", (i * 0.28) + "s"); w.appendChild(e); }
        } else if (jenis === "kelopak") {
            for (i = 0; i < 12; i++) {
                e = el("i", "kelopak");
                e.style.setProperty("--x", acak(5, 95).toFixed(0) + "%");
                e.style.setProperty("--dx", acak(-60, 60).toFixed(0) + "px");
                e.style.setProperty("--r", acak(180, 540).toFixed(0) + "deg");
                e.style.setProperty("--d", acak(0, 0.7).toFixed(2) + "s"); w.appendChild(e);
            }
        } else if (jenis === "kembangapi") {
            var WR = ["#ffc857", "#ff5d8f", "#5ee7ff", "#b794ff", "#9dffb0"], b, k, ang, rad, warna;
            for (b = 0; b < 2; b++) {
                var cx = acak(55, 90), cy = acak(10, 45);
                warna = pilih(WR);
                for (k = 0; k < 14; k++) {
                    ang = (Math.PI * 2 * k) / 14; rad = acak(40, 85);
                    e = el("i", "kapercik");
                    e.style.setProperty("--cx", cx.toFixed(0) + "%"); e.style.setProperty("--cy", cy.toFixed(0) + "%");
                    e.style.setProperty("--dx", (Math.cos(ang) * rad).toFixed(0) + "px");
                    e.style.setProperty("--dy", (Math.sin(ang) * rad).toFixed(0) + "px");
                    e.style.setProperty("--c", warna); e.style.setProperty("--d", (b * 0.22).toFixed(2) + "s");
                    w.appendChild(e);
                }
            }
        } else if (jenis === "salju") {
            for (i = 0; i < 16; i++) {
                e = el("i", "salju");
                e.style.setProperty("--x", acak(10, 95).toFixed(0) + "%");
                e.style.setProperty("--s", acak(3, 8).toFixed(0) + "px");
                e.style.setProperty("--dx", acak(-50, 50).toFixed(0) + "px");
                e.style.setProperty("--d", acak(0, 0.8).toFixed(2) + "s"); w.appendChild(e);
            }
        } else if (jenis === "kunang") {
            for (i = 0; i < 9; i++) {
                e = el("i", "kunang-efek");
                e.style.setProperty("--ox", (-acak(0, 90)).toFixed(0) + "px");
                e.style.setProperty("--dx", acak(-70, 40).toFixed(0) + "px");
                e.style.setProperty("--d", acak(0, 0.7).toFixed(2) + "s"); w.appendChild(e);
            }
        } else if (jenis === "kilat") {
            w.appendChild(el("i", "kilat"));
        } else if (jenis === "konfeti") {
            for (i = 0; i < 18; i++) {
                e = el("i", "konfeti");
                e.style.setProperty("--dx", acak(-260, -20).toFixed(0) + "px");
                e.style.setProperty("--dy", acak(-280, -40).toFixed(0) + "px");
                e.style.setProperty("--r", acak(-300, 300).toFixed(0) + "deg"); w.appendChild(e);
            }
        } else if (jenis === "gelembung") {
            for (i = 0; i < 9; i++) {
                e = el("i", "gel-efek");
                e.style.setProperty("--s", acak(6, 20).toFixed(0) + "px");
                e.style.setProperty("--dx", acak(-70, 30).toFixed(0) + "px");
                e.style.setProperty("--d", acak(0, 0.5).toFixed(2) + "s"); w.appendChild(e);
            }
        } else if (jenis === "percikan") {
            for (i = 0; i < 16; i++) {
                e = el("i", "percik");
                e.style.setProperty("--dx", acak(-140, 30).toFixed(0) + "px");
                e.style.setProperty("--dy", acak(-250, -60).toFixed(0) + "px");
                e.style.animationDelay = acak(0, 0.2).toFixed(2) + "s"; w.appendChild(e);
            }
        } else {
            return;
        }
        room.appendChild(w);
        setTimeout(function () { w.remove(); }, 3200);
    }

    // Pesan terkirim = satu baris "kirim" baru muncul di akhir daftar pada chat yang sama
    var sebelumnya = 0;
    if (daftar) {
        new MutationObserver(function () {
            var baris = daftar.querySelectorAll(".message-row, .grup-pesan-baris");
            var n = baris.length, akhir = baris[n - 1];
            if (sebelumnya > 0 && n === sebelumnya + 1 && akhir) {
                var d = def();
                if (d && mode() === "penuh" && attr("efek", "nyala") !== "mati" && room.clientWidth > 0) {
                    // lotus: semua pesan baru (kirim & terima) jatuh ke air
                    if (d.efek === "air") buatEfek("air", akhir);
                    else if (d.efek && (akhir.classList.contains("kirim") || akhir.classList.contains("sendiri"))) buatEfek(d.efek, akhir);
                }
            }
            sebelumnya = n;
        }).observe(daftar, { childList: true });
    }

    // ---------- Sunflower: matahari sederhana mengikuti jam ----------
    function posisiMatahari() {
        var d = new Date(), jam = d.getHours() + d.getMinutes() / 60;
        var t = (jam - 6) / 12, x, y;
        if (t < 0 || t > 1) { x = 50; y = 125; }
        else { x = 10 + 80 * t; y = 60 - 52 * Math.sin(Math.PI * t); }
        room.style.setProperty("--mt-x", x.toFixed(1) + "%");
        room.style.setProperty("--mt-y", y.toFixed(1) + "%");
    }
    posisiMatahari();
    setInterval(function () { posisiMatahari(); condongkan(); }, 60000);

    // ---------- boot Terminal ----------
    var temaTerakhir = html.getAttribute("data-theme");
    if (!pertama) return;
    document.addEventListener("ngumpul:tema-berubah", function (e) {
        var t = e.detail && e.detail.tema;
        if (t === "terminal" && temaTerakhir !== "terminal" && mode() === "penuh") {
            html.classList.remove("efek-boot");
            void html.offsetWidth;
            html.classList.add("efek-boot");
            setTimeout(function () { html.classList.remove("efek-boot"); }, 1000);
        }
        temaTerakhir = t;
    });
    }

    var kamar = [["panel-chat-aktif", "box-list-pesan"], ["ruang-channel-grup", "ruang-messages"], ["ruang-call", null]];
    kamar.forEach(function (k, n) {
        var r = document.getElementById(k[0]);
        if (r) pasang(r, document.getElementById(k[1]), n === 0);
    });
})();
