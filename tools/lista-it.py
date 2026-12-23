"""Genera www/words-it.txt sin usar ningún diccionario ajeno.

Fuente: las frases italianas de Mozilla Common Voice (dominio público, CC0),
https://github.com/common-voice/common-voice/tree/main/server/data/it
Uso: python3 tools/lista-it.py CARPETA_IT www/words-it.txt [tools/extra-it.txt]

1. Cuenta las palabras que aparecen en minúscula (así se descartan los nombres propios).
2. Completa las conjugaciones regulares de los verbos y las terminaciones de los
   adjetivos cuando el texto ya contiene varias de sus formas.
3. Quita acentos y deja solo palabras de 3 a 9 letras.
"""
import sys, re, glob, unicodedata
from collections import Counter

MIN_VISTAS = 4          # veces que debe aparecer una palabra suelta
II = set('addii zii pii rii natii oblii ronzii brusii pendii leggii fruscii mormorii calpestii'.split())
# verbos en -ere / -ire que no siguen el presente o el futuro regular (sus formas van en extra-it.txt)
IRREG = ('avere sapere potere volere dovere tenere valere rimanere piacere tacere giacere sedere cadere vedere vivere parere '
         'cogliere scegliere togliere sciogliere nuocere cuocere porre trarre bere solere godere spegnere').split()
DORMIRE = 'dormire partire sentire aprire coprire offrire soffrire servire seguire fuggire vestire mentire bollire avvertire divertire pentire convertire invertire'.split()
VOCAL = 'aeiouàèéìòù'
# palabras italianas correctas que no acaban en vocal
CORTAS = set('per con del nel dal sul col non bar gas gol film sport tram bus computer internet hotel autobus camion lapis ribes blog chat email quiz jazz rock pop club test tennis golf rugby bikini jeans leader manager partner record robot radar laser virus campus bonus iris oasis nord sud est ovest smog stop star show set spot stress sprint slogan sponsor staff standard software hardware web mouse monitor tablet server file link post pub snack toast sandwich yogurt cocktail drink whisky vodka brandy relax fitness sprint surf sci zoom selfie smartphone weekend trend design stand box boxer team derby match goal corner dribbling cross motel garage dessert dossier foulard collant bignon croissant menu ragu alcol album forum totem harem gin rum kit pin spam hacker chef gourmet jet deficit summit budget business marketing sex sexy killer horror thriller fantasy western musical festival'.split())

def sin_acentos(w):
    return ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn')

def leer(carpeta):
    c = Counter()
    for f in glob.glob(carpeta + '/*.txt'):
        for frase in open(f, encoding='utf8'):
            frase = frase.replace('’', "'")
            for m in re.finditer(r"[^\W\d_]+'?", frase):
                w = m.group()
                if w.endswith("'"): continue          # formas apostrofadas (dell', quest')
                if w == w.lower(): c[w] += 1
    return c

def are(inf):
    r = inf[:-3]
    dura = r[-1:] in 'cg'                    # cercare, pagare
    suave = r[-2:] in ('ci', 'gi')           # cominciare, mangiare
    def e(t):                                # terminaciones que empiezan por e/i
        if dura: return r + 'h' + t
        if suave and t[0] == 'e': return r[:-1] + t
        if r.endswith('i') and t[0] == 'i': return r[:-1] + t
        return r + t
    a = [r + t for t in ('o a ate ano avo avi ava avamo avate avano ai asti ò ammo aste arono assi asse assimo assero are ando ante anti ato ata ati').split()]
    b = [e(t) for t in ('i iamo ino iate erò erai erà eremo erete eranno erei eresti erebbe eremmo ereste').split()]
    return a + b

def ere(inf):
    r = inf[:-3]
    return [r + t for t in ('ere e ete evo evi eva evamo evate evano esti emmo este essi esse essimo essero endo').split()]

def ire(inf):
    r = inf[:-3]
    return [r + t for t in ('ire ite ivo ivi iva ivamo ivate ivano ii isti ì immo iste irono issi isse issimo issero endo ito ita iti irò irai irà iremo irete iranno irei iresti irebbe iremmo ireste').split()]

def presente_ere(inf):
    r = inf[:-3]
    return [r + t for t in 'o i iamo ono a iate ano'.split()] + [r + t for t in 'erò erai erà eremo erete eranno erei eresti erebbe'.split()]

def presente_ire(inf):
    r = inf[:-3]
    return [r + t for t in 'o i e iamo ono a iate ano'.split()]

def isc(inf):
    r = inf[:-3]
    return [r + t for t in 'isco isci isce iscono isca iscano'.split()]

