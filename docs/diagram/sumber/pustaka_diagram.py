"""Pembuat diagram kecil: satu daftar kotak + panah menghasilkan berkas .drawio dan pratinjau .png.

Dipakai oleh buat_diagram.py. Tidak butuh draw.io terpasang. Pratinjau PNG butuh Pillow (pip install pillow).
Teks kotak = daftar baris; baris yang diawali '**' ditebalkan.
"""
from xml.sax.saxutils import escape

WARNA = {  # nama: (isi, garis, teks)
    'biru': ('#e3efff', '#6ea8f5', '#17325c'),
    'ungu': ('#eee8ff', '#9a85e8', '#2f2160'),
    'hijau': ('#e1f6e8', '#4cb87a', '#12452a'),
    'kuning': ('#fff6d6', '#e0b83a', '#5a4308'),
    'merah': ('#ffe3e3', '#e47373', '#661d1d'),
    'abu': ('#f4f4f7', '#b9bcc8', '#2b2e3a'),
    'putih': ('#ffffff', '#b9bcc8', '#2b2e3a'),
    'pink': ('#ffe6f1', '#ee86b6', '#5e1740'),
    'kawasan': ('#fbf8ff', '#cfc4f2', '#3d3350'),
}
STATUS = {  # warna garis panah
    'hijau': '#2f9e63', 'kuning': '#d19a14', 'merah': '#d64545', 'ungu': '#7b61d6', 'abu': '#8b8fa3',
}


class Halaman:
    def __init__(self, nama, lebar, tinggi):
        self.nama, self.lebar, self.tinggi = nama, lebar, tinggi
        self.kotak, self.panah = [], []

    def kotak_baru(self, id, x, y, w, h, baris, warna='putih', *, tebal=False, besar=False, kawasan=False, rata='tengah'):
        self.kotak.append(dict(id=id, x=x, y=y, w=w, h=h, baris=baris if isinstance(baris, list) else [baris],
                               warna=warna, tebal=tebal, besar=besar, kawasan=kawasan, rata=rata))
        return id

    def teks(self, id, x, y, w, h, baris, ukuran=12, warna='#2b2e3a', rata='kiri'):
        self.kotak.append(dict(id=id, x=x, y=y, w=w, h=h, baris=baris if isinstance(baris, list) else [baris],
                               warna=None, tebal=False, besar=False, kawasan=False, rata=rata, ukuran=ukuran, tinta=warna))

    def panah_baru(self, dari, ke, label='', status='abu', putus=False):
        self.panah.append(dict(dari=dari, ke=ke, label=label, status=status, putus=putus))

    # ------------------------------------------------------------------ drawio
    def xml_halaman(self, nomor):
        out = [f'<diagram name="{escape(self.nama)}" id="hal{nomor}"><mxGraphModel dx="1400" dy="900" grid="1" gridSize="10" guides="1" '
               f'tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" pageWidth="{self.lebar}" pageHeight="{self.tinggi}" '
               f'math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>']
        for k in self.kotak:
            nilai = '<br>'.join(f'<b>{escape(b[2:])}</b>' if b.startswith('**') else escape(b) for b in k['baris'])
            if k['warna'] is None:
                gaya = (f'text;html=1;whiteSpace=wrap;verticalAlign=top;align={"left" if k["rata"] == "kiri" else "center"};'
                        f'fontSize={k["ukuran"]};fontColor={k["tinta"]};strokeColor=none;fillColor=none;spacing=2;')
            else:
                isi, garis, tinta = WARNA[k['warna']]
                if k['kawasan']:
                    gaya = (f'rounded=1;arcSize=3;whiteSpace=wrap;html=1;fillColor={isi};strokeColor={garis};fontColor={tinta};'
                            f'dashed=1;verticalAlign=top;align=left;spacingLeft=14;spacingTop=8;fontSize=14;')
                else:
                    gaya = (f'rounded=1;arcSize=12;whiteSpace=wrap;html=1;fillColor={isi};strokeColor={garis};fontColor={tinta};'
                            f'fontSize={14 if k["besar"] else 12};align={"left" if k["rata"] == "kiri" else "center"};'
                            f'spacingLeft=10;spacingRight=10;{"strokeWidth=2;" if k["tebal"] else ""}')
            out.append(f'<mxCell id="{k["id"]}" value="{escape(nilai, {chr(34): "&quot;"})}" style="{gaya}" vertex="1" parent="1">'
                       f'<mxGeometry x="{k["x"]}" y="{k["y"]}" width="{k["w"]}" height="{k["h"]}" as="geometry"/></mxCell>')
        for i, p in enumerate(self.panah):
            warna = STATUS[p['status']]
            gaya = (f'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;html=1;endArrow=block;endFill=1;strokeWidth=2;'
                    f'strokeColor={warna};fontColor={warna};fontSize=11;labelBackgroundColor=#ffffff;{"dashed=1;" if p["putus"] else ""}')
            out.append(f'<mxCell id="e{nomor}_{i}" value="{escape(p["label"])}" style="{gaya}" edge="1" parent="1" source="{p["dari"]}" target="{p["ke"]}">'
                       f'<mxGeometry relative="1" as="geometry"/></mxCell>')
        out.append('</root></mxGraphModel></diagram>')
        return ''.join(out)


def tulis_drawio(path, halaman):
    isi = '<mxfile host="app.diagrams.net" agent="buat_diagram.py" version="24.0.0">' + ''.join(h.xml_halaman(i + 1) for i, h in enumerate(halaman)) + '</mxfile>'
    open(path, 'w', encoding='utf-8').write(isi)


