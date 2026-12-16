// Pages du mode lancement : uniquement des contenus réels, et l'aide aux membres.
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, HeartHandshake, HelpCircle, Mail, Rocket, ShoppingBag, Store } from "lucide-react";
import { useSession } from "../lib/session";
import { listProducts, useQuery } from "../lib/shop";
import { useTremplin } from "../lib/tremplin";
import { ProductCard } from "./Shop";

/* ───────────── Rubrique pas encore ouverte ───────────── */
const SOON: Record<string, string> = {
  "Marketplace": "Les annonces de services entre membres : prestations, location, devis.",
  "Annuaire des pros": "Trouver un professionnel de confiance de la communauté, près de chez vous.",
  "Business": "Le réseau des entrepreneurs : pages entreprise, partenaires, appels d'offres.",
  "Emploi": "Offres d'emploi, missions freelance, stages et alternances.",
  "Solidarité": "Dons d'objets, troc de compétences, besoins et bénévolat.",
  "Églises": "La page de chaque église, ses événements et ses besoins.",
  "Événements": "L'agenda des événements de la communauté.",
  "Entreprises": "Les entreprises de la communauté et leurs offres.",
  "KOINÉO Map": "La carte de la communauté autour de vous.",
  "Messagerie": "Échanger directement avec les membres.",
  "Recherche": "La recherche dans toute la communauté.",
  "Espace professionnel": "Gérer votre activité de professionnel sur KOINÉO.",
};

export function ComingSoon({ pole }: { pole: string }) {
  const s = useSession();
  return (
    <div className="wrap py-14 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="eyebrow">Bientôt sur KOINÉO</div>
        <h1 className="title mt-3 text-[30px] sm:text-[40px]">{pole} arrive bientôt</h1>
        <p className="mt-4 text-[16px] text-nuit-400">{SOON[pole] ?? "Cette rubrique ouvre très prochainement."} Nous l'ouvrons dès que les premiers membres sont là.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {!s && <Link to="/inscription" className="btn-accent">Créer mon compte</Link>}
          <Link to="/marketplace" className="btn-primary"><ShoppingBag className="h-4 w-4" />Voir la Marketplace</Link>
          <Link to="/tremplin" className="btn-ghost"><Rocket className="h-4 w-4" />KOINÉO Tremplin</Link>
        </div>
        <p className="mt-6 text-[13px] text-nuit-300">Déjà ouverts : la Marketplace, Solidarité, KOINÉO Tremplin et votre espace membre.</p>
      </div>
    </div>
  );
}

/* ───────────── Sections réelles ───────────── */
export function LatestProducts({ title = "Dernières nouveautés des boutiques" }: { title?: string }) {
  const [products] = useQuery(() => listProducts({ limit: 10 }), []);
  return (
    <section className="wrap pt-12 sm:pt-16">
      <div className="flex items-end justify-between gap-4"><h2 className="title text-[24px] sm:text-[30px]">{title}</h2><Link to="/marketplace" className="flex shrink-0 items-center gap-1 text-[14px] font-medium text-ciel-600">Tout voir <ArrowRight className="h-4 w-4" /></Link></div>
      {products?.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*]:min-w-0">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="mt-6 flex flex-col items-start gap-4 border border-dashed border-nuit-200 p-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-[15px] text-nuit-500">Les premières boutiques ouvrent. Vous vendez quelque chose ? Soyez parmi les premiers.</p><Link to="/ma-boutique" className="btn-primary shrink-0"><Store className="h-4 w-4" />Ouvrir ma boutique</Link></div>
      )}
    </section>
  );
}

export function LiveProjects() {
  const t = useTremplin();
  const list = t.projects.filter((p) => p.live).slice(0, 3);
  return (
    <section className="wrap pt-12 sm:pt-16">
      <div className="flex items-end justify-between gap-4"><h2 className="title text-[24px] sm:text-[30px]">Projets à accompagner</h2><Link to="/tremplin" className="flex shrink-0 items-center gap-1 text-[14px] font-medium text-ciel-600">KOINÉO Tremplin <ArrowRight className="h-4 w-4" /></Link></div>
      {list.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-3">{list.map((p) => (
          <Link key={p.id} to={`/tremplin/${p.id}`} className="card card-hover overflow-hidden"><div className="aspect-[16/9] bg-nuit-50">{p.photo && <img src={p.photo} alt="" className="img-cover" />}</div><div className="p-4"><div className="text-[16px] font-semibold">{p.name}</div><p className="mt-1 line-clamp-2 text-[14px] text-nuit-400">{p.pitch}</p></div></Link>
        ))}</div>
      ) : (
        <div className="mt-6 flex flex-col items-start gap-4 border border-dashed border-nuit-200 p-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-[15px] text-nuit-500">Vous avez un projet et il vous manque un associé, un conseil ou un lieu ? Présentez-le à la communauté.</p><Link to="/tremplin" className="btn-primary shrink-0"><Rocket className="h-4 w-4" />Présenter mon projet</Link></div>
      )}
    </section>
  );
}

