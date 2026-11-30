"""Prepare Rain Room v0.2 for review without publishing model data.
Run against an extracted private Rain Room source directory. Keeps original clip,
geometry, skin, textures; removes unused movement-test clips and their binary data.
"""
import json
from pathlib import Path
import sys
root = Path(sys.argv[1])
p = root / 'assets/adriana.gltf'
b = root / 'assets/adriana.bin'
g = json.loads(p.read_text())
raw = b.read_bytes()
assert len(g['buffers']) == 1 and not g.get('extensionsUsed')
assert len(g['skins'][0]['joints']) == 102
g['animations'] = [a for a in g['animations'] if a['name'] == 'original']
assert len(g['animations']) == 1
used, slots = set(), []
def ref(obj, key):
    if key in obj:
        used.add(obj[key])
        slots.append((obj, key))
for mesh in g['meshes']:
    for q in mesh['primitives']:
        ref(q, 'indices')
        for k in q['attributes']:
            ref(q['attributes'], k)
        for target in q.get('targets', []):
            for k in target:
                ref(target, k)
for skin in g['skins']:
    ref(skin, 'inverseBindMatrices')
for a in g['animations']:
    for s in a['samplers']:
        ref(s, 'input')
        ref(s, 'output')
remap = {k:i for i,k in enumerate(sorted(used))}
g['accessors'] = [g['accessors'][k] for k in sorted(used)]
for obj,key in slots:
    obj[key] = remap[obj[key]]
assert not any('sparse' in a for a in g['accessors'])
assert not any('bufferView' in i for i in g['images'])
vs = sorted({a['bufferView'] for a in g['accessors']})
vm = {k:i for i,k in enumerate(vs)}
new, views = bytearray(), []
for k in vs:
    v = dict(g['bufferViews'][k])
    off, size = v.get('byteOffset', 0), v['byteLength']
    assert off + size <= len(raw)
    new.extend(bytes((-len(new)) % 4))
    v['byteOffset'] = len(new)
    new.extend(raw[off:off+size])
    views.append(v)
for a in g['accessors']:
    a['bufferView'] = vm[a['bufferView']]
g['bufferViews'] = views
g['buffers'][0]['byteLength'] = len(new)
pose = root / 'pose.mjs'
src = pose.read_text()
old = "for(const n of ['walk','run','sprint','crouchWalk']){const d="
fixed = "for(const n of ['walk','run','sprint','crouchWalk']){if(!this.clips[n])continue;const d="
assert old in src or fixed in src
pose.write_text(src.replace(old, fixed))
p.write_text(json.dumps(g, separators=(',', ':')))
b.write_bytes(new)
print(f'Removed {len(raw)-len(new)} bytes; original clip and 102 joints retained.')
