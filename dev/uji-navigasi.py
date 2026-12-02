import sys
from playwright.sync_api import sync_playwright
hasil=[]
def cek(nama, kondisi, info=''):
    hasil.append((nama, bool(kondisi), info)); print(('LULUS ' if kondisi else 'GAGAL ')+nama, info)

def login(ctx):
    pg = ctx.new_page()
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text[:160]) if m.type=='error' else None)
    pg.goto('http://localhost:5173/pages/auth/login.html?api=tiruan')
    pg.evaluate("sessionStorage.setItem('ngumpul_auth', JSON.stringify({token:'token-uji'}))")
    return pg, errs

with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- HP
    ctx = b.new_context(viewport={'width':390,'height':800}, has_touch=True, is_mobile=True)
    pg, errs = login(ctx)
    pg.goto('http://localhost:5173/pages/dashboard/dashboard.html'); pg.wait_for_timeout(1500)
    lap = lambda: pg.evaluate("document.querySelector('.dashboard-container').dataset.lapisan")
    cek('HP: awal tanpa lapisan', lap()=='' , repr(lap()))
    cek('HP: bilah bawah tampil', pg.is_visible('#rail-nav'))
    pg.click('.chat-card'); pg.wait_for_timeout(500)
    cek('HP: ruang chat = lapisan ruang', lap()=='ruang', lap())
    cek('HP: bilah bawah tersembunyi di ruang', not pg.is_visible('#rail-nav'))
    pg.go_back(); pg.wait_for_timeout(500)
    cek('HP: Back menutup ruang chat', lap()=='' and pg.is_visible('.chat-card'), lap())
    pg.click('#rail-setelan'); pg.wait_for_timeout(400)
    cek('HP: Pengaturan terbuka', lap()=='setelan')
    pg.click('[data-fitur="tema"]'); pg.wait_for_timeout(400)
    cek('HP: halaman Tema terbuka', pg.inner_text('#judul-panel-setelan').startswith('Tema'), pg.inner_text('#judul-panel-setelan'))
    pg.go_back(); pg.wait_for_timeout(400)
    cek('HP: Back dari Tema ke daftar Pengaturan', pg.inner_text('#judul-panel-setelan')=='Pengaturan' and lap()=='setelan', pg.inner_text('#judul-panel-setelan'))
    pg.go_back(); pg.wait_for_timeout(400)
    cek('HP: Back kedua menutup Pengaturan', lap()=='', lap())
    # halaman dinamis: Privasi
    pg.click('#rail-setelan'); pg.wait_for_timeout(300)
    pg.click('[data-fitur="privasi"]'); pg.wait_for_timeout(900)
    cek('HP: Privasi jadi halaman (bukan dialog)', pg.inner_text('#judul-panel-setelan')=='Privasi' and pg.locator('dialog[open]').count()==0, pg.inner_text('#judul-panel-setelan'))
    pg.click('#btn-kembali-ke-chat'); pg.wait_for_timeout(300)
    cek('HP: panah kembali dari Privasi', pg.inner_text('#judul-panel-setelan')=='Pengaturan')
    pg.click('#btn-kembali-ke-chat'); pg.wait_for_timeout(500)
    cek('HP: panah kembali menutup Pengaturan & riwayat sinkron', lap()=='', lap())
    # geser tab: CDP touch
    cdp = ctx.new_cdp_session(pg)
    def geser(x1,y1,x2,y2):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y1}]})
        for i in range(1,6):
            cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*i/5,'y':y1+(y2-y1)*i/5}]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        pg.wait_for_timeout(500)
    geser(300,400,60,405)
    cek('HP: geser kiri pindah ke tab Grup', pg.evaluate("document.querySelector('.rail-nav .tab.aktif').id")=='tab-grup', pg.evaluate("document.querySelector('.rail-nav .tab.aktif').id"))
    geser(60,400,300,405)
    cek('HP: geser kanan kembali ke Chat', pg.evaluate("document.querySelector('.rail-nav .tab.aktif').id")=='tab-chat')
    pg.click('.chat-card'); pg.wait_for_timeout(500)
    geser(6,400,200,410)
    cek('HP: geser dari tepi kiri menutup ruang chat', lap()=='', lap())
    cek('HP: tanpa error konsol', not errs, '; '.join(errs[:3]))
    ctx.close()
    # ---------- desktop
    ctx = b.new_context(viewport={'width':1280,'height':800})
    pg, errs = login(ctx)
    pg.goto('http://localhost:5173/pages/dashboard/dashboard.html'); pg.wait_for_timeout(1500)
    w0 = pg.evaluate("document.getElementById('panel-sisi-kiri').getBoundingClientRect().width")
    pg.click('#rail-lipat'); pg.wait_for_timeout(500)
    w1 = pg.evaluate("document.getElementById('panel-sisi-kiri').getBoundingClientRect().width")
    cek('Desktop: daftar bisa disembunyikan', w1 < 5 and w0 > 250, f'{w0:.0f} -> {w1:.0f}')
    pg.keyboard.press('Control+b'); pg.wait_for_timeout(500)
    w2 = pg.evaluate("document.getElementById('panel-sisi-kiri').getBoundingClientRect().width")
    cek('Desktop: Ctrl+B menampilkan lagi', w2 > 250, f'{w2:.0f}')
    # seret pemisah
    box = pg.locator('#pemisah-panel').bounding_box()
    pg.mouse.move(box['x']+1, 300); pg.mouse.down(); pg.mouse.move(box['x']+121, 300, steps=6); pg.mouse.up(); pg.wait_for_timeout(400)
    w3 = pg.evaluate("document.getElementById('panel-sisi-kiri').getBoundingClientRect().width")
    cek('Desktop: seret pemisah ubah lebar', w3 > w2 + 80, f'{w2:.0f} -> {w3:.0f}')
    pg.reload(); pg.wait_for_timeout(1500)
    w4 = pg.evaluate("document.getElementById('panel-sisi-kiri').getBoundingClientRect().width")
    cek('Desktop: lebar tersimpan setelah reload', abs(w4-w3) < 3, f'{w4:.0f}')
    # menu titik tiga
    pg.click('#trigger-menu-utama'); pg.wait_for_timeout(200)
    cek('Desktop: menu titik tiga punya Cari semua & Daftar blokir', pg.locator('[data-fitur="cari-semua"]').is_visible() and pg.locator('[data-fitur="daftar-blokir"]').is_visible())
    pg.click('[data-fitur="daftar-blokir"]'); pg.wait_for_timeout(600)
    cek('Desktop: Daftar blokir terbuka dari menu', pg.locator('dialog[open]').count()==1)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    cek('Desktop: tidak ada kotak Arsip/Cari/Blokir di daftar', not pg.locator('#btn-arsip-dm').is_visible())
    cek('Desktop: tanpa error konsol', not errs, '; '.join(errs[:3]))
    b.close()
g=[h for h in hasil if not h[1]]
print(f'\n{len(hasil)-len(g)}/{len(hasil)} lulus')
sys.exit(1 if g else 0)
