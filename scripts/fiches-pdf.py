"""Crée les PDF (et images d'aperçu) des fiches à 15 points à partir de G1.pdf : même page, mêmes champs, autres textes.
Les textes viennent de modules/fiches-controle.js. Usage : python3 scripts/fiches-pdf.py M1 C1
Il faut : pip install pypdf reportlab, node et pdftoppm (poppler)."""
import json, pathlib, re, subprocess, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject, TextStringObject
from reportlab.pdfbase.pdfmetrics import stringWidth

RACINE = pathlib.Path(__file__).resolve().parent.parent
FICHES = RACINE / 'assets' / 'fiches'
modeles = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import('./modules/fiches-controle.js').then(m => console.log(JSON.stringify(m.MODELES)))"], cwd=RACINE))


class TexteBrut(TextStringObject):
    """pypdf écrit « \\057Helv » ; pdf-lib ne relit que « /Helv » (sinon la taille et la couleur sont perdues)."""
    def write_to_stream(self, stream, encryption_key=None):
        stream.write(f'({self})'.encode('ascii'))


def pdf(texte):
    return re.sub(r'([\\()])', r'\\\1', texte.replace('’', "'"))


def couper(texte, police, taille, largeur):
    lignes = ['']
    for mot in texte.split():
        essai = f'{lignes[-1]} {mot}'.strip()
        if stringWidth(essai, police, taille) <= largeur:
            lignes[-1] = essai
        else:
            lignes.append(mot)
    if len(lignes) > 2:
        sys.exit(f'Texte trop long (2 lignes maximum) : {texte}')
    return lignes


def bloc(couleur, police, taille, x, y, texte):
    return (f'{couleur} rg\nBT /{police} {taille} Tf {round(taille * 1.2, 2)} TL ET\n'
            f'BT 1 0 0 1 {x} {y:.4f} Tm ({pdf(texte)}) Tj T* ET\n')


def creer(code):
    m = modeles[code]
    assert len(m['points']) == 15, 'gabarit prévu pour 15 points'
    w = PdfWriter(clone_from=FICHES / 'G1.pdf')
    page = w.pages[0]
    flux = page.get_contents().get_data().decode('cp1252')
    encre = '.094118 .203922 .219608'
    texte = r'\((?:\\.|[^\\)])*\)'

    for y, valeur, police, taille in ((782.8898, m['titre'], 'Helvetica-Bold', 20), (766.8898, m['intro'], 'Helvetica', 9)):
        if stringWidth(valeur, police, taille) > 527:
            sys.exit(f'Trop long pour une ligne : {valeur}')
        flux, n = re.subn(rf'(1 0 0 1 34 {y} Tm ){texte}', lambda r: f'{r[1]}({pdf(valeur)})', flux)
        assert n == 1
    # Anciens textes des lignes (colonnes x = 64 en 9.2 pt et x = 185 en 8.4 pt)
    flux, n = re.subn(rf'{encre} rg\nBT /F\d (?:9\.2|8\.4) Tf [\d.]+ TL ET\nBT 1 0 0 1 (?:64|185) [\d.]+ Tm {texte} Tj T\* ET\n', '', flux)
    assert n >= 30
    for i, (titre, detail) in enumerate(m['points']):
        base = 593.8898 - 29 * i
        for x, police, nom, taille, contenu, seul in ((64, 'F2', 'Helvetica-Bold', 9.2, titre, -.5), (185, 'F1', 'Helvetica', 8.4, detail, -.5)):
            lignes = couper(contenu, nom, taille, 112 if x == 64 else 210)
            for k, ligne in enumerate(lignes):
                flux += bloc(encre, police, taille, x, base + (seul if len(lignes) == 1 else 4 - 9 * k), ligne)

    s = DecodedStreamObject()
    s.set_data(flux.encode('cp1252'))
    page[NameObject('/Contents')] = w._add_object(s.flate_encode())
    for a in page['/Annots']:
        if '/DA' in a.get_object():
            a.get_object()[NameObject('/DA')] = TexteBrut(a.get_object()['/DA'])
        parent = a.get_object().get('/Parent')
        r = parent and re.fullmatch(r'point_(\d\d)', parent.get_object().get('/T', ''))
        if r:
            n = int(r[1])
            parent.get_object()[NameObject('/TU')] = TextStringObject(f"{n}. {m['points'][n - 1][0]}")
    w.add_metadata({'/Title': f"Contrôle journalier - {m['titre']}"})
    w.write(FICHES / f'{code}.pdf')
    subprocess.check_call(['pdftoppm', '-png', '-singlefile', '-scale-to-x', '1240', '-scale-to-y', '1754', FICHES / f'{code}.pdf', FICHES / code])
    print(code, 'créé')


for c in sys.argv[1:]:
    creer(c)
