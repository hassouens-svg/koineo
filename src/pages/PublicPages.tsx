import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Mail, MapPin, MessageSquare } from "lucide-react";
import { PageTop, Reveal, SectionTitle, spot } from "../components/ui";
import { supabase } from "../lib/supabase";
import { toast } from "../lib/demo";
import { Plans, POLES_FULL } from "./Landing";

/* ───────────── À PROPOS / VISION ───────────── */
export function About() {
  return (
    <>
      <PageTop crumbs={[["La vision"]]} title="KOINÉO" subtitle="L'écosystème qui nous connecte." />
      <div className="wrap py-12">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="eyebrow">Concept</div>
            <p className="mt-3 text-[20px] font-medium leading-snug sm:text-[24px]">KOINÉO est une plateforme numérique communautaire, professionnelle et commerciale destinée à la communauté chrétienne francophone.</p>
            <p className="mt-4 text-[15px] leading-relaxed text-nuit-500">Elle a pour vocation de faciliter les connexions entre les chrétiens, de valoriser les talents, de développer les activités professionnelles, de favoriser les échanges de services et de créer des opportunités économiques et solidaires.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="border-l-2 border-bordeaux pl-6">
              <div className="text-[64px] font-light italic leading-none text-or/40">κοινωνία</div>
              <p className="mt-3 text-[16px] leading-relaxed text-nuit-500">Le nom s'inspire de <em>Koinonia</em>, un terme grec associé à la communion, au partage et à la fraternité. Il évoque :</p>
              <ul className="mt-3 space-y-1.5">{["La connexion entre les personnes.", "La solidarité et le partage.", "Les relations professionnelles.", "La communauté et la collaboration."].map((t) => <li key={t} className="flex items-center gap-2 text-[15px]"><Check className="h-4 w-4 text-ciel" />{t}</li>)}</ul>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 border-y border-ligne py-10">
          <div className="eyebrow">Vision</div>
          <p className="mt-3 max-w-4xl text-[22px] font-medium leading-snug sm:text-[28px]">Devenir une plateforme de référence permettant à chaque membre de la communauté chrétienne francophone de trouver des opportunités, de développer son activité, de rencontrer des personnes et de bénéficier des ressources de son environnement communautaire.</p>
        </div>

        <section className="mt-14"><SectionTitle title="KOINÉO rassemble" /><div className="grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-2 lg:grid-cols-3">{POLES_FULL.map((p) => <Link key={p.n} to={p.to} onMouseMove={spot} className="spot bg-white p-6"><p.icon className="h-6 w-6 text-ciel-600" strokeWidth={1.4} /><div className="mt-4 font-semibold">{p.name}</div><div className="text-[14px] text-nuit-400">{p.line}</div></Link>)}</div></section>

        <div className="mt-14 grid gap-12 lg:grid-cols-2">
          <section><SectionTitle title="Public cible" /><div className="flex flex-wrap gap-2">{["Particuliers chrétiens", "Entrepreneurs et indépendants", "Professionnels et prestataires", "Entreprises", "Églises et ministères", "Associations chrétiennes", "Étudiants et jeunes diplômés", "Porteurs de projets"].map((p) => <span key={p} className="chip chip-off">{p}</span>)}</div></section>
          <section><SectionTitle title="Zone géographique" /><ol className="space-y-2">{["France", "Belgique et Suisse", "Afrique francophone", "Canada francophone", "International"].map((z, i) => <li key={z} className="flex items-center gap-4 border-b border-ligne py-2.5"><span className="w-6 text-[13px] text-nuit-300">{i + 1}.</span><span className={i === 0 ? "font-semibold" : ""}>{z}</span></li>)}</ol></section>
        </div>

        <section className="mt-14 bg-nuit p-8 text-white sm:p-12">
          <div className="eyebrow !text-ciel-300">Positionnement</div>
          <p className="mt-3 max-w-3xl text-[18px] leading-relaxed text-white/85">KOINÉO ne doit pas être un simple annuaire chrétien. C'est une infrastructure numérique communautaire qui réunit le commerce, les services, l'entrepreneuriat, l'emploi, la géolocalisation, la collaboration, la solidarité, les églises et associations.</p>
          <p className="mt-6 text-[22px] font-semibold">« Les talents se rencontrent. Les opportunités circulent. La communauté grandit. »</p>
        </section>
      </div>
    </>
  );
}

