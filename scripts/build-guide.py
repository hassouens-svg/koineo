"""Génère docs/KOINEO_Guide_Fonctionnel.pptx : la vision et toute l'application, page par page,
fonctionnalité par fonctionnalité, avec la valeur ajoutée de chacune."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import pptx_kit as K
from pptx_kit import *
from app_pages import SECTIONS, PAGES, VALUE_TABLE

GREY = RGBColor(0xF6, 0xF7, 0xF9)
SEC_COL = [SKY7, WINE, NUIT, GOLD, NUIT9]


def shot(s, f, x, y, w=None, h=None):
    p = s.shapes.add_picture(SCR + f + ".png", x, y, w, h)
    p.line.color.rgb = LINE; p.line.width = Pt(0.75)
    return p


def shot_box(s, f, x, y, w, h):
    """Capture ajustée dans un cadre (sans déformation), alignée en haut."""
    im = Image.open(SCR + f + ".png"); iw, ih = im.size
    if iw / ih > w / h: return shot(s, f, x, y, w=w)
    return shot(s, f, x, y, h=h)


def title_block(s, eb, t, sub=None, dark=False):
    eyebrow(s, Inches(0.6), Inches(0.45), eb, SKY if dark else SKY7)
    text(s, Inches(0.6), Inches(0.75), Inches(12), Inches(0.7), t, 28, WHITE if dark else NUIT, True)
    if sub: text(s, Inches(0.6), Inches(1.4), Inches(11.5), Inches(0.6), sub, 13, RGBColor(0xB5, 0xC0, 0xCF) if dark else MUTED, line=1.25)


# ─────────────── COUVERTURE ───────────────
s = new(NUIT9)
pic_cover(s, IMG + "hero-worship.jpg", 0, 0, W, H)
rect(s, 0, 0, W, H, NUIT9, alpha=0.7)
logo_tile(s, Inches(0.8), Inches(0.7)); text(s, Inches(1.6), Inches(0.82), Inches(4), Inches(0.4), "KOINÉO", 20, WHITE, True, spacing=400)
eyebrow(s, Inches(0.8), Inches(3.0), "Guide fonctionnel · Décembre 2026", SKY)
text(s, Inches(0.8), Inches(3.4), Inches(11.5), Inches(2), [[("Toute l'application,", WHITE)], [("page par page.", GOLD)]], 50, bold=True, line=1.0)
text(s, Inches(0.8), Inches(5.2), Inches(9), Inches(1), "La vision, le parcours utilisateur, chaque fonctionnalité et ce qu'elle apporte : aux membres, aux professionnels, aux églises et à KOINÉO.", 17, RGBColor(0xDD, 0xE3, 0xEA), line=1.25)

# ─────────────── SOMMAIRE ───────────────
s = new()
title_block(s, "Sommaire", "Ce que contient ce guide.")
parts = [("01", "La vision", "Concept, Koinonia, public, déploiement, les 6 pôles"), ("02", "Le parcours utilisateur", "Du visiteur au membre, au pro, à l'administrateur")]
parts += [(f"{i+3:02d}", f"{a} — {b}", f"{sum(1 for p in PAGES if p['sec']==i)} pages détaillées") for i, (a, b, _) in enumerate(SECTIONS)]
parts += [("08", "La valeur ajoutée", "Fonction par fonction, ce que ça apporte et ce que ça rapporte")]
for i, (nb, t, d) in enumerate(parts):
    col, row = i // 4, i % 4
    x, y = Inches(0.6 + col * 6.2), Inches(2.0 + row * 1.15)
    rect(s, x, y, Inches(5.9), Inches(0.01), LINE)
    text(s, x, y + Inches(0.2), Inches(0.8), Inches(0.5), nb, 22, SKY, True)
    text(s, x + Inches(0.9), y + Inches(0.18), Inches(5), Inches(0.4), t, 16, NUIT, True)
    text(s, x + Inches(0.9), y + Inches(0.55), Inches(5), Inches(0.4), d, 11.5, MUTED)
footer(s, K.n)

# ─────────────── VISION ───────────────
s = new()
pic_cover(s, IMG + "community-sunset.jpg", Inches(8.3), 0, Inches(5.033), H)
eyebrow(s, Inches(0.6), Inches(0.6), "01 · La vision")
text(s, Inches(0.6), Inches(0.95), Inches(7.3), Inches(1.4), "Bien plus qu'un annuaire : une infrastructure communautaire.", 28, NUIT, True, line=1.05)
text(s, Inches(0.6), Inches(2.4), Inches(7.2), Inches(1), "KOINÉO est une plateforme numérique communautaire, professionnelle et commerciale destinée à la communauté chrétienne francophone. Elle réunit dans une seule application le commerce, les services, l'entrepreneuriat, l'emploi, la solidarité, la géolocalisation et la vie des églises.", 13, MUTED, line=1.3)
rect(s, Inches(0.6), Inches(3.75), Inches(0.06), Inches(2.9), WINE)
text(s, Inches(0.9), Inches(3.7), Inches(6), Inches(0.6), "κοινωνία", 30, GOLD)
text(s, Inches(0.9), Inches(4.35), Inches(6.9), Inches(0.8), "Le nom s'inspire de Koinonia, un terme grec associé à la communion, au partage et à la fraternité. Il évoque :", 13, NUIT, line=1.3)
bullets(s, Inches(0.9), Inches(5.1), Inches(6.5), ["La connexion entre les personnes", "La solidarité et le partage", "Les relations professionnelles", "La communauté et la collaboration"], 13, NUIT, SKY, 0.36)
footer(s, K.n)

s = new()
title_block(s, "01 · La vision", "Pour qui, et où.")
pub = ["Particuliers", "Professionnels et indépendants", "Entreprises", "Églises", "Associations", "Jeunes en recherche d'emploi ou de stage"]
text(s, Inches(0.6), Inches(1.8), Inches(5), Inches(0.4), "Public cible", 15, WINE, True)
bullets(s, Inches(0.6), Inches(2.3), Inches(5.3), pub, 14, NUIT, SKY, 0.45)
text(s, Inches(6.8), Inches(1.8), Inches(5), Inches(0.4), "Déploiement", 15, WINE, True)
for i, (ph, z, d) in enumerate([("Phase 1", "France", "Dijon en ville pilote, puis les grandes villes"), ("Phase 2", "Belgique, Suisse", "Les pays francophones d'Europe"), ("Phase 3", "Afrique francophone", "Les communautés les plus dynamiques"), ("Phase 4", "Canada", "Québec et communautés francophones")]):
    y = Inches(2.3 + i * 1.05)
    rect(s, Inches(6.8), y, Inches(0.14), Inches(0.14), SKY if i == 0 else LINE, MSO_SHAPE.OVAL)
    if i < 3: rect(s, Inches(6.86), y + Inches(0.18), Inches(0.02), Inches(0.85), LINE)
    text(s, Inches(7.15), y - Inches(0.06), Inches(5), Inches(0.35), f"{ph} · {z}", 14, NUIT, True)
    text(s, Inches(7.15), y + Inches(0.3), Inches(5), Inches(0.35), d, 12, MUTED)
rect(s, Inches(0.6), Inches(6.15), Inches(12.1), Inches(0.7), GREY)
text(s, Inches(0.9), Inches(6.33), Inches(11.5), Inches(0.7), [[("Promesse : ", WINE), ("« Les talents se rencontrent. Les opportunités circulent. La communauté grandit. »", NUIT)]], 15, bold=True)
footer(s, K.n)

s = new()
title_block(s, "01 · La vision", "Six pôles, une seule application.")
poles = [("01", "Marketplace", "Acheter, vendre, proposer, louer", "market"), ("02", "Business Network", "Réseau pro, partenariats, appels d'offres", "business"), ("03", "Emploi", "CDI, alternance, stages, freelance", "jobs"),
         ("04", "Solidarité", "Entraide, troc de compétences, collectes", "solidarity"), ("05", "KOINÉO Map", "La communauté autour de soi", "map"), ("06", "Églises", "Pages officielles, besoins, événements", "churches")]
for i, (nb, t, d, _) in enumerate(poles):
    x, y = Inches(0.6 + (i % 3) * 4.1), Inches(1.8 + (i // 3) * 2.5)
    r = rect(s, x, y, Inches(3.9), Inches(2.25), WHITE); r.line.color.rgb = LINE
    rect(s, x, y, Inches(3.9), Inches(0.05), SKY if i % 2 else WINE)
    text(s, x + Inches(0.3), y + Inches(0.35), Inches(1), Inches(0.5), nb, 24, GOLD, True)
    text(s, x + Inches(0.3), y + Inches(1.0), Inches(3.4), Inches(0.4), t, 18, NUIT, True)
    text(s, x + Inches(0.3), y + Inches(1.45), Inches(3.4), Inches(0.6), d, 12.5, MUTED)
footer(s, K.n)

# ─────────────── PARCOURS ───────────────
s = new(NUIT9)
title_block(s, "02 · Le parcours utilisateur", "Du visiteur au membre.", "On découvre librement ; le compte n'est demandé qu'au moment d'agir.", dark=True)
steps = [("Ouverture", "Le logo s'assemble"), ("Accueil", "Catégories visibles, menu au survol"), ("Découverte", "Annonces, pros, églises, carte"), ("Action", "Contacter, devis, favori, postuler"),
         ("Inscription", "3 étapes, consentements"), ("Accueil membre", "Le même site, personnalisé"), ("Mise en relation", "Messages, demande, avis")]
for i, (t, d) in enumerate(steps):
    x = Inches(0.6 + i * 1.77)
    rect(s, x, Inches(2.6), Inches(1.6), Inches(0.03), SKY if i < 4 else GOLD)
    rect(s, x, Inches(2.48), Inches(0.28), Inches(0.28), SKY if i < 4 else GOLD, MSO_SHAPE.OVAL)
    text(s, x, Inches(2.52), Inches(0.28), Inches(0.22), str(i + 1), 10, NUIT9, True, PP_ALIGN.CENTER)
    text(s, x, Inches(2.95), Inches(1.65), Inches(0.4), t, 14, WHITE, True)
    text(s, x, Inches(3.35), Inches(1.6), Inches(0.8), d, 11, RGBColor(0xB5, 0xC0, 0xCF), line=1.2)
for i, f in enumerate(["d-mega", "d-listing", "d-auth", "d-home"]):
    shot_box(s, f, Inches(0.6 + i * 3.08), Inches(4.5), Inches(2.95), Inches(2.3))
footer(s, K.n, True)

s = new()
title_block(s, "02 · Le parcours utilisateur", "Quatre profils, quatre chemins.")
roles = [("Membre", SKY7, ["Cherche un service ou une église", "Contacte, enregistre, s'inscrit", "Reçoit des recommandations", "Laisse un avis vérifié"]),
         ("Professionnel", WINE, ["Clique sur « Proposer »", "Publie en 4 étapes (assistant)", "Annonce vérifiée puis en ligne", "Répond aux demandes dans son espace pro"]),
         ("Église / association", GOLD, ["Crée sa page à l'inscription", "Est vérifiée (statuts)", "Publie besoins et événements", "Reçoit les propositions des prestataires"]),
         ("Super-admin", NUIT, ["Ouvre le tableau de bord", "Traite vérifications et signalements", "Pilote catégories, villes, contenus", "Trace tout dans le journal"])]
for i, (t, c, it) in enumerate(roles):
    x = Inches(0.6 + i * 3.1)
    r = rect(s, x, Inches(1.8), Inches(2.9), Inches(4.8), WHITE); r.line.color.rgb = LINE
    rect(s, x, Inches(1.8), Inches(2.9), Inches(0.06), c)
    text(s, x + Inches(0.25), Inches(2.1), Inches(2.5), Inches(0.4), t, 17, NUIT, True)
    for j, st in enumerate(it):
        y = Inches(2.8 + j * 0.92)
        text(s, x + Inches(0.25), y, Inches(0.4), Inches(0.4), f"{j+1}", 20, c, True)
        text(s, x + Inches(0.7), y + Inches(0.04), Inches(2.05), Inches(0.8), st, 12.5, NUIT, line=1.2)
footer(s, K.n)


# ─────────────── PAGES ───────────────
def section_slide(i):
    a, b, d = SECTIONS[i]
    s = new(NUIT9)
    text(s, Inches(0.6), Inches(1.4), Inches(3), Inches(1.5), f"{i+3:02d}", 96, SKY, True)
    text(s, Inches(0.6), Inches(3.1), Inches(7), Inches(0.6), a, 40, WHITE, True)
    text(s, Inches(0.6), Inches(3.85), Inches(7), Inches(0.5), b, 20, GOLD)
    text(s, Inches(0.6), Inches(4.6), Inches(6.3), Inches(1.2), d, 14, RGBColor(0xB5, 0xC0, 0xCF), line=1.3)
    pages = [p for p in PAGES if p["sec"] == i]
    for j, p in enumerate(pages):
        col, row = j // 10, j % 10
        x, y = Inches(7.4 + col * 2.95), Inches(1.0 + row * 0.55)
        text(s, x, y, Inches(0.5), Inches(0.3), f"{j+1:02d}", 11, SKY, True)
        text(s, x + Inches(0.45), y - Inches(0.02), Inches(2.3), Inches(0.6), p["title"], 12, WHITE, line=1.1)
    footer(s, K.n, True)


def page_slide(p, idx):
    a = SECTIONS[p["sec"]][0]
    s = new()
    eyebrow(s, Inches(0.6), Inches(0.45), f"{a} · {idx:02d}", SEC_COL[p["sec"]] if p["sec"] != 3 else WINE)
    text(s, Inches(0.6), Inches(0.75), Inches(5.6), Inches(0.9), p["title"], 24, NUIT, True, line=1.0)
    text(s, Inches(0.6), Inches(1.5), Inches(5.6), Inches(0.3), p["route"], 10, SKY7, spacing=50)
    text(s, Inches(0.6), Inches(1.85), Inches(5.5), Inches(0.85), p["purpose"], 12, MUTED, line=1.25)
    text(s, Inches(0.6), Inches(2.75), Inches(5), Inches(0.3), "FONCTIONNALITÉS", 9.5, WINE, True, spacing=200)
    feats = p["feats"]; gap = 0.36 if len(feats) <= 5 else 0.33
    for j, f in enumerate(feats):
        y = Inches(3.08 + j * gap)
        rect(s, Inches(0.6), y + Inches(0.08), Inches(0.07), Inches(0.07), SKY)
        text(s, Inches(0.82), y, Inches(5.3), Inches(0.35), f, 11, NUIT)
    # valeur ajoutée
    vy = Inches(5.25)
    if p["user"] != "—":
        boxes = [("POUR LE MEMBRE", p["user"], SKY7), ("POUR KOINÉO", p["koineo"], WINE)]
    else:
        boxes = [("CE QUE ÇA APPORTE À L'ÉQUIPE", p["koineo"], WINE)]
    bw = 5.5 / len(boxes)
    for j, (lb, tx, c) in enumerate(boxes):
        x = Inches(0.6 + j * (bw + 0.1))
        rect(s, x, vy, Inches(bw - 0.05), Inches(1.45), GREY)
        rect(s, x, vy, Inches(0.05), Inches(1.45), c)
        text(s, x + Inches(0.2), vy + Inches(0.15), Inches(bw - 0.35), Inches(0.3), lb, 9, c, True, spacing=150)
        text(s, x + Inches(0.2), vy + Inches(0.45), Inches(bw - 0.35), Inches(0.95), tx, 11, NUIT, line=1.2)
    # captures
    sh = p["shots"]; main = sh[0]
    if main.startswith("m-"):
        shot_box(s, main, Inches(7.4), Inches(0.5), Inches(3.0), Inches(6.3))
    else:
        shot_box(s, main, Inches(6.5), Inches(0.6), Inches(6.25), Inches(3.95))
    for f in sh[1:]:
        if f.startswith("m-"):
            shot_box(s, f, Inches(11.0), Inches(2.9), Inches(1.75), Inches(3.85))
        else:
            shot_box(s, f, Inches(8.9), Inches(4.75), Inches(3.85), Inches(2.1))
    if len(sh) == 2 and not main.startswith("m-") and not sh[1].startswith("m-"):
        text(s, Inches(6.5), Inches(4.75), Inches(2.25), Inches(0.3), "EN UNE PHRASE", 9, SKY7, True, spacing=150)
        text(s, Inches(6.5), Inches(5.05), Inches(2.25), Inches(1.7), p["short"], 13, NUIT, True, line=1.15)
    if len(sh) == 1 and not main.startswith("m-"):
        text(s, Inches(6.5), Inches(4.75), Inches(6.2), Inches(0.3), "EN UNE PHRASE", 9, SKY7, True, spacing=150)
        text(s, Inches(6.5), Inches(5.05), Inches(6.2), Inches(1.2), p["short"], 18, NUIT, True, line=1.15)
    footer(s, K.n)


for i in range(len(SECTIONS)):
    section_slide(i)
    for j, p in enumerate([p for p in PAGES if p["sec"] == i]):
        page_slide(p, j + 1)

# ─────────────── MOBILE ───────────────
s = new(GREY)
title_block(s, "Mobile", "La même application, dans la poche.", "Le site s'adapte au téléphone et s'installe comme une application (PWA), sans passer par les stores.")
for i, f in enumerate(["m-landing", "m-market", "m-listing", "m-map-profile", "m-messages", "m-me"]):
    shot_box(s, f, Inches(0.6 + i * 2.07), Inches(2.25), Inches(1.9), Inches(4.5))
footer(s, K.n)

# ─────────────── VALEUR AJOUTÉE ───────────────
s = new(NUIT9)
text(s, Inches(0.6), Inches(1.4), Inches(3), Inches(1.5), "08", 96, SKY, True)
text(s, Inches(0.6), Inches(3.1), Inches(9), Inches(0.6), "La valeur ajoutée", 40, WHITE, True)
text(s, Inches(0.6), Inches(3.85), Inches(9), Inches(0.5), "Fonction par fonction : ce que ça apporte et ce que ça rapporte.", 20, GOLD)
footer(s, K.n, True)

for part in range(2):
    rows = VALUE_TABLE[part * 8:(part + 1) * 8]
    s = new()
    title_block(s, f"08 · La valeur ajoutée · {part+1}/2", "Chaque fonctionnalité a une raison d'être.")
    cols = [("Fonctionnalité", 0.6, 3.3), ("Pour qui", 3.95, 1.8), ("Ce que ça apporte", 5.85, 3.4), ("Ce que ça rapporte à KOINÉO", 9.35, 3.4)]
    for t, x, w in cols:
        text(s, Inches(x), Inches(1.75), Inches(w), Inches(0.3), t.upper(), 9, WINE, True, spacing=150)
    for i, r in enumerate(rows):
        y = Inches(2.15 + i * 0.6)
        rect(s, Inches(0.6), y - Inches(0.08), Inches(12.15), Inches(0.01), LINE)
        for j, (t, x, w) in enumerate(cols):
            text(s, Inches(x), y, Inches(w - 0.1), Inches(0.5), r[j], 11.5, NUIT if j != 1 else SKY7, j == 0, line=1.1)
    footer(s, K.n)

s = new()
title_block(s, "08 · La valeur ajoutée", "Ce que KOINÉO apporte à chacun.")
aud = [("Membres", SKY7, ["Trouver un service de confiance près de chez soi", "Contacter sans intermédiaire ni frais", "Rencontrer la communauté locale", "S'entraider"]),
       ("Professionnels", WINE, ["Une vitrine gratuite", "Des demandes qualifiées", "Un badge vérifié qui rassure", "Un réseau d'affaires"]),
       ("Entreprises", NUIT, ["Recruter en confiance", "Publier des appels d'offres", "Trouver des partenaires", "Une page entreprise"]),
       ("Églises", GOLD, ["Une page officielle", "Des talents pour leurs besoins", "Faire connaître leurs événements", "Relier leurs membres"]),
       ("Communauté", SKY, ["Les talents restent dans la communauté", "Plus de solidarité", "Plus d'opportunités", "La communauté grandit"])]
for i, (t, c, it) in enumerate(aud):
    x = Inches(0.6 + i * 2.47)
    rect(s, x, Inches(1.85), Inches(2.3), Inches(0.06), c)
    text(s, x, Inches(2.05), Inches(2.3), Inches(0.4), t, 17, NUIT, True)
    for j, v in enumerate(it):
        text(s, x, Inches(2.7 + j * 0.95), Inches(2.25), Inches(0.85), v, 12.5, NUIT, line=1.2)
        rect(s, x, Inches(2.7 + j * 0.95) + Inches(0.85), Inches(2.3), Inches(0.01), LINE)
footer(s, K.n)

s = new()
title_block(s, "08 · La valeur ajoutée", "Ce que ça rapporte à KOINÉO.", "Au lancement, tout est gratuit et sans paiement en ligne. Ce que KOINÉO gagne d'abord, c'est une communauté active et la preuve de sa valeur.")
gains = [("Une communauté", "Des membres inscrits ville par ville, des églises qui amènent leurs fidèles."),
         ("Des preuves", "12 indicateurs mesurés : mises en relation, demandes abouties, rétention, connexions via la carte."),
         ("La confiance", "Vérifications, modération, avis réels, RGPD : la marque devient une référence."),
         ("Des partenaires", "Églises, fédérations, associations et entreprises : des appuis pour le déploiement."),
         ("Une base pour demain", "Quand la communauté sera installée : options de visibilité et offres activables depuis le back-office."),
         ("Un coût maîtrisé", "Vercel et Supabase gratuits au démarrage : 0 € d'infrastructure pendant le lancement.")]
for i, (t, d) in enumerate(gains):
    x, y = Inches(0.6 + (i % 3) * 4.1), Inches(2.3 + (i // 3) * 2.2)
    r = rect(s, x, y, Inches(3.9), Inches(1.95), WHITE); r.line.color.rgb = LINE
    text(s, x + Inches(0.3), y + Inches(0.25), Inches(1), Inches(0.4), f"{i+1:02d}", 14, GOLD, True)
    text(s, x + Inches(0.3), y + Inches(0.6), Inches(3.4), Inches(0.4), t, 16, NUIT, True)
    text(s, x + Inches(0.3), y + Inches(1.0), Inches(3.4), Inches(0.9), d, 11.5, MUTED, line=1.2)
footer(s, K.n)

s = new()
title_block(s, "Confiance", "La confiance, construite à chaque étape.")
trust = [("Vérification", "Trois niveaux : profil créé, identité vérifiée, professionnel ou église vérifiée."), ("Modération", "Annonces vérifiées avant publication, mots interdits, signalements traités et tracés."),
         ("Vie privée", "Carte invisible par défaut, position approximative, consentements séparés, export et suppression des données."), ("Sécurité", "Règles d'accès sur chaque table (RLS), 4 rôles admin, double authentification, journal.")]
for i, (t, d) in enumerate(trust):
    y = Inches(1.9 + i * 1.2)
    rect(s, Inches(0.6), y, Inches(0.06), Inches(0.9), SKY)
    text(s, Inches(0.9), y, Inches(5.5), Inches(0.4), t, 17, NUIT, True)
    text(s, Inches(0.9), y + Inches(0.42), Inches(5.6), Inches(0.6), d, 12, MUTED, line=1.2)
shot_box(s, "a-verifs", Inches(6.9), Inches(1.9), Inches(5.85), Inches(3.7))
footer(s, K.n)

# ─────────────── CLÔTURE ───────────────
s = new(NUIT9)
pic_cover(s, IMG + "community-sunset.jpg", 0, 0, W, H)
rect(s, 0, 0, W, H, NUIT9, alpha=0.66)
text(s, Inches(1), Inches(2.4), Inches(11.3), Inches(2), [[("Les talents se rencontrent.", WHITE)], [("Les opportunités circulent.", GOLD)], [("La communauté grandit.", WHITE)]], 40, bold=True, align=PP_ALIGN.CENTER, line=1.05)
text(s, Inches(1), Inches(4.7), Inches(11.3), Inches(0.4), "koineo.vercel.app", 14, SKY, True, PP_ALIGN.CENTER, spacing=200)
logo_tile(s, Inches(5.65), Inches(6.0), 0.55); text(s, Inches(6.35), Inches(6.12), Inches(3), Inches(0.4), "KOINÉO", 18, WHITE, True, spacing=400)

prs.save("docs/KOINEO_Guide_Fonctionnel.pptx")
print("guide ok", K.n, "slides")
