"""Génère docs/KOINEO_Presentation.pptx (16:9) — python-pptx."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image

NUIT, NUIT9 = RGBColor(0x18, 0x2B, 0x45), RGBColor(0x0E, 0x1A, 0x2B)
WINE, GOLD, IVORY, WHITE, MUTED = RGBColor(0x76, 0x2F, 0x43), RGBColor(0xC7, 0xA6, 0x6A), RGBColor(0xF5, 0xF3, 0xEF), RGBColor(255, 255, 255), RGBColor(0x6B, 0x7C, 0x93)
FONT = "Poppins"
SKY, SKY7 = RGBColor(0x4E, 0x95, 0xCF), RGBColor(0x24, 0x5C, 0x8F)
LINE = RGBColor(0xE6, 0xE9, 0xEE)
W, H = Inches(13.333), Inches(7.5)
prs = Presentation(); prs.slide_width, prs.slide_height = W, H
BLANK = prs.slide_layouts[6]
IMG, SCR, AS = "public/img/", "docs/screens/", "docs/assets/"


def bg(s, color):
    f = s.background.fill; f.solid(); f.fore_color.rgb = color


def rect(s, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE, alpha=None, radius=None):
    r = s.shapes.add_shape(shape, x, y, w, h)
    r.fill.solid(); r.fill.fore_color.rgb = color; r.line.fill.background(); r.shadow.inherit = False
    if radius is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE: r.adjustments[0] = radius
    if alpha is not None:
        from pptx.oxml.ns import qn
        sf = r.fill._xPr.find(qn("a:solidFill"))[0]
        a = sf.makeelement(qn("a:alpha"), {"val": str(int(alpha * 100000))}); sf.append(a)
    return r


def text(s, x, y, w, h, t, size=16, color=NUIT, bold=False, align=PP_ALIGN.LEFT, spacing=None, anchor=MSO_ANCHOR.TOP, line=1.1):
    tb = s.shapes.add_textbox(x, y, w, h); tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0; tf.vertical_anchor = anchor
    parts = t if isinstance(t, list) else [t]
    for i, para in enumerate(parts):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align; p.line_spacing = line
        runs = para if isinstance(para, list) else [(para, color)]
        for rt, rc in runs:
            r = p.add_run(); r.text = rt; f = r.font; f.size = Pt(size); f.bold = bold; f.color.rgb = rc; f.name = FONT
            if spacing is not None:
                r._r.get_or_add_rPr().set("spc", str(spacing))
    return tb


def eyebrow(s, x, y, t, color=SKY7):
    text(s, x, y, Inches(8), Inches(0.3), t.upper(), 11, color, True, spacing=300)


def pic_cover(s, path, x, y, w, h):
    """Image recadrée pour remplir exactement le cadre (object-fit: cover)."""
    im = Image.open(path); iw, ih = im.size; tr = w / h; ir = iw / ih
    p = s.shapes.add_picture(path, x, y, w, h)
    if ir > tr:
        c = (1 - tr / ir) / 2; p.crop_left = p.crop_right = c
    else:
        c = (1 - ir / tr) / 2; p.crop_top = p.crop_bottom = c
    return p


def footer(s, n, dark=False):
    c = RGBColor(0x8A, 0x99, 0xAD) if not dark else RGBColor(0x7F, 0x93, 0xB0)
    text(s, Inches(0.7), Inches(7.0), Inches(6), Inches(0.3), "KOINÉO  ·  L'écosystème qui nous connecte", 9, c, spacing=100)
    text(s, Inches(11.6), Inches(7.0), Inches(1), Inches(0.3), f"{n:02d}", 9, c, True, PP_ALIGN.RIGHT)


def bullets(s, x, y, w, items, size=15, color=NUIT, dot=WINE, gap=0.42):
    for i, it in enumerate(items):
        rect(s, x, y + Inches(gap * i + 0.09), Inches(0.08), Inches(0.08), dot, MSO_SHAPE.OVAL)
        text(s, x + Inches(0.25), y + Inches(gap * i), w, Inches(0.4), it, size, color)


def logo_tile(s, x, y, size=0.6):
    rect(s, x, y, Inches(size), Inches(size), IVORY, MSO_SHAPE.RECTANGLE, radius=0.22)
    pad = size * 0.16
    s.shapes.add_picture(AS + "logo.png", x + Inches(pad), y + Inches(pad * 1.1), Inches(size - 2 * pad))


n = 0
def new(color=WHITE):
    global n; n += 1; s = prs.slides.add_slide(BLANK); bg(s, color); return s

# 1 — Couverture
s = new(NUIT9)
pic_cover(s, IMG + "hero-worship.jpg", 0, 0, W, H)
rect(s, 0, 0, W, H, NUIT9, alpha=0.62)
logo_tile(s, Inches(0.8), Inches(0.7)); text(s, Inches(1.6), Inches(0.82), Inches(4), Inches(0.4), "KOINÉO", 20, WHITE, True, spacing=400)
eyebrow(s, Inches(0.8), Inches(3.3), "Dossier projet · Décembre 2026", GOLD)
text(s, Inches(0.8), Inches(3.7), Inches(11), Inches(2.4), [[("Les talents se rencontrent.", WHITE)], [("Les opportunités circulent.", GOLD)]], 54, bold=True, line=1.0)
text(s, Inches(0.8), Inches(5.6), Inches(8), Inches(0.8), "La plateforme communautaire, professionnelle et solidaire de la communauté chrétienne francophone.", 18, RGBColor(0xDD, 0xE3, 0xEA))
for i, c in enumerate([NUIT, WINE, GOLD, IVORY]):
    rect(s, Inches(0.8 + i * 0.5), Inches(6.6), Inches(0.36), Inches(0.36), c, MSO_SHAPE.RECTANGLE, radius=0.25)

# 2 — Concept
s = new()
eyebrow(s, Inches(0.8), Inches(0.8), "Le concept")
text(s, Inches(0.8), Inches(1.2), Inches(6.2), Inches(2), "Bien plus qu'un annuaire : une infrastructure communautaire.", 32, NUIT, True, line=1.0)
text(s, Inches(0.8), Inches(3.35), Inches(5.8), Inches(1.4), "Une plateforme numérique communautaire, professionnelle et commerciale destinée à la communauté chrétienne francophone.", 16, MUTED, line=1.25)
rect(s, Inches(0.8), Inches(4.65), Inches(0.06), Inches(1.9), WINE)
text(s, Inches(1.05), Inches(4.6), Inches(5.6), Inches(0.6), "κοινωνία", 28, GOLD)
text(s, Inches(1.05), Inches(5.25), Inches(5.6), Inches(1.4), "Le nom s'inspire de Koinonia, un terme grec associé à la communion, au partage et à la fraternité. Il évoque la connexion entre les personnes, la solidarité, les relations professionnelles, la communauté et la collaboration.", 12.5, NUIT, line=1.3)
pic_cover(s, IMG + "friends.jpg", Inches(7.4), Inches(0.6), Inches(5.3), Inches(6.3))
footer(s, n)

# 3 — Six pôles
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Architecture")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.9), "Six espaces, une seule application.", 34, NUIT, True)
poles = [("Marketplace", "Acheter, vendre, proposer, louer", "cat-photo"), ("Business", "Réseau, partenariats, appels d'offres", "biz-talk"), ("Emploi", "CDI, alternance, stages, freelance", "biz-cowork"),
         ("Solidarité", "Dons, troc, entraide, collectes", "sol-volunteer"), ("KOINÉO Map", "La communauté autour de soi", "community-sunset"), ("Églises", "Pages officielles, événements, besoins", "worship-hands")]
for i, (t, d, p) in enumerate(poles):
    x = Inches(0.8 + (i % 3) * 3.97); y = Inches(2.0 + (i // 3) * 2.5); w, h = Inches(3.75), Inches(2.3)
    pic_cover(s, IMG + p + ".jpg", x, y, w, h)
    rect(s, x, y + Inches(1.15), w, Inches(1.15), NUIT9, alpha=0.75)
    text(s, x + Inches(0.25), y + Inches(1.3), w, Inches(0.4), f"0{i+1}  {t}", 18, WHITE, True)
    text(s, x + Inches(0.25), y + Inches(1.75), w - Inches(0.4), Inches(0.4), d, 12.5, RGBColor(0xDD, 0xE3, 0xEA))
footer(s, n)

# 4 — Landing
s = new(NUIT9)
eyebrow(s, Inches(0.8), Inches(0.6), "Site public", GOLD)
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Une landing page qui donne envie d'entrer.", 32, WHITE, True)
s.shapes.add_picture(SCR + "d-landing.png", Inches(1.67), Inches(1.95), Inches(10))
footer(s, n, True)

# 5 — Parcours utilisateur (1/2)
def steps(s, x, y, w, items, size=12.5, gap=0.74):
    for i, (t, d) in enumerate(items):
        yy = y + Inches(gap * i)
        rect(s, x, yy, Inches(0.32), Inches(0.32), NUIT)
        text(s, x, yy + Inches(0.04), Inches(0.32), Inches(0.3), str(i + 1), 11, WHITE, True, PP_ALIGN.CENTER)
        text(s, x + Inches(0.45), yy - Inches(0.02), w, Inches(0.3), t, size + 1, NUIT, True)
        text(s, x + Inches(0.45), yy + Inches(0.27), w, Inches(0.4), d, size - 1.5, MUTED)

s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Parcours utilisateur · 1/2")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Du visiteur au membre.", 32, NUIT, True)
steps(s, Inches(0.8), Inches(1.85), Inches(5.6), [
    ("Ouverture", "Le logo s'assemble, puis le nom KOINÉO apparaît."),
    ("Accueil public", "Les catégories sont visibles tout de suite ; au survol, services et prestataires."),
    ("Découverte libre", "Annonces, profils pros, églises, emplois, KOINÉO MAP sans compte."),
    ("Passage à l'action", "Contacter, devis, favori, postuler : connexion e-mail, Google ou Apple."),
    ("Inscription en 3 étapes", "Type de compte → compte → consentements distincts (carte, foi)."),
    ("Accueil personnalisé", "Le même site, personnalisé : pas de tableau de bord imposé."),
    ("Mise en relation", "Messagerie liée à l'annonce, devis, commande, avis vérifié."),
])
s.shapes.add_picture(SCR + "d-mega.png", Inches(6.9), Inches(1.9), Inches(5.6))
s.shapes.add_picture(SCR + "d-listing.png", Inches(6.9), Inches(5.45), Inches(2.5))
for i, f in enumerate(["m-auth", "m-home"]):
    p = s.shapes.add_picture(SCR + f + ".png", Inches(9.65 + i * 1.45), Inches(5.45), Inches(1.3)); p.crop_bottom = 0.45; p.height = int(p.height * 0.55)
footer(s, n)

# 5b — Parcours utilisateur (2/2)
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Parcours utilisateur · 2/2")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Professionnels, églises, administration.", 32, NUIT, True)
cols = [("Professionnel", [("Proposer", "Bouton dans le menu"), ("Publier en 4 étapes", "Offre, description, photos, prix"), ("Modération", "Vérifiée avant publication"), ("Espace pro", "Demandes, devis, revenus")]),
        ("Église / association", [("Page officielle", "Créée à l'inscription"), ("Vérification", "Statuts contrôlés"), ("Besoins, événements", "« Recherche un vidéaste »"), ("Propositions", "Les prestataires répondent")]),
        ("Super administrateur", [("Tableau de bord", "KPIs et files à traiter"), ("Traiter", "Vérifications, signalements"), ("Piloter", "Catégories, zones, contenus"), ("Tracer", "Journal d'administration")])]
for i, (t, it) in enumerate(cols):
    x = Inches(0.8 + i * 4.0)
    rect(s, x, Inches(1.95), Inches(3.75), Inches(3.05), WHITE).line.color.rgb = LINE
    text(s, x + Inches(0.25), Inches(2.1), Inches(3.3), Inches(0.4), t, 16, WINE if i == 0 else SKY7 if i == 1 else NUIT, True)
    steps(s, x + Inches(0.25), Inches(2.6), Inches(2.9), it, 11.5, 0.6)
for i, f in enumerate(["d-publish", "d-pro", "a-dashboard"]):
    p = s.shapes.add_picture(SCR + f + ".png", Inches(0.8 + i * 4.0), Inches(5.2), Inches(3.75)); h = p.height; p.crop_bottom = 1 - Inches(1.75) / h; p.height = Inches(1.75)
footer(s, n)

# 6 — Espace connecté
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Espace connecté")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Votre communauté, personnalisée.", 32, NUIT, True)
s.shapes.add_picture(SCR + "d-home.png", Inches(0.8), Inches(1.95), Inches(7.6))
text(s, Inches(8.8), Inches(2.1), Inches(3.8), Inches(4), [[("Accueil personnalisé", NUIT)]], 18, bold=True)
bullets(s, Inches(8.8), Inches(2.7), Inches(3.6), ["Actions rapides", "Événements près de chez soi", "« Autour de moi »", "Recommandations", "Opportunités pro", "Actualités du réseau"], 14, gap=0.45)
footer(s, n)

# 7 — KOINÉO MAP
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Fonctionnalité différenciante")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "KOINÉO Map — la communauté autour de vous.", 32, NUIT, True)
s.shapes.add_picture(SCR + "d-map.png", Inches(0.8), Inches(1.95), Inches(7.6))
bullets(s, Inches(8.8), Inches(2.1), Inches(3.8), ["Rayons 1 · 5 · 10 · 25 · 50 · 100 km", "Filtres : membres, pros, églises, événements, emplois", "Fiche profil + message", "Invisible par défaut", "Zone approximative ~500 m", "Contact maîtrisé, RGPD art. 9"], 14, gap=0.55)
footer(s, n)

# 8 — Direction artistique
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Direction artistique")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Fond blanc, lignes nettes, charte stricte.", 32, NUIT, True)
rect(s, Inches(0.8), Inches(2.0), Inches(4.2), Inches(4.4), WHITE).line.color.rgb = LINE
s.shapes.add_picture(AS + "logo.png", Inches(1.4), Inches(2.6), Inches(3.0))
for i, (nme, c, hx, tc) in enumerate([("Bleu nuit", NUIT, "#182B45", WHITE), ("Bordeaux", WINE, "#762F43", WHITE), ("Bleu ciel", SKY, "#4E95CF", WHITE), ("Or doux", GOLD, "#C7A66A", NUIT), ("Ivoire", RGBColor(0xEC, 0xE8, 0xE1), "#F5F3EF", NUIT)]):
    x = Inches(5.4 + i * 1.48)
    rect(s, x, Inches(2.0), Inches(1.36), Inches(2.2), c, MSO_SHAPE.RECTANGLE, radius=0.1)
    text(s, x + Inches(0.15), Inches(3.5), Inches(1.2), Inches(0.6), [[(nme, tc)], [(hx, tc)]], 11, bold=True)
text(s, Inches(5.4), Inches(4.6), Inches(7.2), Inches(2), [[("Poppins", NUIT)]], 26, bold=True)
text(s, Inches(5.4), Inches(5.15), Inches(7.2), Inches(1.4), "Une seule police. Fond blanc, angles nets, une seule photo forte par écran. Bleu nuit pour la structure, bordeaux pour l'action, bleu ciel pour l'interaction, or pour la confiance. Effets souris : curseur personnalisé, lueur qui suit la souris, menus au survol, boutons magnétiques.", 14, MUTED, line=1.3)
footer(s, n)

# 8b — Back-office super-admin
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Back-office")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Le super-admin voit et gère tout.", 32, NUIT, True)
s.shapes.add_picture(SCR + "a-dashboard.png", Inches(0.8), Inches(1.95), Inches(7.2))
mods = [("Pilotage", "Tableau de bord, statistiques"), ("Comptes", "Utilisateurs, pros, vérifications, entreprises, églises"), ("Contenus", "Annonces, publications, signalements, éditorial, catégories"),
        ("Modération", "Signalements, activités suspectes"), ("Plateforme", "Pays et villes, activités suspectes, rôles, journal, paramètres"), ("Rôles", "Super admin · Modérateur · Gest. pro · Gest. communauté")]
for i, (t, d) in enumerate(mods):
    y = Inches(1.95 + i * 0.75)
    rect(s, Inches(8.4), y, Inches(0.05), Inches(0.6), SKY)
    text(s, Inches(8.6), y, Inches(4), Inches(0.3), t, 14, NUIT, True)
    text(s, Inches(8.6), y + Inches(0.3), Inches(4), Inches(0.3), d, 11, MUTED)
footer(s, n)

# 9 — Modèle de lancement
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Modèle de lancement")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Gratuit, sans paiement en ligne.", 32, NUIT, True)
tiers = [("Pour tous", ["Profil communautaire", "Consultation et recherche", "Messagerie", "Publication d'annonces"], False),
         ("Pour les pros", ["Profil professionnel", "Espace pro facultatif", "Demandes et devis", "Badge vérifié"], True),
         ("Pour les structures", ["Page entreprise ou église", "Offres d'emploi", "Appels d'offres", "Besoins et événements"], False)]
for i, (t, f, hi) in enumerate(tiers):
    x = Inches(0.8 + i * 4.0); y = Inches(2.0)
    r = rect(s, x, y, Inches(3.75), Inches(4.3), NUIT if hi else WHITE); r.line.color.rgb = LINE
    tc = WHITE if hi else NUIT
    text(s, x + Inches(0.35), y + Inches(0.35), Inches(3), Inches(0.3), t.upper(), 11, SKY if hi else WINE, True, spacing=200)
    text(s, x + Inches(0.35), y + Inches(0.75), Inches(3.2), Inches(0.7), "Gratuit", 28, tc, True)
    bullets(s, x + Inches(0.35), y + Inches(1.8), Inches(3), f, 14, tc, SKY if hi else WINE)
text(s, Inches(0.8), Inches(6.5), Inches(11.5), Inches(0.5), "Aucun prix affiché, aucune commission : les membres se contactent directement. Des options pourront être activées plus tard depuis le back-office.", 12, MUTED)
footer(s, n)

# 10 — Stack
s = new(NUIT9)
eyebrow(s, Inches(0.8), Inches(0.6), "Technique", GOLD)
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Une stack moderne, à 0 € pour démarrer.", 32, WHITE, True)
rows = [("Frontend", "React 18 · TypeScript · Tailwind · Framer Motion", "—"), ("Hébergement", "Vercel", "0 € (Hobby)"), ("Base de données", "Supabase : PostgreSQL, Auth, Storage, Realtime", "0 € (Free)"),
        ("Géolocalisation", "PostGIS + Leaflet, tuiles OpenStreetMap / CARTO", "0 €"), ("Sécurité", "RLS sur toutes les tables, rôles, journal admin", "inclus"), ("Paiement", "Aucun au lancement (mise en relation directe)", "—"), ("IA", "Assistant KOINÉO (phase 3)", "à l'usage")]
for i, (a, b, c) in enumerate(rows):
    y = Inches(2.05 + i * 0.66)
    rect(s, Inches(0.8), y + Inches(0.58), Inches(11.7), Emu(9000), RGBColor(0x2A, 0x44, 0x68))
    text(s, Inches(0.8), y + Inches(0.15), Inches(2.6), Inches(0.4), a, 15, GOLD, True)
    text(s, Inches(3.5), y + Inches(0.15), Inches(6.6), Inches(0.4), b, 15, WHITE)
    text(s, Inches(10.2), y + Inches(0.15), Inches(2.3), Inches(0.4), c, 15, RGBColor(0xB5, 0xC0, 0xCF), align=PP_ALIGN.RIGHT)
footer(s, n, True)

# 11 — Plan de dev
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Plan de développement")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "De la démo à l'écosystème.", 32, NUIT, True)
phases = [("Sprint 0", "Livré", "Design system, en-tête à catégories, landing, 30 pages, authentification, back-office super-admin (20 écrans), schéma Supabase + RLS", SKY),
          ("Phase 1 · MVP", "8 semaines", "Auth réelle, profils, marketplace, recherche, messagerie temps réel, avis, KOINÉO Map, églises, back-office", WINE),
          ("Phase 2 · Commercial", "10 semaines", "Demandes, réservations, devis, appels d'offres, emploi, notifications", NUIT),
          ("Phase 3 · Écosystème", "12 semaines", "Troc, solidarité complète, assistant IA, réseau avancé, apps iOS/Android, international", RGBColor(0x7F, 0x93, 0xB0))]
rect(s, Inches(0.8), Inches(2.6), Inches(11.7), Inches(0.05), RGBColor(0xDE, 0xD8, 0xCE))
for i, (t, d, c, col) in enumerate(phases):
    x = Inches(0.8 + i * 2.95)
    rect(s, x, Inches(2.48), Inches(0.3), Inches(0.3), col, MSO_SHAPE.OVAL)
    text(s, x, Inches(3.0), Inches(2.7), Inches(0.3), d.upper(), 10, WINE, True, spacing=150)
    text(s, x, Inches(3.35), Inches(2.7), Inches(0.5), t, 19, NUIT, True)
    text(s, x, Inches(3.95), Inches(2.7), Inches(2.5), c, 13, MUTED, line=1.3)
footer(s, n)

# 11b — Toute l'application, page par page (vue d'ensemble ; le détail est dans le Guide fonctionnel)
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from app_pages import SECTIONS, PAGES

s = new(NUIT9)
eyebrow(s, Inches(0.8), Inches(2.4), "Toute l'application", SKY)
text(s, Inches(0.8), Inches(2.8), Inches(11), Inches(1.4), "Page par page, ce que chaque écran apporte.", 40, WHITE, True, line=1.05)
text(s, Inches(0.8), Inches(4.4), Inches(10), Inches(1), f"{len(PAGES)} écrans, du visiteur au super-admin. Le détail de chaque fonctionnalité est dans le Guide fonctionnel (KOINEO_Guide_Fonctionnel.pptx).", 16, RGBColor(0xB5, 0xC0, 0xCF), line=1.3)
footer(s, n, True)
for k in range(0, len(PAGES), 6):
    grp = PAGES[k:k + 6]
    s = new()
    secs = sorted({SECTIONS[p["sec"]][0] for p in grp}, key=lambda x: [a[0] for a in SECTIONS].index(x))
    eyebrow(s, Inches(0.6), Inches(0.4), "Toute l'application · " + " / ".join(secs))
    for i, p in enumerate(grp):
        x, y = Inches(0.6 + (i % 3) * 4.1), Inches(0.85 + (i // 3) * 3.05)
        f = p["shots"][0]; path = SCR + f + ".png"
        im = Image.open(path); iw, ih = im.size
        bw, bh = Inches(3.9), Inches(2.0)
        if f.startswith("m-"):
            pic = s.shapes.add_picture(path, x, y, None, bh); pic.crop_bottom = 0; 
        else:
            pic = s.shapes.add_picture(path, x, y, bw); h = pic.height
            if h > bh: pic.crop_bottom = 1 - bh / h; pic.height = bh
        pic.line.color.rgb = LINE
        text(s, x, y + Inches(2.1), Inches(3.9), Inches(0.3), f"{k+i+1:02d}  ·  {p['title']}", 12.5, NUIT, True)
        text(s, x, y + Inches(2.42), Inches(3.9), Inches(0.5), p["short"], 10.5, MUTED, line=1.15)
    footer(s, n)

# 12 — Indicateurs
s = new()
eyebrow(s, Inches(0.8), Inches(0.6), "Indicateurs de succès")
text(s, Inches(0.8), Inches(0.95), Inches(11), Inches(0.8), "Mesurer ce qui compte : les connexions réelles.", 32, NUIT, True)
kpis = ["Membres inscrits", "Profils pro actifs", "Entreprises", "Églises référencées", "Annonces publiées", "Demandes de devis", "Mises en relation", "Demandes abouties", "Taux de conversion", "Rétention J30", "Actifs par ville", "Connexions via la carte"]
for i, k in enumerate(kpis):
    x = Inches(0.8 + (i % 4) * 2.95); y = Inches(2.1 + (i // 4) * 1.4)
    rect(s, x, y, Inches(2.75), Inches(1.2), WHITE).line.color.rgb = LINE
    text(s, x + Inches(0.25), y + Inches(0.2), Inches(2.3), Inches(0.3), f"{i+1:02d}", 12, GOLD, True)
    text(s, x + Inches(0.25), y + Inches(0.55), Inches(2.4), Inches(0.5), k, 15, NUIT, True)
footer(s, n)

# 13 — Clôture
s = new(NUIT9)
pic_cover(s, IMG + "community-sunset.jpg", 0, 0, W, H)
rect(s, 0, 0, W, H, NUIT9, alpha=0.65)
text(s, Inches(1.5), Inches(1.6), Inches(10.3), Inches(1), "« Car là où deux ou trois sont assemblés en mon nom, je suis au milieu d'eux. »", 22, RGBColor(0xE6, 0xEA, 0xF0), align=PP_ALIGN.CENTER)
text(s, Inches(1.5), Inches(2.5), Inches(10.3), Inches(0.4), "MATTHIEU 18:20", 11, GOLD, True, PP_ALIGN.CENTER, spacing=300)
text(s, Inches(1), Inches(3.4), Inches(11.3), Inches(2), [[("Les talents se rencontrent.", WHITE)], [("Les opportunités circulent.", GOLD)], [("La communauté grandit.", WHITE)]], 40, bold=True, align=PP_ALIGN.CENTER, line=1.05)
logo_tile(s, Inches(5.65), Inches(6.0), 0.55); text(s, Inches(6.35), Inches(6.12), Inches(3), Inches(0.4), "KOINÉO", 18, WHITE, True, spacing=400)

prs.save("docs/KOINEO_Presentation.pptx")
print("pptx ok", n, "slides")