/* ───────────── OFFRES ───────────── */
export function Pricing() {
  return (
    <>
      <PageTop crumbs={[["Offres et tarifs"]]} title="Offres et tarifs" subtitle="Un modèle freemium. Toutes les offres sont gratuites pendant la phase de lancement." />
      <div className="wrap py-12">
        <Plans />
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <section><h2 className="mb-3 text-[18px] font-semibold">Autres revenus</h2>{["Commissions sur transactions", "Mise en avant d'annonces", "Publicité sponsorisée", "Options de visibilité", "Services professionnels complémentaires"].map((t) => <div key={t} className="flex items-center gap-2 border-b border-ligne py-2.5 text-[14px]"><Check className="h-4 w-4 text-ciel" />{t}</div>)}</section>
          <section><h2 className="mb-3 text-[18px] font-semibold">Questions fréquentes</h2>{[["Combien coûte KOINÉO ?", "Rien pendant le lancement. Les offres Pro et Business seront proposées ensuite."], ["Puis-je proposer mes services sans abonnement ?", "Oui, l'offre gratuite permet une publication limitée d'annonces."], ["Les paiements sont-ils sécurisés ?", "Les paiements et commissions respectent les obligations réglementaires applicables aux marketplaces."]].map(([q, a]) => <details key={q} className="group border-b border-ligne py-3"><summary className="cursor-pointer list-none text-[15px] font-medium">{q}</summary><p className="mt-2 text-[14px] text-nuit-500">{a}</p></details>)}</section>
        </div>
      </div>
    </>
  );
}

/* ───────────── CONTACT ───────────── */
export function Contact() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    setBusy(true);
    const { error } = supabase ? await supabase.from("contact_messages").insert({ name: v("name"), email: v("email"), subject: v("subject"), message: v("message") }) : { error: null };
    setBusy(false);
    if (error) return toast("Envoi impossible pour le moment, réessayez plus tard", "error");
    setSent(true);
  };
  return (
    <>
      <PageTop crumbs={[["Contact"]]} title="Nous contacter" subtitle="Une question, un partenariat, la page de votre église : écrivez-nous." />
      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_1.4fr] grid-cols-1 [&>*]:min-w-0">
        <div className="space-y-6">{[[Mail, "Par écrit", "Avec le formulaire ci-contre"], [MapPin, "Siège", "Dijon, France"], [MessageSquare, "Délai de réponse", "Sous 48 heures ouvrées"]].map(([I, t, v]) => { const Ic = I as typeof Mail; return <div key={t as string} className="flex gap-4 border-b border-ligne pb-5"><Ic className="h-5 w-5 text-ciel-600" /><div><div className="text-[13px] text-nuit-300">{t as string}</div><div className="font-medium">{v as string}</div></div></div>; })}</div>
        <form onSubmit={send} className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Nom</label><input name="name" required maxLength={120} className="input" /></div>
          <div><label className="label">E-mail</label><input name="email" required type="email" className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Objet</label><select name="subject" className="input"><option>Question générale</option><option>Ma boutique ou un paiement</option><option>Une commande</option><option>Créer la page de mon église</option><option>Partenariat</option><option>Signaler un problème</option></select></div>
          <div className="sm:col-span-2"><label className="label">Message</label><textarea name="message" required rows={6} maxLength={5000} className="input resize-none" /></div>
          <div className="sm:col-span-2">{sent ? <div className="flex items-center gap-2 bg-ciel-50 px-4 py-3 text-[14px] text-ciel-700"><Check className="h-4 w-4" />Message envoyé. Nous vous répondons par e-mail.</div> : <button disabled={busy} className="btn-primary">{busy ? "Envoi…" : "Envoyer"}</button>}</div>
        </form>
      </div>
    </>
  );
}

/* ───────────── INFORMATIONS LÉGALES ───────────── */
/* ───────────── INFORMATIONS LÉGALES ─────────────
   Les champs entre crochets sont à compléter par l'éditeur (identité, adresse, SIRET dès l'immatriculation). */
