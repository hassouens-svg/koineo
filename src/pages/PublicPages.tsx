import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Mail, MapPin, MessageCircle, Search } from "lucide-react";
import { Avatar, Reveal, Verified } from "../components/ui";
import { MEMBERS, img } from "../data/mock";
import Marketplace from "./Marketplace";

function PublicHero({ eyebrow, title, text, photo }: { eyebrow: string; title: string; text: string; photo: string }) {
  return (
    <section className="px-3 pt-3 sm:px-5 sm:pt-5">
      <div className="relative overflow-hidden rounded-[32px] bg-nuit-950">
        <motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: [0.2, 0.8, 0.2, 1] }} src={photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-nuit-950/90 to-nuit-950/30" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-16 pt-36 text-white sm:px-8 sm:pb-20 sm:pt-44">
          <div className="eyebrow !text-or">{eyebrow}</div>
          <h1 className="h-display mt-3 max-w-3xl text-[40px] leading-[1.02] sm:text-[64px]">{title}</h1>
          <p className="mt-5 max-w-xl text-[17px] text-white/70">{text}</p>
        </div>
      </div>
    </section>
  );
}

export function PublicListings() {
  return (
    <>
      <PublicHero eyebrow="Services" title="Le bon talent, au bon endroit." text="Des centaines de prestataires chrétiens près de chez vous. Comparez, échangez, réservez." photo={img("cat-event")} />
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8"><Marketplace bare /></div>
    </>
  );
}

