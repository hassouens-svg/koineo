import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Calendar, CirclePlus, Heart, MapPin, MessageSquare, Search, ThumbsUp } from "lucide-react";
import { Avatar, MoreLink, Reveal, Stars, Verified, ease, spot } from "../components/ui";
import { ListingCard } from "./Landing";
import { PROJECTS, compat } from "../data/associes";
import { useSet } from "../lib/demo";
import { CATEGORIES, EVENTS, JOBS, LISTINGS, MAP_ITEMS, POSTS, PROS } from "../data/mock";
import { useSession } from "../lib/session";

function Block({ title, to, children, className = "" }: { title: string; to?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="mb-4 flex items-end justify-between border-b border-ligne pb-3">
        <h2 className="text-[18px] font-semibold">{title}</h2>
        {to && <MoreLink to={to} />}
      </div>
      {children}
    </section>
  );
}

/** Accueil personnalisé (membre connecté) — §4.2 du cahier des charges */
export default function Home() {
  const s = useSession()!;
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const go = (e: FormEvent) => { e.preventDefault(); nav(`/recherche?q=${encodeURIComponent(q)}`); };
  const hour = new Date().getHours();
  const around = MAP_ITEMS.slice(0, 6);

  return (
    <>
      <div className="border-b border-ligne bg-nuit-50/60">
        <div className="wrap grid items-center gap-6 py-8 lg:grid-cols-[1fr_1.2fr] grid-cols-1 [&>*]:min-w-0">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <div className="text-[13px] text-nuit-300">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · {s.city}</div>
            <h1 className="title mt-1 text-[28px] sm:text-[34px]">{hour < 18 ? "Bonjour" : "Bonsoir"} {s.first}.</h1>
          </motion.div>
          <form onSubmit={go} className="flex border border-nuit-200 bg-white focus-within:border-ciel">
            <Search className="ml-4 h-5 w-5 self-center text-nuit-300" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Une personne, un service, une église, une offre d'emploi…" className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[14px] outline-none placeholder:text-nuit-300" />
            <button className="shrink-0 bg-bordeaux px-4 text-[14px] font-medium text-white hover:bg-bordeaux-500 sm:px-6"><Search className="h-4 w-4 sm:hidden" /><span className="hidden sm:inline">Rechercher</span></button>
          </form>
        </div>
      </div>

      <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_340px] grid-cols-1 [&>*]:min-w-0">
        <div className="min-w-0 space-y-12">
          {/* Accès rapides */}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-ligne bg-ligne md:grid-cols-4">
            {[[MapPin, "KOINÉO Map", "Autour de moi", "/carte"], [CirclePlus, "Proposer", "un service ou un produit", "/proposer"], [MessageSquare, "Messages", "3 non lus", "/messages"], [Heart, "Favoris", "12 enregistrés", "/favoris"]].map(([I, t, d, to]) => {
              const Ic = I as typeof MapPin;
              return (
                <Link key={t as string} to={to as string} onMouseMove={spot} className="spot group flex items-center gap-3 bg-white p-4">
                  <Ic className="h-5 w-5 text-ciel-600 transition-transform group-hover:scale-110" strokeWidth={1.6} />
                  <div><div className="text-[14px] font-medium">{t as string}</div><div className="text-[12px] text-nuit-300">{d as string}</div></div>
                </Link>
              );
            })}
          </div>

          <Block title="Services populaires près de chez vous" to="/annonces">
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">{LISTINGS.slice(0, 3).map((l) => <ListingCard key={l.id} l={l} />)}</div>
          </Block>

          <Block title="Prestataires recommandés" to="/professionnels">
            <div className="grid gap-3 sm:grid-cols-2">
              {PROS.slice(0, 4).map((p) => (
                <Link key={p.id} to={`/professionnels/${p.id}`} onMouseMove={spot} className="spot card card-hover flex items-center gap-4 p-4">
                  <Avatar src={p.photo} name={p.name} size={52} />
                  <div className="min-w-0 flex-1"><div className="flex items-center gap-1 font-medium">{p.name} {p.verified && <Verified />}</div><div className="text-[13px] text-nuit-400">{p.role} · {p.city}</div><Stars value={p.rating} reviews={p.reviews} /></div>
                  <ArrowRight className="h-4 w-4 text-nuit-300" />
                </Link>
              ))}
            </div>
          </Block>

          <Block title="Annonces récentes" to="/annonces">
            {LISTINGS.slice(3, 8).map((l) => (
              <Link key={l.id} to={`/annonces/${l.id}`} className="group flex items-center gap-4 border-b border-ligne py-3">
                <img src={l.photo} alt="" className="h-14 w-20 shrink-0 rounded object-cover" />
                <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-medium group-hover:text-ciel-600">{l.title}</div><div className="text-[13px] text-nuit-400">{l.seller} · {l.city}</div></div>
              </Link>
            ))}
          </Block>

          <AssocBlock />

          <Block title="Actualités du réseau" to="/business">
            <div className="space-y-4">
              {POSTS.slice(0, 2).map((p) => (
                <Reveal key={p.id}>
                  <article className="card p-5">
                    <div className="flex items-center gap-3"><Avatar src={p.photo} name={p.author} size={40} /><div><div className="text-[14px] font-medium">{p.author}</div><div className="text-[12px] text-nuit-300">{p.role} · {p.time}</div></div>{p.tender && <span className="tag ml-auto bg-or-50 text-or-700">Appel d'offres</span>}</div>
                    <p className="mt-3 text-[14px] leading-relaxed text-nuit-500">{p.text}</p>
                    <div className="mt-3 flex gap-5 text-[13px] text-nuit-300"><span className="flex items-center gap-1.5"><ThumbsUp className="h-4 w-4" />{p.likes}</span><span className="flex items-center gap-1.5"><MessageSquare className="h-4 w-4" />{p.comments}</span></div>
                  </article>
                </Reveal>
              ))}
            </div>
          </Block>
        </div>

        <aside className="space-y-10">
          <Block title="Autour de moi" to="/carte">
            <Link to="/carte" className="group relative mb-3 block h-36 overflow-hidden rounded bg-nuit">
              <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] [background-size:28px_28px]" />
              {around.map((m, i) => <img key={m.id} src={m.photo} alt="" className="absolute h-8 w-8 rounded-full border-2 border-white object-cover transition-transform duration-500 group-hover:scale-110" style={{ left: `${15 + ((i * 37) % 70)}%`, top: `${18 + ((i * 23) % 60)}%` }} />)}
              <div className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ciel" />
              <span className="absolute bottom-2 left-2 bg-white px-2 py-1 text-[11px] font-medium">{MAP_ITEMS.filter((m) => Math.hypot((m.lat - 47.322) * 111, (m.lng - 5.0415) * 75) <= 5).length} résultats dans 5 km</span>
            </Link>
            {around.slice(0, 4).map((m) => (
              <div key={m.id} className="flex items-center gap-3 py-2"><Avatar src={m.photo} name={m.name} size={34} /><div className="min-w-0 flex-1"><div className="truncate text-[14px] font-medium">{m.name}</div><div className="truncate text-[12px] text-nuit-300">{m.subtitle}</div></div></div>
            ))}
          </Block>

          <Block title="Événements à proximité">
            {EVENTS.slice(0, 3).map((e) => (
              <div key={e.id} className="flex gap-3 border-b border-ligne py-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded border border-ligne text-center leading-none"><div><div className="text-[16px] font-semibold">{e.date.split(" ")[1]}</div><div className="text-[10px] uppercase text-bordeaux">{e.date.split(" ")[2]}</div></div></div>
                <div className="min-w-0"><div className="text-[14px] font-medium">{e.title}</div><div className="flex items-center gap-1 text-[12px] text-nuit-300"><Calendar className="h-3 w-3" />{e.time} · {e.place}</div></div>
              </div>
            ))}
          </Block>

          <Block title="Opportunités professionnelles" to="/emploi">
            {JOBS.slice(0, 3).map((j) => <Link key={j.id} to="/emploi" className="block border-b border-ligne py-3"><div className="text-[14px] font-medium hover:text-ciel-600">{j.title}</div><div className="text-[12px] text-nuit-300">{j.company} · {j.type} · {j.city}</div></Link>)}
          </Block>

          <Block title="Nouveaux professionnels">
            <div className="flex -space-x-2">{PROS.slice(6, 12).map((p) => <Avatar key={p.id} src={p.photo} name={p.name} size={38} ring />)}</div>
            <p className="mt-3 text-[13px] text-nuit-400">6 professionnels ont rejoint KOINÉO dans votre région cette semaine.</p>
          </Block>

          <Block title="Vos centres d'intérêt">
            <div className="flex flex-wrap gap-2">{CATEGORIES.slice(0, 5).map((c) => <Link key={c.slug} to={`/annonces?cat=${c.slug}`} className="chip chip-off">{c.short}</Link>)}</div>
          </Block>
        </aside>
      </div>
    </>
  );
}

/** Projets qui cherchent un associé, triés par compatibilité avec mon profil. */
function AssocBlock() {
  const mine = useSet("assoc-skills").list;
  const top = [...PROJECTS].sort((a, b) => compat(b, mine).score - compat(a, mine).score).slice(0, 3);
  return (
    <Block title="Qui veut être mon associé ?" to="/associes">
      <div className="grid gap-px border border-ligne bg-ligne sm:grid-cols-3">
        {top.map((p) => (
          <Link key={p.id} to={`/associes/${p.id}`} className="group bg-white p-4 transition hover:bg-ciel-50/40">
            <div className="flex items-center gap-3"><Avatar src={p.founder.photo} name={p.founder.name} size={36} /><div className="min-w-0 flex-1"><div className="truncate text-[14px] font-semibold group-hover:text-ciel-600">{p.name}</div><div className="truncate text-[12px] text-nuit-300">{p.founder.name} · {p.city}</div></div><span className="text-[15px] font-semibold text-ciel-600">{compat(p, mine).score}%</span></div>
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-[.08em] text-bordeaux">Cherche</div>
            <div className="text-[13px] font-medium leading-snug">{p.seeking}</div>
          </Link>
        ))}
      </div>
    </Block>
  );
}
