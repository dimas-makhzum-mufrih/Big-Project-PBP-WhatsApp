"""Membuat assets/css/tema/tema-baru.css dari gen/baru.in (+ palet) lalu menambah varian ruang grup (alias.py).
Jalankan dari folder gen/:  python build_baru.py"""
import re, sys
sys.argv = ['x']
from pal import block
import alias
P = {
 'proxima': ('dark','#06121a','#0c1f2b','#e8fbf6','#8fb8b8','#17394a','#2ee6c8','#1fc4aa','#0f2f3a','#6ff2da','#0f2a38','#04211c','#0b2a38','#e8fbf6','#14594f','#0c1f2b','#e8fbf6','#07151d','#031016','--grad-header:linear-gradient(110deg,#0b3a4a,#1a8f8a 55%,#ffb454);'),
 'horizon': ('dark','#000000','#0a0405','#f3e9e7','#a88c88','#3a0d0b','#ff2d1f','#d91f14','#1c0505','#ff6a55','#120606','#1a0000','#000000','#ffe7e3','#240606','#0a0505','#ffeae6','#000000','#000000','--grad-header:linear-gradient(90deg,#000,#1a0505 70%,#3a0a07);'),
 'wisteria': ('dark','#120d24','#1c1536','#f1eaff','#b2a3d6','#2f2459','#b69cff','#9b7fe8','#261c4a','#cdbaff','#231a45','#140c2b','#3a2a7a','#f6f0ff','#4a3790','#1c1536','#f1eaff','#100b20','#08051a','--grad-header:linear-gradient(110deg,#3a2a7a,#7a5ad0 60%,#b69cff);'),
 'kepler': ('dark','#040b1a','#0a1730','#eaf3ff','#8fa8cc','#14305a','#3d8bff','#2a6fe0','#0d2247','#8fc0ff','#0c1c3a','#ffffff','#0a1f4a','#ffffff','#1747a8','#0a1730','#eaf3ff','#050d1f','#02060f','--grad-header:linear-gradient(110deg,#0a1f4a,#1747a8 60%,#6fb0ff);'),
 'boomerang': ('dark','#050f1c','#0b2036','#f0f9ff','#9fc2d9','#174263','#7fdcff','#4fc3f0','#0e2e4a','#b8ecff','#0c283f','#02202e','#0d3556','#f0f9ff','#1a6a96','#0b2036','#f0f9ff','#061424','#030b14','--grad-header:linear-gradient(110deg,#0d3556,#2b8fc0 60%,#d6f4ff);'),
 'liquidglass': ('light','#e9eefc','#f6f8ff','#1d2440','#6a7396','#d5ddf5','#5b7cff','#4561e6','#e1e8ff','#3a55d6','#eef2ff','#ffffff','#5b7cff','#ffffff','#dfe6ff','#ffffff','#1d2440','#e6ecfb','#1d2440','--grad-header:linear-gradient(110deg,#6b8bff,#a07bff 55%,#ff8fd0);'),
}
cab = "/* HASIL OTOMATIS dari gen/baru.in + build_baru.py. Ubah sumbernya lalu jalankan ulang. Dimuat theme.js untuk tema baru. */\n"
out = [cab]
for k, v in P.items():
    out.append("/* %s */\n" % k + block('html[data-theme="%s"]' % k, v))
s = open('baru.in', encoding='utf-8').read()
nama = '|'.join(list(P) + ['nebula', 'supernova', 'stardust'])
def rep(m):
    pen = m.group(1) == '@'
    return 'html[data-theme="%s"]%s' % (m.group(2), '[data-hiasan="penuh"]' if pen else ':not([data-hiasan="polos"])')
s = re.sub(r'\[(@?)(%s)\]' % nama, rep, s)
# nama pendek di baru.in: [horizon] -> eventhorizon (id tema), [wisteria] -> wisteriadusk, [proxima] -> proximaterra
ID = {'kepler': 'keplerazure', 'proxima': 'proximaterra', 'horizon': 'eventhorizon', 'wisteria': 'wisteriadusk', 'liquidglass': 'liquidglass'}
out_css = s
for a, b in ID.items():
    out_css = out_css.replace('data-theme="%s"' % a, 'data-theme="%s"' % b)
out_blok = '\n'.join(out)
for a, b in ID.items():
    out_blok = out_blok.replace('data-theme="%s"' % a, 'data-theme="%s"' % b)
grup = alias.proses(re.sub(r'/\*.*?\*/', '', out_css, flags=re.S)) + '\n' + alias.proses(re.sub(r'/\*.*?\*/', '', out_css, flags=re.S), alias.M2)
open('../assets/css/tema/tema-baru.css', 'w', encoding='utf-8').write(out_blok + '\n' + out_css + '\n/* ruang grup & layar panggilan (alias otomatis) */\n' + grup)
print('ok', len(out_blok + out_css + grup))