# ---------------------------------------------------------------------- pratinjau PNG
def tulis_png(path_dasar, halaman, skala=1.0):
    from PIL import Image, ImageDraw, ImageFont
    def font(ukuran, tebal=False):
        for f in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if tebal else ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']) + \
                 ['/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if tebal else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf']:
            try:
                return ImageFont.truetype(f, int(ukuran * skala))
            except OSError:
                continue
        return ImageFont.load_default()
    hasil = []
    for n, h in enumerate(halaman, 1):
        im = Image.new('RGB', (int(h.lebar * skala), int(h.tinggi * skala)), '#ffffff')
        d = ImageDraw.Draw(im)
        S = lambda v: int(v * skala)
        pos = {k['id']: k for k in h.kotak}
        # kawasan dulu (di belakang), lalu panah, lalu kotak biasa
        urut = sorted(h.kotak, key=lambda k: (0 if k['kawasan'] else 1))
        def gambar_kotak(k):
            if k['warna'] is None:
                f = font(k['ukuran'])
                y = S(k['y'])
                for b in k['baris']:
                    tebal = b.startswith('**')
                    d.text((S(k['x']), y), b[2:] if tebal else b, font=font(k['ukuran'], tebal), fill=k['tinta'])
                    y += int(S(k['ukuran']) * 1.45)
                return
            isi, garis, tinta = WARNA[k['warna']]
            d.rounded_rectangle([S(k['x']), S(k['y']), S(k['x'] + k['w']), S(k['y'] + k['h'])], radius=S(10), fill=isi, outline=garis, width=2 if k['tebal'] or k['kawasan'] else 1)
            ukuran = 14 if (k['besar'] or k['kawasan']) else 12
            tinggi_baris = int(S(ukuran) * 1.4)
            total = tinggi_baris * len(k['baris'])
            y = S(k['y']) + (S(8) if k['kawasan'] else max(S(6), (S(k['h']) - total) // 2))
            for b in k['baris']:
                tebal = b.startswith('**') or k['kawasan']
                t = b[2:] if b.startswith('**') else b
                ft = font(ukuran, tebal)
                lebar_t = d.textlength(t, font=ft)
                x = S(k['x']) + S(12) if (k['rata'] == 'kiri' or k['kawasan']) else S(k['x']) + (S(k['w']) - lebar_t) // 2
                d.text((x, y), t, font=ft, fill=tinta)
                y += tinggi_baris
        for k in urut:
            if k['kawasan']:
                gambar_kotak(k)
        for p in h.panah:
            a, b = pos[p['dari']], pos[p['ke']]
            warna = STATUS[p['status']]
            ay = a['y'] + a['h'] / 2; by = b['y'] + b['h'] / 2
            if b['x'] >= a['x'] + a['w']:
                x1, x2 = a['x'] + a['w'], b['x']
                xm = (x1 + x2) / 2
                pts = [(x1, ay), (xm, ay), (xm, by), (x2, by)]
            elif a['x'] >= b['x'] + b['w']:
                x1, x2 = a['x'], b['x'] + b['w']
                xm = (x1 + x2) / 2
                pts = [(x1, ay), (xm, ay), (xm, by), (x2, by)]
            else:
                ax = a['x'] + a['w'] / 2; bx = b['x'] + b['w'] / 2
                if b['y'] > a['y']:
                    y1, y2 = a['y'] + a['h'], b['y']
                else:
                    y1, y2 = a['y'], b['y'] + b['h']
                ym = (y1 + y2) / 2
                pts = [(ax, y1), (ax, ym), (bx, ym), (bx, y2)]
            pts = [(S(x), S(y)) for x, y in pts]
            for i in range(len(pts) - 1):
                if p['putus']:
                    (xa, ya), (xb, yb) = pts[i], pts[i + 1]
                    dist = max(abs(xb - xa), abs(yb - ya)); paso = 10
                    for t in range(0, int(dist), paso * 2):
                        f1 = t / dist; f2 = min(1, (t + paso) / dist)
                        d.line([(xa + (xb - xa) * f1, ya + (yb - ya) * f1), (xa + (xb - xa) * f2, ya + (yb - ya) * f2)], fill=warna, width=2)
                else:
                    d.line([pts[i], pts[i + 1]], fill=warna, width=2)
            (xa, ya), (xb, yb) = pts[-2], pts[-1]
            ukur = S(9)
            if abs(xb - xa) >= abs(yb - ya):
                s = 1 if xb > xa else -1
                d.polygon([(xb, yb), (xb - s * ukur, yb - ukur // 2 - 1), (xb - s * ukur, yb + ukur // 2 + 1)], fill=warna)
            else:
                s = 1 if yb > ya else -1
                d.polygon([(xb, yb), (xb - ukur // 2 - 1, yb - s * ukur), (xb + ukur // 2 + 1, yb - s * ukur)], fill=warna)
            if p['label']:
                ft = font(11)
                lx = (pts[1][0] + pts[2][0]) / 2 if len(pts) == 4 else pts[0][0]
                ly = (pts[1][1] + pts[2][1]) / 2
                tw = d.textlength(p['label'], font=ft)
                d.rectangle([lx - tw / 2 - 3, ly - S(8), lx + tw / 2 + 3, ly + S(8)], fill='#ffffff')
                d.text((lx - tw / 2, ly - S(7)), p['label'], font=ft, fill=warna)
        for k in urut:
            if not k['kawasan']:
                gambar_kotak(k)
        nama = f'{path_dasar}{"" if len(halaman) == 1 else "-" + str(n)}.png'
        im.save(nama)
        hasil.append(nama)
    return hasil
