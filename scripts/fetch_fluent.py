#!/usr/bin/env python3
"""Fetch Microsoft Fluent Emoji 3D pictures (MIT) and save them as 160px WebP in public/fluent/w/.
Usage: python3 scripts/fetch_fluent.py <tree.json> <id> [<id> ...]
<tree.json> is `gh api repos/microsoft/fluentui-emoji/git/trees/main?recursive=1`.
An id is the Fluent folder name in lower case with spaces as underscores (e.g. dog_face).
Skin-tone emoji use the Default (yellow) variant. Needs cwebp."""
import json, os, subprocess, sys, tempfile, urllib.parse, urllib.request

tree, ids = sys.argv[1], [w for a in sys.argv[2:] for w in a.split()]
paths = [x['path'] for x in json.load(open(tree))['tree'] if x['path'].endswith(('_3d.png', '_3d_default.png'))]
by_id = {}
for p in paths:
    folder = p.split('/')[1]
    by_id.setdefault(folder.lower().replace(' ', '_'), p)
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'fluent', 'w')
os.makedirs(out, exist_ok=True)
missing = []
for i in ids:
    dst = os.path.join(out, f'{i}.webp')
    if os.path.exists(dst):
        continue
    p = by_id.get(i)
    if not p:
        missing.append(i)
        continue
    url = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/' + urllib.parse.quote(p)
    with tempfile.NamedTemporaryFile(suffix='.png') as f:
        f.write(urllib.request.urlopen(url, timeout=60).read())
        f.flush()
        subprocess.run(['cwebp', '-quiet', '-q', '82', '-alpha_q', '90', '-resize', '160', '160', f.name, '-o', dst], check=True)
print('missing:', ' '.join(missing) if missing else 'none')
