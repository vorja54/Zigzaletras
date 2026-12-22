"""Genera www/words-de.txt a partir de la lista alemana de Tanglet (CC0),
https://github.com/enz/german-wordlist
Uso: python3 tools/lista-de.py words www/words-de.txt"""
import sys, re, unicodedata
def limpia(w):
    w = w.strip().lower().replace('ß', 'ss')
    return ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn')
res = {w for w in map(limpia, open(sys.argv[1], encoding='utf8')) if re.fullmatch('[a-z]{3,9}', w)}
open(sys.argv[2], 'w').write('\n'.join(sorted(res)) + '\n')
print('de', len(res), 'palabras')
