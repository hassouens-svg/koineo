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
export function Legal() {
  const S = [
    ["confidentialite", "Confidentialité et RGPD", ["La géolocalisation est facultative et contrôlée par l'utilisateur : activation explicite, invisibilité à tout moment, aucune adresse exacte, localisation approximative, pas de suivi permanent en arrière-plan.", "Aucune révélation automatique de l'appartenance religieuse. Tout traitement permettant d'identifier les convictions religieuses fait l'objet d'un consentement explicite et distinct (RGPD, article 9).", "Chaque membre peut exporter ou supprimer ses données personnelles depuis son espace."]],
    ["cgu", "Conditions d'utilisation", ["L'inscription est ouverte aux particuliers, professionnels, entreprises, églises et associations.", "Les avis doivent être associés à une interaction authentifiée.", "L'assistant IA ne prétend pas vérifier la qualité ou la foi d'un membre."]],
    ["charte", "Charte de la communauté", ["Respect, honnêteté et bienveillance dans les échanges.", "Signalement et blocage disponibles dans chaque conversation.", "Les contenus contraires à la charte sont modérés."]],
    ["mentions", "Mentions légales", ["Éditeur : KOINÉO (en cours d'immatriculation).", "Hébergement : Vercel Inc. et Supabase (Union européenne)."]],
  ] as const;
  return (
    <>
      <PageTop crumbs={[["Informations légales"]]} title="Informations légales" />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[220px_1fr] grid-cols-1 [&>*]:min-w-0">
        <nav className="hidden space-y-1 lg:block lg:sticky lg:top-[140px] lg:self-start">{S.map(([id, t]) => <a key={id} href={`#${id}`} className="block py-1.5 text-[14px] text-nuit-400 hover:text-nuit">{t}</a>)}</nav>
        <div className="max-w-3xl space-y-12">{S.map(([id, t, ps]) => <section key={id} id={id} className="scroll-mt-40"><h2 className="text-[22px] font-semibold">{t}</h2>{ps.map((p) => <p key={p} className="mt-3 text-[15px] leading-relaxed text-nuit-500">{p}</p>)}</section>)}</div>
      </div>
    </>
  );
}
