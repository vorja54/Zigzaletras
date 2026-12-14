import sys, unicodedata, re
from spylls.hunspell import Dictionary
path, lang, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = Dictionary.from_files(path)
a = d.aff
bad = {f for f in (a.FORBIDDENWORD, a.NEEDAFFIX, a.ONLYINCOMPOUND) if f}
def sfx(stem, flags):
    for f in flags:
        for s in a.SFX.get(f, []):
            if s.cond_regexp.search(stem) and (not s.strip or stem.endswith(s.strip)):
                yield s, stem[:len(stem)-len(s.strip)] + s.add
def pfx(stem, flags):
    for f in flags:
        for p in a.PFX.get(f, []):
            if p.cond_regexp.search(stem) and stem.startswith(p.strip):
                yield p, p.add + stem[len(p.strip):]
forms = set()
for w in d.dic.words:
    fl = set(w.flags)
    if a.FORBIDDENWORD and a.FORBIDDENWORD in fl: continue
    if a.ONLYINCOMPOUND and a.ONLYINCOMPOUND in fl: continue
    out_ = set()
    if not (a.NEEDAFFIX and a.NEEDAFFIX in fl): out_.add(w.stem)
    for s, x in sfx(w.stem, fl):
        if not (s.flags & bad): out_.add(x)
        for s2, y in sfx(x, s.flags): out_.add(y)
        if s.crossproduct:
            for p, z in pfx(x, fl):
                if p.crossproduct: out_.add(z)
    for p, x in pfx(w.stem, fl):
        if not (p.flags & bad): out_.add(x)
    forms |= {(f, w.stem) for f in out_}
res = set()
for f, stem in forms:
    if not f: continue
    if lang == 'de':
        if f.isupper() and len(f) > 1: continue
        f = f.lower()
    elif f != f.lower(): continue
    f = f.replace('ß', 'ss')
    f = ''.join(c for c in unicodedata.normalize('NFD', f) if unicodedata.category(c) != 'Mn')
    if re.fullmatch(r'[a-z]{3,9}', f): res.add(f)
open(out, 'w').write('\n'.join(sorted(res)) + '\n')
print(lang, len(res))