export const EDITOR = {
  name: "AO Solutions Digital",
  status: "Entreprise en cours d'immatriculation (SIRET communiqué dès son attribution)",
  manager: "[Prénom Nom du responsable]",
  address: "[Adresse postale de l'éditeur]",
  email: "contact@koineo-connect.com",
};
type Block = [string, string, (string | [string, string[]])[]];
const LEGAL_SECTIONS: Block[] = [
  ["mentions", "Mentions légales", [
    `Le site koineo-connect.com et l'application KOINÉO sont édités, conçus et développés par ${EDITOR.name}. ${EDITOR.status}.`,
    `Responsable de la publication : ${EDITOR.manager}. Adresse : ${EDITOR.address}. Contact : ${EDITOR.email} ou la page Contact du site.`,
    ["Hébergement et prestataires techniques", [
      "Site et serveur : Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis (vercel.com).",
      "Base de données, comptes et fichiers : Supabase Inc., 970 Toa Payoh North #07-04, Singapour, serveurs situés dans l'Union européenne (supabase.com).",
      "Paiements : Stripe Payments Europe Ltd, 1 Grand Canal Street Lower, Dublin 2, Irlande (stripe.com). KOINÉO ne voit ni ne stocke jamais les numéros de carte.",
      "E-mails automatiques : Resend (resend.com), envoi depuis des serveurs situés dans l'Union européenne.",
      "Fonds de carte : OpenFreeMap et les contributeurs d'OpenStreetMap. Recherche de villes : Base adresse nationale (adresse.data.gouv.fr).",
    ]],
    "Propriété intellectuelle : le nom KOINÉO, le logo, les textes et la présentation du site sont protégés. Les contenus publiés par les membres (photos, textes, fiches) restent leur propriété ; ils accordent à KOINÉO le droit de les afficher sur le site pour le fonctionnement du service.",
  ]],
  ["cgu", "Conditions générales d'utilisation", [
    "KOINÉO est une plateforme communautaire qui permet à ses membres de se rencontrer, d'acheter et de vendre des produits et des prestations, de donner et de recevoir de l'aide, de trouver une église, une entreprise, un emploi ou un événement.",
    "Inscription : gratuite, réservée aux personnes de 16 ans et plus (18 ans pour vendre). Chaque membre s'engage à donner des informations exactes et à garder son mot de passe secret. Un compte est personnel.",
    "Tout se passe sur KOINÉO : pour protéger les membres contre les arnaques, les numéros de téléphone, adresses e-mail et liens de messagerie sont refusés dans les annonces, fiches et messages. Les paiements se font uniquement par le site.",
    "Contenus interdits : contenus illégaux, haineux, discriminatoires, violents, à caractère sexuel, trompeurs, contrefaçons, armes, médicaments, animaux, produits dangereux, collectes d'argent non autorisées. Toute annonce ou fiche peut être signalée en un clic ; l'équipe la vérifie et peut la retirer.",
    "Modération : les fiches de l'annuaire (entreprises, églises, emplois, événements) et certaines annonces sont vérifiées avant publication. KOINÉO peut suspendre ou supprimer un compte qui ne respecte pas ces règles, après information du membre sauf urgence.",
    "Avis : seul un client ayant reçu sa commande peut laisser un avis. Les avis doivent être sincères ; le vendeur peut y répondre publiquement. Les avis ne sont pas rémunérés et peuvent être masqués s'ils ne respectent pas la charte.",
    "Responsabilité : KOINÉO met en relation les membres. Chaque membre est responsable de ce qu'il publie, vend ou propose. KOINÉO fait ses meilleurs efforts pour que le service soit disponible et sûr mais ne garantit pas une disponibilité permanente.",
    "Les présentes conditions peuvent évoluer ; les membres sont informés des changements importants. Elles sont soumises au droit français.",
  ]],
  ["cgv", "Conditions générales de vente (Marketplace)", [
    "Rôle de KOINÉO : KOINÉO est une place de marché. Le contrat de vente ou de prestation est conclu directement entre l'acheteur et le vendeur. Sur chaque fiche, le vendeur est identifié comme professionnel ou particulier.",
    "Prix et frais : les prix sont indiqués en euros, toutes taxes comprises le cas échéant. Des frais de service peuvent s'ajouter au moment du paiement : ils couvrent les frais bancaires (environ 1,5 % + 0,25 €) et la commission de fonctionnement de KOINÉO (3 %). Le vendeur peut choisir de les prendre à sa charge ; dans ce cas aucun frais ne s'ajoute pour l'acheteur. Le montant total est toujours affiché avant de payer.",
    "Paiement protégé : l'acheteur paie par carte via Stripe. L'argent est conservé par KOINÉO et n'est versé au vendeur qu'après la remise ou la livraison de la commande. Chaque virement au vendeur entraîne 1 € de frais, à sa charge.",
    "Livraison et retrait : le vendeur indique les modes proposés (retrait, remise en main propre, livraison) et leurs délais. L'acheteur suit sa commande et échange avec le vendeur dans la messagerie de la commande.",
    "Prestations et rendez-vous : les prestations peuvent être réservées sur un créneau de l'agenda du vendeur. Un rendez-vous demandé doit être accepté par le vendeur avant d'être payé. Des rappels automatiques sont envoyés la veille.",
    "Droit de rétractation : lorsque le vendeur est un professionnel, l'acheteur particulier dispose de 14 jours après réception pour se rétracter, sauf exceptions prévues par la loi (biens personnalisés, denrées périssables, prestations pleinement exécutées ou datées, etc.). Ce droit ne s'applique pas aux ventes entre particuliers.",
    "Remboursement et litiges : en cas de problème (commande non reçue, non conforme), l'acheteur contacte d'abord le vendeur dans la messagerie de la commande, puis l'équipe KOINÉO via la page Contact. Tant que le vendeur n'a pas reçu son virement, KOINÉO peut rembourser l'acheteur. Le consommateur peut aussi recourir gratuitement à un médiateur de la consommation (coordonnées communiquées sur demande) ou à la plateforme européenne de règlement des litiges.",
    "Obligations des vendeurs : ils décrivent honnêtement leurs produits et prestations, respectent les lois applicables (déclaration de leurs revenus, statut, assurances, règles d'hygiène) et fournissent les justificatifs demandés. Conformément à la loi, KOINÉO peut transmettre à l'administration fiscale les informations sur les vendeurs dépassant certains seuils (directive DAC7).",
  ]],
  ["confidentialite", "Confidentialité et données personnelles (RGPD)", [
    `Responsable du traitement : ${EDITOR.name}. Pour toute question ou pour exercer vos droits : ${EDITOR.email} ou la page Contact.`,
    ["Données utilisées et pourquoi", [
      "Compte : e-mail, nom affiché, ville, photo (facultative) — pour créer et sécuriser votre compte.",
      "Achats et ventes : commandes, adresses de livraison, messages liés aux commandes — pour exécuter les ventes. Les données bancaires sont traitées uniquement par Stripe.",
      "Annonces, fiches, avis et messages — pour faire fonctionner le service et la modération.",
      "Statistiques simples et journaux techniques — pour la sécurité et l'amélioration du site.",
    ]],
    "Bases légales : exécution du contrat (compte, ventes), obligations légales (comptabilité, lutte contre la fraude, DAC7), intérêt légitime (sécurité, modération) et consentement lorsque c'est nécessaire.",
    "Convictions religieuses : l'appartenance à une église n'est jamais déduite ni affichée sans votre accord explicite (article 9 du RGPD). La localisation sur la carte est toujours approximative (ville ou lieu public), jamais l'adresse d'un particulier.",
    "Durées de conservation : le temps de l'utilisation du compte, puis 3 ans pour les comptes inactifs ; 10 ans pour les pièces comptables liées aux ventes.",
    "Destinataires : l'équipe KOINÉO et les prestataires techniques listés dans les mentions légales, uniquement pour le fonctionnement du service. Aucune donnée n'est vendue.",
    "Vos droits : accès, rectification, effacement, opposition, limitation et portabilité. Vous pouvez supprimer votre compte depuis votre espace. Vous pouvez aussi saisir la CNIL (cnil.fr).",
  ]],
  ["cookies", "Cookies", [
    "KOINÉO n'utilise ni cookie publicitaire ni traceur de réseaux sociaux. Seuls des éléments strictement nécessaires sont enregistrés dans votre navigateur : votre session de connexion, votre panier et quelques préférences d'affichage. Ils ne nécessitent pas de consentement.",
  ]],
  ["charte", "Charte de la communauté", [
    "Respect, honnêteté et bienveillance dans tous les échanges.",
    "Pas de prosélytisme agressif, pas de jugement : chacun est accueilli tel qu'il est.",
    "On paie et on échange sur KOINÉO, pour la sécurité de tous.",
    "Chaque annonce, fiche, avis ou membre peut être signalé ; l'équipe répond rapidement.",
  ]],
];
export function Legal() {
  return (
    <>
      <PageTop crumbs={[["Informations légales"]]} title="Informations légales" subtitle="Mentions légales, conditions d'utilisation et de vente, confidentialité." />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[240px_1fr] grid-cols-1 [&>*]:min-w-0">
        <nav className="hidden space-y-1 lg:block lg:sticky lg:top-[140px] lg:self-start">{LEGAL_SECTIONS.map(([id, t]) => <a key={id} href={`#${id}`} className="block py-1.5 text-[14px] text-nuit-400 hover:text-nuit">{t}</a>)}</nav>
        <div className="max-w-3xl space-y-12">
          {LEGAL_SECTIONS.map(([id, t, ps]) => (
            <section key={id} id={id} className="scroll-mt-40">
              <h2 className="text-[22px] font-semibold">{t}</h2>
              {ps.map((p, i) => typeof p === "string"
                ? <p key={i} className="mt-3 text-[15px] leading-relaxed text-nuit-500">{p}</p>
                : <div key={i} className="mt-4"><h3 className="text-[15px] font-semibold">{p[0]}</h3><ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-nuit-500">{p[1].map((x) => <li key={x}>{x}</li>)}</ul></div>)}
            </section>
          ))}
          <p className="text-[13px] text-nuit-400">Dernière mise à jour : {new Date(2026, 11, 17).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.</p>
        </div>
      </div>
    </>
  );
}
