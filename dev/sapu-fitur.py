import sys, json
from playwright.sync_api import sync_playwright
temuan=[]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':800}); pg=ctx.new_page()
    errs=[]
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)[:200]))
    pg.on('console', lambda m: errs.append('CONSOLE '+m.text[:200]) if m.type=='error' else None)
    pg.on('dialog', lambda d: d.accept())
    def langkah(nama, fn):
        n0=len(errs)
        try: fn()
        except Exception as e: temuan.append(f'[{nama}] EXCEPTION {str(e)[:160]}')
        pg.wait_for_timeout(500)
        baru=errs[n0:]
        print(('OK    ' if not baru else 'ERROR ')+nama, ' | '.join(baru)[:200])
        for x in baru: temuan.append(f'[{nama}] {x}')
    pg.goto('http://localhost:5173/pages/auth/login.html?api=tiruan')
    pg.evaluate("sessionStorage.setItem('ngumpul_auth', JSON.stringify({token:'token-uji'}))")
    pg.goto('http://localhost:5173/pages/dashboard/dashboard.html'); pg.wait_for_timeout(1800)
    langkah('buka chat lina', lambda: pg.click('.chat-card'))
    def kirim():
        pg.fill('#panel-chat-aktif .chat-input-field', 'tes pesan dari sapu')
        pg.keyboard.press('Enter'); pg.wait_for_timeout(2600)
        assert 'tes pesan dari sapu' in pg.inner_text('.messages-container'), 'pesan tidak muncul'
        assert pg.locator('.chat-bubble.terima').count()>=3, 'balasan otomatis tidak masuk'
    langkah('kirim pesan + balasan otomatis WS', kirim)
    langkah('menu titik tiga chat', lambda: (pg.click('#trigger-menu-utama'), pg.click('[data-fitur="cari-semua"]'), pg.wait_for_timeout(300), pg.keyboard.press('Escape')))
    langkah('tab grup', lambda: pg.click('#tab-grup'))
    def grup():
        pg.click('.grup-baris, [class*="grup-baris"]'); pg.wait_for_timeout(1200)
    langkah('buka grup Kelas PBP', grup)
    pg.screenshot(path='/home/claude/shots/sapu-grup.png')
    langkah('tab telepon', lambda: pg.click('#tab-telepon'))
    pg.screenshot(path='/home/claude/shots/sapu-telepon.png')
    langkah('tab teman', lambda: pg.click('#tab-teman'))
    pg.screenshot(path='/home/claude/shots/sapu-teman.png')
    langkah('terima permintaan teman', lambda: pg.click('text=Terima'))
    for fitur in ['chat','privasi','notifikasi','penyimpanan','bantuan','tema','akun']:
        def setelan(f=fitur):
            if not pg.locator('#panel-layer-setelan').is_visible(): pg.click('#rail-setelan')
            while pg.evaluate("document.querySelector('#panel-layer-setelan').dataset.kedalaman")!='0': pg.click('#btn-kembali-ke-chat'); pg.wait_for_timeout(200)
            if f=='akun':
                return
            pg.screenshot(path='/home/claude/shots/sapu-pra-'+f+'.png'); pg.click(f'.settings-row-item[data-fitur="{f}"]', timeout=4000); pg.wait_for_timeout(900)
            pg.screenshot(path=f'/home/claude/shots/sapu-set-{f}.png')
        langkah('setelan '+fitur, setelan)
    for t in ['dark','light','pastelparty']:
        langkah('ganti tema '+t, lambda t=t: (pg.evaluate(f"NgumpulTheme.setTheme('{t}')"), pg.wait_for_timeout(300)))
    b.close()
print('\nTEMUAN:', json.dumps(temuan,indent=1,ensure_ascii=False) if temuan else 'tidak ada')
