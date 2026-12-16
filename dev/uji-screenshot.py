"""Ambil screenshot dashboard, papan gambar, dan pratinjau tema, plus cek error JS.
Syarat: API tiruan (port 3000) dan web statis (port 5173) sudah jalan (dev/jalankan.bat).
Pasang sekali: pip install playwright  lalu  python -m playwright install chromium
Hasil ada di dev/hasil/."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:5173"
OUT = os.path.join(os.path.dirname(__file__), "hasil")
os.makedirs(OUT, exist_ok=True)
TEMA = ["keplerazure", "gameboy"]

with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_context(viewport={"width": 1280, "height": 800}).new_page()
    errs = []
    p.on("pageerror", lambda e: errs.append(str(e)))
    p.goto(BASE + "/pages/auth/login.html")
    p.fill("#login-email", "uji@ngumpul.test")
    p.fill("#login-sandi", "sandi12345")
    p.click("#btn-masuk")
    p.wait_for_url("**/dashboard*", timeout=15000)
    p.wait_for_selector(".chat-card", timeout=15000)
    p.wait_for_timeout(1500)
    p.screenshot(path=os.path.join(OUT, "dashboard.png"))

    # papan gambar
    uid = p.evaluate("String(userAktif.id)")
    pid = "uji-papan"
    p.evaluate("""([u,i]) => localStorage.setItem('ngumpul_papan_'+i, JSON.stringify({id:i,nama:'Uji',latar:'putih',jenis:'grup',pembuat:u,peserta:[u],akses:{mode:'semua',ids:[]},rev:1}))""", [uid, pid])
    p.evaluate("id => NgumpulPapan.buka(id)", pid)
    p.wait_for_selector("#papan-gambar:not([hidden])")
    p.wait_for_timeout(600)
    p.screenshot(path=os.path.join(OUT, "papan.png"))
    p.evaluate("() => NgumpulPapan.tutup && NgumpulPapan.tutup()")

    # pratinjau tema premium
    p.evaluate("() => { bukaSetelan(); NgumpulSetelanNav.buka('tema'); }")
    p.wait_for_timeout(800)
    p.evaluate("() => document.querySelectorAll('details.tema-pack').forEach(d => d.open = true)")
    for t in TEMA:
        p.evaluate("i => document.querySelector('[data-set-theme=\"'+i+'\"]').click()", t)
        p.wait_for_selector(".tema-coba-kartu", timeout=3000)
        p.wait_for_timeout(1500)
        p.screenshot(path=os.path.join(OUT, "tema-" + t + ".png"))
        p.click(".tema-coba-tbl:not(.utama)")
    b.close()

print("Error JS:", errs if errs else "tidak ada")
print("Screenshot di", OUT)
sys.exit(1 if errs else 0)
