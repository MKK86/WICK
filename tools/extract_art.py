"""Decode literal art and reconstruct Phaser's split PNG strings."""
import base64, json, re
from pathlib import Path
src = Path('prototype/WICK.html').read_text()
art = json.JSONDecoder().raw_decode(src.split('const ART=')[1])[0]
names = dict(zip(art, 'wick moth jar moss-root burrow bellows root-beast pink teal purple forest ravine fern'.split(),strict=True))
prefix, white, probe = re.findall('data:image/png;base64,([^"]+)', src)
tail = src.split(probe+'",n="')[1].split('"')[0]
png = {'white':white}
for key in ('default','missing'):
    png[key]=prefix+src.split('"images.'+key+'",g+"')[1].split('"')[0]
for key in ('/wCKxvRF','AP804Oa6'):
    png['blend-'+('a' if key.startswith('/') else 'b')]=probe+key+tail
for key,val in art.items():
    folder = 'backgrounds/prototype' if key in ('forest','ravine') else 'sprites'
    file=Path('assets',folder,names[key]+'.webp')
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_bytes(base64.b64decode(val.split(',')[1],validate=True))
for key,val in png.items():
    Path('assets/sprites/phaser-'+key+'.png').write_bytes(base64.b64decode(val,validate=True))