/* ───────────── Accueil d'un membre connecté (mode lancement) ───────────── */
export function LaunchHome() {
  const s = useSession()!;
  const tiles: [string, string, string, typeof Store][] = [
    ["/marketplace", "Marketplace", "Produits et prestations de membres", ShoppingBag],
    ["/ma-boutique", "Ma boutique", "Vendre vos produits ou services", Store],
    ["/solidarite", "Solidarité", "Donner un objet, aider, participer", HeartHandshake],
    ["/tremplin", "Tremplin", "Présenter ou accompagner un projet", Rocket],
  ];
  return (
    <div className="pb-16">
      <section className="bg-nuit text-white"><div className="wrap py-10 sm:py-14"><div className="eyebrow !text-or">Bienvenue sur KOINÉO</div><h1 className="mt-2 text-[28px] font-semibold sm:text-[38px]">Bonjour {s.first} 👋</h1><p className="mt-2 text-white/70">Que voulez-vous faire aujourd'hui ?</p></div></section>
      <div className="wrap -mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{tiles.map(([to, t, d, I]) => (
        <Link key={to} to={to} className="card card-hover flex flex-col gap-2 p-4 sm:p-5"><I className="h-6 w-6 text-bordeaux" strokeWidth={1.6} /><div className="text-[16px] font-semibold">{t}</div><div className="text-[13px] text-nuit-400">{d}</div></Link>
      ))}</div>
      <LatestProducts />
      <LiveProjects />
      <section className="wrap pt-12"><Link to="/aide" className="flex items-center justify-between gap-4 border border-ligne bg-ivoire-50 p-5"><span className="flex items-center gap-3 text-[15px] font-medium"><HelpCircle className="h-5 w-5 text-ciel-600" />Une question ? Consultez l'aide et la foire aux questions.</span><ArrowRight className="h-4 w-4" /></Link></section>
    </div>
  );
}

