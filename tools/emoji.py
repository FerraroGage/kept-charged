"""Small pictures of the emoji people use, in three open sets, because phones do not all draw them the same.
a  Fluent Emoji (Microsoft, MIT)   g  Noto Emoji (Google, Apache 2.0)   b  the old Android blobs (Google, Apache 2.0)
python3 tools/emoji.py <folder with @lobehub/fluent-emoji-3d>"""
import sys, re, subprocess, os, glob, urllib.request, io
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FL = sys.argv[1]
EM = re.compile('[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50]'); chars = set()
for f in glob.glob(ROOT + '/cases/**/*.js*', recursive=True): t = open(f).read(); t = re.sub(r'\\u\{([0-9a-fA-F]+)\}', lambda m: chr(int(m[1], 16)), t); t = re.sub(r'\\u(d8[0-9a-f]{2}|d9[0-9a-f]{2}|da[0-9a-f]{2}|db[0-9a-f]{2})\\u(d[c-f][0-9a-f]{2})', lambda m: bytes.fromhex(m[1] + m[2]).decode('utf-16-be'), t, flags=re.I); t = re.sub(r'\\u(2[67b][0-9a-f]{2})', lambda m: chr(int(m[1], 16)), t); chars |= set(EM.findall(t))
for c in sorted(chars):
    h = f'{ord(c):x}'; im = {}
    p = next((x for x in (f'{FL}/{h}.webp', f'{FL}/{h}-fe0f.webp') if os.path.exists(x)), None); im['a'] = Image.open(p).convert('RGBA') if p else None
    for k, n in (('g', 'noto'), ('b', 'blob')):
        for q in (h.upper(), h.upper() + '-FE0F'):
            try: d = urllib.request.urlopen(f'https://raw.githubusercontent.com/svgmoji/svgmoji/main/packages/svgmoji__{n}/svg/{q}.svg').read(); im[k] = Image.open(io.BytesIO(subprocess.run(['rsvg-convert', '-w', '72', '-h', '72', '-a'], input=d, capture_output=True, check=True).stdout)).convert('RGBA'); break
            except Exception: im[k] = None
    for k, x in im.items():
        if x is None: print('missing', c, h, k); x = im['g'] or im['a']
        x.resize((64, 64), Image.LANCZOS).save(f'{ROOT}/img/emoji/{k}/{h}.webp', quality=86)
print(len(chars), 'emoji', ''.join(sorted(chars)))