def main():
    carpeta, salida = sys.argv[1], sys.argv[2]
    c = leer(carpeta)
    extra, vmano, amano, fuera, vfuera = set(), [], [], set(), set()
    for f in sys.argv[3:]:
        for l in open(f, encoding='utf8'):
            t = l.split()
            if not t or l[0] == '#': continue
            if t[0] == 'v:': vmano += t[1:]
            elif t[0] == 'a:': amano += t[1:]
            elif t[0] == '-v:': vfuera |= set(t[1:])
            elif t[0] == '-:': fuera |= set(t[1:])
            else: extra |= set(t)
    raro = lambda w: not re.fullmatch('[a-zàèéìòóù]+', w) or re.search(r'[jkwxy]|(.)\1\1', w) or w[-1] not in VOCAL or (w.endswith('ii') and w not in II)
    def hermanas(w):
        """otras terminaciones de la misma palabra: gatto/gatti/gatta/gatte, cuoco/cuochi..."""
        r, u = w[:-1], w[-1]
        k = r[:-1] if r[-1:] == 'h' else r
        return {x for x in [r + 'o', r + 'a', r + 'i', r + 'e', k + 'o', k + 'a', k + 'hi', k + 'he', r[:-1] + u if r[-1:] == 'i' else r] if x != w and x[-1:] in VOCAL}
    visto = lambda w: c.get(w, 0) >= 1
    extranjeras = set()
    for f in ('www/words-en.txt', 'www/words-fr.txt'): extranjeras |= set(open(f).read().split())
    ok = set(CORTAS); verbos = 0
    for w, n in c.items():
        if raro(w): continue
        h = sum(c.get(x, 0) for x in hermanas(w))
        if w in extranjeras:
            if h >= 4 and n >= 3 or n >= 400: ok.add(w)
        elif n >= MIN_VISTAS or (n >= 2 and h >= 3): ok.add(w)
    base = len(ok); raices = set()
    vmano = set(vmano)
    for inf in vmano | {w for w in c if len(w) > 4 and re.fullmatch('[a-zàèéìòù]+', w)}:
        if inf in vfuera: continue
        gen = are if inf.endswith('are') else ere if inf.endswith('ere') else ire if inf.endswith('ire') else None
        if inf in vmano: pass
        elif not gen or inf.endswith(('andare', 'stare', 'fare', 'dire')) and inf not in ('comandare', 'domandare', 'mandare', 'raccomandare', 'rimandare', 'tramandare', 'spandare', 'acquistare', 'conquistare', 'spostare', 'costare', 'gustare', 'testare', 'prestare', 'arrestare', 'manifestare', 'contestare', 'protestare', 'bastare', 'tastare', 'postare', 'accostare', 'imbustare', 'intestare', 'calpestare', 'tempestare', 'guastare', 'rovistare', 'intervistare', 'aggiustare', 'attestare', 'detestare', 'molestare', 'pestare', 'impostare', 'sostare', 'degustare', 'ardire', 'impedire', 'spedire', 'gradire', 'tradire', 'aggredire', 'applaudire'): continue
        if not gen: continue           # -rre: sus formas van a mano
        formas = set(gen(inf))
        if inf not in vmano and sum(visto(f) for f in formas) < 5 or c.get(inf[:-3] + {are: 'a', ere: 'eva', ire: 'ito'}[gen], 0) + c.get(inf[:-3] + {are: 'ato', ere: 'endo', ire: 'ì'}[gen], 0) < 2: continue
        verbos += 1; raices.add(inf[:-3])
        if inf.endswith(('prire', 'ffrire')): formas -= {inf[:-2] + t for t in ('to', 'ta', 'ti')}   # aperto, offerto
        ok |= formas
        if gen is ere and not inf.endswith(tuple(IRREG)): ok.update(presente_ere(inf))
        if gen is ire:
            if inf.endswith(tuple(DORMIRE)): ok.update(presente_ire(inf))
            elif sum(visto(f) for f in isc(inf)) >= 1: ok.update(isc(inf))
        g = inf[:-3] + ('ando' if gen is are else 'endo')
        ok.update(x + q for x in (inf[:-1], g) for q in 'mi ti si ci vi lo la li le ne'.split())
        # imperativos: parlami, finiscilo (tú) y parlatemi (vosotros)
        tu = inf[:-3] + ('a' if gen is are else 'isci' if inf[:-3] + 'isce' in ok else 'i')
        if not re.search('ii$', tu): ok.update(tu + q for q in 'mi ti ci lo la li le ne'.split())
        ok.update(inf[:-2] + 'te' + q for q in 'mi vi ci lo la li le ne'.split())
    # adjetivos en -o/-a/-i/-e: si el texto trae tres formas, se añade la cuarta
    for w in list(ok):
        if w[-1] == 'o' and len(w) > 4 and w[:-1] not in raices and w[-2] not in 'aeiou':
            r = w[:-1]
            if visto(r + 'are') or visto(r + 'ere') or visto(r + 'ire'): continue
            k = r + 'h' if r[-1] in 'cg' else r
            f = [r + 'o', r + 'a', k + 'e']
            if all(c.get(x, 0) >= 2 for x in f[:2]) and (visto(k + 'e') or visto(r + 'i')):
                ok.add(k + 'e')
                if r[-1] not in 'cg': ok.add(r + 'i')
    for w in amano:
        if w[-1] != 'o': ok.add(w); ok.add(w[:-1] + 'i'); continue
        r = w[:-1]; suave = r.endswith('i'); duro = r[-1] in 'cg'
        ok |= {w, r + 'a', r if suave else r + 'i', r[:-1] + 'e' if suave and r[-2] in 'cg' else (r + 'he' if duro else r + 'e')}
        if duro and w not in ('simpatico', 'antipatico', 'pratico', 'unico'): ok.discard(r + 'i'); ok.add(r + 'hi')
    ok = {w for w in ok | extra if sin_acentos(w) not in fuera}
    res = {x for x in map(sin_acentos, ok) if re.fullmatch('[a-z]{3,9}', x)}
    open(salida, 'w').write('\n'.join(sorted(res)) + '\n')
    print('it', len(res), 'palabras;', verbos, 'verbos;', base, 'vistas en el texto')

main()