export function Directory() {
  const [q, setQ] = useState("");
  const list = MEMBERS.filter((m) => !q || (m.name + m.role + m.city).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PublicHero eyebrow="Annuaire" title="Découvrez les professionnels chrétiens." text="Avocats, artisans, coachs, créatifs, commerçants : des membres vérifiés, partout en France." photo={img("biz-team")} />
      <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="flex max-w-xl items-center gap-3 rounded-full bg-white px-5 py-3.5 shadow-soft ring-1 ring-nuit/[.06]">
          <Search className="h-5 w-5 text-nuit-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Métier, nom, ville…" className="flex-1 bg-transparent outline-none placeholder:text-nuit-300" />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {list.map((m, i) => (
            <Reveal key={m.name} delay={(i % 4) * 0.05}>
              <div className="card card-hover overflow-hidden">
                <div className="zoom-img aspect-square overflow-hidden"><img src={m.photo} alt={m.name} loading="lazy" className="img-cover" /></div>
                <div className="p-5">
                  <div className="flex items-center gap-1.5 font-bold">{m.name} {m.verified && <Verified />}</div>
                  <div className="text-[14px] text-nuit-300">{m.role}</div>
                  <div className="mt-1 flex items-center gap-1 text-[13px] text-nuit-300"><MapPin className="h-3.5 w-3.5" /> {m.city}</div>
                  <Link to="/connexion" className="btn-ghost mt-4 w-full !py-2.5"><MessageCircle className="h-4 w-4" /> Contacter</Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

export function About() {
  return (
    <>
      <PublicHero eyebrow="À propos" title="Une infrastructure pour la communauté." text="KOINÉO vient du grec koinônia : la communion, le partage. Notre mission : connecter les chrétiens francophones pour que les talents servent et que les opportunités circulent." photo={img("community-sunset")} />
      <section className="mx-auto grid max-w-[1240px] gap-16 px-5 py-24 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <h2 className="h-display text-[32px] sm:text-[44px]">Pourquoi KOINÉO ?</h2>
          <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-nuit-500">
            <p>Chaque semaine, des églises cherchent un vidéaste, des familles un artisan de confiance, des entrepreneurs un associé, des jeunes leur premier emploi. Ces talents existent — souvent à quelques rues — mais ne se rencontrent pas.</p>
            <p>KOINÉO réunit dans une seule application le commerce, les services, l'emploi, la solidarité et la vie des églises, avec une exigence : la confiance.</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
          <div className="zoom-img aspect-[3/4] overflow-hidden rounded-[28px]"><img src={img("biz-friends")} alt="" className="img-cover" /></div>
          <div className="zoom-img mt-12 aspect-[3/4] overflow-hidden rounded-[28px]"><img src={img("sol-volunteer")} alt="" className="img-cover" /></div>
        </Reveal>
      </section>
      <section className="bg-white py-24">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <h2 className="h-display text-[32px] sm:text-[44px]">Nos engagements.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[["Confiance", "Vérification des identités et des activités professionnelles. Avis uniquement après une vraie interaction."], ["Respect de la vie privée", "Visibilité sur la carte facultative, position approximative, donnée religieuse jamais révélée sans consentement explicite."], ["Accessibilité", "Gratuit pendant le lancement. Ensuite, un modèle freemium juste, sans publicité intrusive."]].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="rounded-[26px] bg-ivoire p-8"><div className="text-[44px] font-bold text-or">0{i + 1}</div><h3 className="mt-4 text-[21px] font-bold">{t}</h3><p className="mt-2 text-[15px] leading-relaxed text-nuit-300">{d}</p></Reveal>
            ))}
          </div>
        </div>
      </section>
      <section id="confidentialite" className="mx-auto max-w-[860px] px-5 py-24 sm:px-8">
        <h2 className="h-display text-[28px]">Confidentialité (résumé)</h2>
        <ul className="mt-6 space-y-3 text-[15px] text-nuit-500">
          {["Données hébergées dans l'Union européenne.", "Géolocalisation facultative, jamais en arrière-plan, arrondie à environ 500 m.", "Consentement distinct pour toute donnée révélant des convictions religieuses (RGPD, art. 9).", "Export et suppression de vos données à tout moment depuis « Mon espace »."].map((t) => <li key={t} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-bordeaux" />{t}</li>)}
        </ul>
        <h2 id="cgu" className="h-display mt-14 text-[28px]">Conditions d'utilisation</h2>
        <p className="mt-4 text-[15px] leading-relaxed text-nuit-500">Le texte complet des CGU sera publié avant l'ouverture publique. KOINÉO agit comme intermédiaire de mise en relation ; les prestations sont conclues directement entre membres.</p>
      </section>
    </>
  );
}

export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <PublicHero eyebrow="Contact" title="Parlons de votre projet." text="Une question, un partenariat, une église à référencer ? Notre équipe vous répond sous 48 h." photo={img("handshake")} />
      <section className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          {[[Mail, "E-mail", "contact@koineo.app"], [MapPin, "Siège", "Dijon, France"]].map(([I, t, v]) => {
            const Icon = I as typeof Mail;
            return <div key={t as string} className="flex gap-4"><span className="icon-tile h-12 w-12"><Icon className="h-5 w-5" strokeWidth={1.8} /></span><div><div className="text-[13px] font-semibold text-nuit-300">{t as string}</div><div className="text-[17px] font-bold">{v as string}</div></div></div>;
          })}
          <div className="flex items-center gap-3 pt-4"><Avatar src={img("p-esther")} name="Esther" size={44} /><p className="text-[14px] text-nuit-300">« Nous lisons chaque message personnellement. »</p></div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="card space-y-4 p-7 sm:p-10">
          {sent ? (
            <div className="py-10 text-center"><span className="icon-tile mx-auto h-14 w-14"><Check className="h-6 w-6" /></span><h3 className="mt-5 text-[24px] font-bold">Message envoyé.</h3><p className="mt-2 text-nuit-300">Merci ! Nous revenons vers vous rapidement.</p></div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2"><div><label className="label">Nom</label><input required className="input" /></div><div><label className="label">E-mail</label><input type="email" required className="input" /></div></div>
              <div><label className="label">Sujet</label><select className="input"><option>Question générale</option><option>Référencer mon église</option><option>Partenariat</option><option>Presse</option></select></div>
              <div><label className="label">Message</label><textarea required rows={5} className="input resize-none" /></div>
              <button className="btn-primary !py-4">Envoyer <ArrowRight className="h-4 w-4" /></button>
            </>
          )}
        </form>
      </section>
    </>
  );
}