/* ───────────── Aide et foire aux questions ───────────── */
const FAQ: [string, [string, string][]][] = [
  ["Mon compte", [
    ["Comment créer mon compte ?", "Cliquez sur « Rejoindre KOINÉO » ou « Se connecter », puis choisissez « Continuer avec Google » ou inscrivez-vous avec votre adresse e-mail. Avec l'e-mail, vous recevez un message pour confirmer votre adresse : cliquez sur le lien qu'il contient."],
    ["Je n'ai pas reçu l'e-mail de confirmation.", "Regardez dans vos courriers indésirables (spam). Attendez quelques minutes, puis réessayez. Vous pouvez aussi vous connecter directement avec Google, sans confirmation."],
    ["J'ai oublié mon mot de passe.", "Sur la page de connexion, cliquez sur « Mot de passe oublié ? », saisissez votre e-mail et suivez le lien reçu."],
    ["Comment modifier mon profil ?", "Ouvrez « Mon espace » (en haut à droite, ou en bas sur téléphone), onglet « Mon profil ». Modifiez votre nom, votre ville ou votre présentation, puis cliquez sur « Enregistrer »."],
    ["Comment supprimer mon compte ?", "Dans « Mon espace », onglet « Confidentialité », cliquez sur « Supprimer mon compte ». Vous pouvez aussi télécharger vos données avant."],
  ]],
  ["Acheter sur la Marketplace", [
    ["Comment acheter ?", "Ouvrez « Boutiques », choisissez un article, puis « Ajouter au panier » ou « Acheter maintenant ». Dans le panier, choisissez le retrait ou la livraison pour chaque boutique, puis cliquez sur « Payer »."],
    ["Le paiement est-il sécurisé ?", "Oui. Le paiement se fait sur la page sécurisée de Stripe, un des leaders mondiaux du paiement en ligne. KOINÉO ne voit jamais votre numéro de carte. Vous pouvez payer par carte bancaire, Apple Pay ou Google Pay."],
    ["Puis-je acheter dans plusieurs boutiques en une fois ?", "Oui. Votre panier peut contenir des articles de plusieurs boutiques : vous payez une seule fois, et chaque vendeur est payé une fois votre commande remise."],
    ["Où voir mes commandes ?", "Dans « Mon espace », onglet « Mes commandes ». Vous y voyez l'état de chaque commande (à préparer, prête à retirer, expédiée, remise) et le numéro de suivi s'il y en a un. Un reçu vous est aussi envoyé par e-mail."],
    ["Comment se passe le retrait ?", "Si vous choisissez le retrait, le vendeur indique où et quand récupérer votre commande (affiché sur votre commande). Il la marque « Prête à retirer » quand elle est prête."],
    ["J'ai un problème avec une commande.", "Écrivez d'abord au vendeur avec « Écrire au vendeur », sous votre commande. Si cela ne se règle pas, écrivez-nous depuis la page Contact avec le numéro de commande : comme le vendeur n'est payé qu'après la remise, nous pouvons vous rembourser."],
    ["Comment réserver une prestation ?", "Ouvrez la prestation (coiffure, cours, ménage…), cliquez sur « Réserver et payer ». Après le paiement, vous fixez le rendez-vous avec le prestataire dans la messagerie de la commande."],
    ["Pourquoi je ne vois pas le numéro du vendeur ?", "Pour votre sécurité, tout se passe sur KOINÉO : paiement, messages, suivi. Les numéros de téléphone, e-mails et liens WhatsApp sont refusés dans les annonces et les messages. Si quelqu'un vous demande de payer en dehors du site, ne le faites pas et prévenez-nous."],
  ]],
  ["Vendre : ma boutique", [
    ["Combien coûte la vente sur KOINÉO ?", "Ouvrir sa boutique est gratuit. Par défaut, c'est le client qui paie de petits frais de service (paiement sécurisé par carte + 3 % pour KOINÉO) : vous recevez 100 % de votre prix. Vous pouvez aussi choisir de prendre ces frais à votre charge, dans « Argent et virements ». Chaque virement demandé coûte 1 € : regroupez vos ventes avant de demander un virement."],
    ["Comment avoir un vrai site pour mon activité ?", "Dans « Ma boutique » → « Mon site premium », choisissez un des 5 modèles (Élégance, Atelier, Gourmand, Studio, Boutique) ou gardez la page simple. Changez la couleur, la police, la grande photo d'accueil, votre présentation, vos horaires, une galerie de 12 photos et vos questions fréquentes. L'aperçu se met à jour en direct, sur ordinateur et sur téléphone. C'est inclus et gratuit."],
    ["Comment fonctionnent les avis ?", "Seul un client dont la commande a été remise peut laisser un avis, une seule fois par commande : chaque avis est donc vérifié. Le vendeur peut y répondre publiquement. Un avis injurieux ou faux peut être signalé ; l'équipe peut le masquer."],
    ["Comment signaler un problème ?", "Sur chaque boutique, offre, annonce et avis, le lien « Signaler » envoie un message confidentiel à l'équipe KOINÉO. La personne concernée ne sait pas qui l'a signalée. Une demande de paiement en dehors du site ou de numéro de téléphone doit toujours être signalée."],
    ["Quels e-mails vais-je recevoir ?", "Uniquement les utiles : confirmation de commande, nouvelle vente, demande et réponse de rendez-vous, nouveau message (au plus un par heure et par conversation), commande prête ou expédiée, virement envoyé. Ils viennent de notification@koineo-connect.com. Nous ne vous demandons jamais vos coordonnées bancaires par e-mail."],
    ["Pourquoi y a-t-il des frais de service quand j'achète ?", "Ils couvrent le paiement sécurisé par carte et le fonctionnement de KOINÉO, soit environ 4,5 % + 0,25 € (2,54 € pour un achat de 50 €). Le vendeur reçoit le prix affiché, et votre argent est protégé jusqu'à la remise de la commande."],
    ["Comment ouvrir ma boutique ?", "Menu de votre compte → « Ma boutique ». Donnez un nom, une présentation, vos points forts, choisissez une couleur, un logo et une bannière. C'est gratuit. Votre page reste en brouillon jusqu'à ce que vous cliquiez sur « Publier ma page »."],
    ["Comment partager ma page ?", "Une fois publiée, votre page a son propre lien (koineo…/s/le-nom-de-votre-boutique). Cliquez sur « Partager le lien » dans « Ma boutique » : sur téléphone, vous l'envoyez directement par SMS, WhatsApp ou sur vos réseaux. Sur ordinateur, le lien est copié."],
    ["Comment être payé ?", "« Ma boutique » → « Argent et virements » → « Enregistrer mon RIB ». Vous indiquez votre identité et votre IBAN sur le formulaire sécurisé de Stripe, notre partenaire de paiement. KOINÉO ne voit jamais votre RIB complet."],
    ["Quand est-ce que je reçois l'argent ?", "Quand le client a payé, l'argent est gardé par KOINÉO. Dès que vous marquez la commande « remise » ou la prestation « réalisée », il devient disponible : cliquez sur « Demander un virement ». L'équipe valide en général sous 48 h, puis l'argent arrive sur votre compte sous 2 à 5 jours ouvrés."],
    ["Y a-t-il un plafond ?", "Pour démarrer, vous pouvez encaisser jusqu'à 2 000 € sans justificatif. Au-delà, déposez un justificatif dans « Mon statut » (avis de situation SIRENE ou attestation URSSAF pour une micro-entreprise, Kbis pour une société, statuts pour une association). L'équipe le vérifie et lève le plafond. Un message vous prévient quand vous approchez du plafond."],
    ["Comment ajouter un produit ou une prestation ?", "« Ma boutique » → « Produits et prestations » → « Ajouter ». Choisissez « Un produit » (photos, prix, stock) ou « Une prestation » (durée, à distance ou sur place, prix, nombre de places)."],
    ["Que faire quand je reçois une commande ?", "Elle apparaît dans « Ma boutique » → « Commandes ». Écrivez à l'acheteur avec « Écrire à l'acheteur » pour convenir du retrait ou du rendez-vous. Puis marquez-la « remise » ou « réalisée » : c'est ce qui rend l'argent disponible."],
    ["Faut-il être une entreprise pour vendre ?", "Pour vendre vos affaires personnelles de temps en temps, non. Pour proposer des services ou vendre régulièrement, oui : c'est une activité à déclarer. Le plus simple est la micro-entreprise, gratuite et créée en ligne sur autoentrepreneur.urssaf.fr. Comme toutes les plateformes, KOINÉO déclare chaque année aux impôts les vendeurs qui dépassent 30 ventes ou 2 000 € (règle européenne DAC7)."],
    ["Pourquoi mon texte est refusé ?", "Il contient sans doute un numéro de téléphone, un e-mail ou un lien WhatsApp. Ce n'est pas autorisé : vos clients vous écrivent dans la messagerie de la commande. C'est ce qui donne confiance et protège acheteurs et vendeurs."],
  ]],
  ["Solidarité et dons", [
    ["Comment donner un objet ?", "Allez dans Solidarité → « Donner un objet », ajoutez une photo, la ville et l'état. Les personnes intéressées vous écrivent sur KOINÉO. Vous choisissez à qui donner, puis vous marquez l'objet « Donné »."],
    ["Comment se passe la remise ?", "Vous convenez d'un lieu dans la messagerie de KOINÉO, de préférence un lieu public ou votre église. Les numéros de téléphone et e-mails ne sont pas autorisés dans les messages."],
    ["Qui peut lancer une collecte ou une mission de bénévolat ?", "Tout membre, une église ou une association. Chaque collecte et chaque mission est relue par l'équipe avant d'être publiée."],
    ["Je traverse une période difficile, comment demander de l'aide ?", "Dans Solidarité → « Demandes d'aide ». Votre nom n'est jamais affiché, la demande est relue par l'équipe, et seuls les membres connectés la voient. Ceux qui veulent aider vous écrivent sur KOINÉO."],
    ["Que sont les annonces marquées « Exemple » ?", "Ce sont des exemples qui montrent ce que l'on peut proposer sur KOINÉO. Ils ne sont pas réels : on ne peut ni les acheter ni contacter quelqu'un. Ils disparaissent à mesure que les vraies annonces arrivent."],
  ]],
  ["KOINÉO Tremplin", [
    ["À quoi sert Tremplin ?", "À faire avancer des projets : vous présentez ce que vous avez déjà et ce qui vous manque, et des membres proposent de vous aider (rejoindre l'équipe, conseiller, soutenir financièrement, ouvrir leur réseau, prêter un lieu ou du matériel)."],
    ["Comment présenter mon projet ?", "Ouvrez « Tremplin » et cliquez sur « Présenter mon projet ». L'équipe KOINÉO le relit avant de le publier."],
    ["Comment se passe une rencontre ?", "Quand vous acceptez une proposition d'aide, l'un de vous propose une rencontre : en visio (le lien est créé automatiquement) ou en personne dans un lieu public. L'autre confirme ou propose un autre créneau."],
    ["Mes chiffres sont-ils visibles par tous ?", "Non. Les informations confidentielles de votre projet ne sont visibles que par les personnes dont vous avez accepté l'aide."],
  ]],
  ["Sécurité et confiance", [
    ["Comment KOINÉO protège mes données ?", "Vos données sont hébergées en Europe. Vos coordonnées bancaires sont gérées uniquement par Stripe. Vous pouvez télécharger ou supprimer vos données à tout moment depuis « Mon espace »."],
    ["Je vois un contenu inapproprié.", "Signalez-le avec le bouton « Signaler » ou écrivez-nous depuis la page Contact. L'équipe de modération le traite rapidement."],
    ["Conseils pour un échange en personne", "Retrouvez-vous dans un lieu public, à l'église ou dans un café. Ne payez jamais en dehors de KOINÉO pour un achat en boutique : vous perdriez la protection du paiement."],
  ]],
];

export function Help() {
  const [open, setOpen] = useState<string | null>(FAQ[0][1][0][0]);
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const groups = FAQ.map(([g, items]) => [g, items.filter(([a, b]) => !term || (a + " " + b).toLowerCase().includes(term))] as const).filter(([, items]) => items.length);
  return (
    <div className="wrap max-w-4xl py-10 sm:py-14">
      <div className="eyebrow">Aide</div>
      <h1 className="title mt-2 text-[30px] sm:text-[40px]">Comment pouvons-nous vous aider ?</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} className="input mt-6" placeholder="Rechercher : paiement, boutique, mot de passe…" />

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[["1", "Je crée mon compte", "Avec Google en un clic, ou avec mon e-mail.", "/inscription"], ["2", "J'achète ou je vends", "Dans les boutiques, paiement sécurisé.", "/boutiques"], ["3", "Je fais avancer un projet", "Avec KOINÉO Tremplin.", "/tremplin"]].map(([n, t, d, to]) => (
          <Link key={n} to={to} className="border-l-2 border-or bg-ivoire-50 p-4 hover:bg-ivoire"><div className="text-[22px] font-semibold text-or">{n}</div><div className="text-[15px] font-semibold">{t}</div><div className="text-[13px] text-nuit-400">{d}</div></Link>
        ))}
      </div>

      {groups.map(([g, items]) => (
        <section key={g} className="mt-10">
          <h2 className="text-[20px] font-semibold">{g}</h2>
          <div className="mt-3 divide-y divide-ligne border-y border-ligne">
            {items.map(([question, answer]) => (
              <div key={question}>
                <button onClick={() => setOpen(open === question ? null : question)} aria-expanded={open === question} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium">{question}<ChevronDown className={`h-4 w-4 shrink-0 transition ${open === question || term ? "rotate-180" : ""}`} /></button>
                {(open === question || term) && <p className="pb-4 text-[15px] leading-relaxed text-nuit-500">{answer}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}
      {!groups.length && <p className="mt-10 text-nuit-400">Aucune réponse trouvée. Écrivez-nous, nous vous répondons.</p>}

      <div className="mt-12 flex flex-col items-start gap-4 bg-nuit p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div><div className="text-[18px] font-semibold">Vous n'avez pas trouvé ?</div><div className="text-[14px] text-white/70">Écrivez-nous, nous vous répondons rapidement.</div></div>
        <Link to="/contact" className="btn bg-white text-nuit hover:bg-ivoire"><Mail className="h-4 w-4" />Nous contacter</Link>
      </div>
    </div>
  );
}
