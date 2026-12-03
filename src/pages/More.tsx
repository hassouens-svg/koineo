/* Pages complémentaires : événements, entreprises, appels d'offres, recherche globale. */
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Briefcase, Building2, Calendar, Check, ChevronRight, Clock, FileText, MapPin, MessageSquare, Search, Share2, Users } from "lucide-react";
import { Avatar, Empty, PageTop, Reveal, Stars, Verified, rise, spot, stagger } from "../components/ui";
import { ListingCard } from "./Landing";
import { CHURCHES, COMPANIES_PUB, EVENTS, EVENT_DETAILS, JOBS, LISTINGS, PROS, TENDERS, TENDER_DETAILS } from "../data/mock";
import { PROJECTS } from "../data/associes";
import { FormDrawer, toast, useDrawer, useGate, useSet } from "../lib/demo";

const share = () => { try { navigator.clipboard?.writeText(location.href); } catch { /* ignore */ } toast("Lien copié"); };

function DateBox({ date, big = false }: { date: string; big?: boolean }) {
  const [, d, m] = date.split(" ");
  return (
    <div className={`grid shrink-0 place-items-center border border-ligne bg-white text-center leading-none text-nuit ${big ? "h-16 w-16" : "h-14 w-14"}`}>
      <div><div className={`${big ? "text-[22px]" : "text-[18px]"} font-semibold`}>{d}</div><div className="mt-0.5 text-[10px] uppercase text-bordeaux">{m}</div></div>
    </div>
  );
}

/* ───────────── ÉVÉNEMENTS ───────────── */
export function Events() {
  const [k, setK] = useState("Tous");
  const going = useSet("events");
  const gate = useGate();
  const kinds = ["Tous", ...Array.from(new Set(Object.values(EVENT_DETAILS).map((e) => e.kind)))];
  const list = EVENTS.filter((e) => k === "Tous" || EVENT_DETAILS[e.id]?.kind === k);
  return (
    <>
      <PageTop crumbs={[["Événements"]]} title="Événements" subtitle="Cultes, louanges, afterworks, ateliers et collectes près de chez vous." action={<Link to="/proposer" className="btn-primary">Publier un événement</Link>}>
        <div className="mt-6 flex flex-wrap gap-2">{kinds.map((t) => <button key={t} onClick={() => setK(t)} className={`chip ${k === t ? "chip-on" : "chip-off"}`}>{t}</button>)}</div>
      </PageTop>
      <div className="wrap py-8">
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {list.map((e) => {
            const d = EVENT_DETAILS[e.id];
            const on = going.has(e.id);
            return (
              <motion.div variants={rise} key={e.id} className="group flex flex-col border border-ligne bg-white transition hover:shadow-lift">
                <Link to={`/evenements/${e.id}`} data-cursor="Voir" className="relative block aspect-[16/10] overflow-hidden">
                  <img src={d?.photo} alt="" className="img-cover transition-transform duration-[1.1s] group-hover:scale-105" />
                  <span className="tag absolute left-0 top-3 bg-white text-nuit">{d?.kind}</span>
                </Link>
                <div className="flex flex-1 gap-4 p-4">
                  <DateBox date={e.date} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/evenements/${e.id}`} className="font-medium leading-snug hover:text-ciel-600">{e.title}</Link>
                    <div className="mt-1 text-[13px] text-nuit-400">{e.time} · {e.place}</div>
                    <div className="text-[12px] text-nuit-300">{e.going + (on ? 1 : 0)} participants</div>
                  </div>
                </div>
                <div className="px-4 pb-4"><button onClick={() => gate(() => toast(going.toggle(e.id) ? "Participation enregistrée" : "Participation annulée", "info"))} className={`w-full ${on ? "btn-soft" : "btn-ghost"} btn-sm`}>{on ? <><Check className="h-4 w-4" />Je participe</> : "Participer"}</button></div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </>
  );
}

export function EventPage() {
  const { id } = useParams();
  const e = EVENTS.find((x) => x.id === id) ?? EVENTS[0];
  const d = EVENT_DETAILS[e.id];
  const going = useSet("events");
  const gate = useGate();
  const on = going.has(e.id);
  return (
    <>
      <div className="relative h-60 overflow-hidden bg-nuit sm:h-80"><img src={d?.photo} alt="" className="img-cover opacity-80" /><div className="absolute inset-0 bg-gradient-to-t from-nuit-950/90 to-transparent" />
        <div className="wrap absolute inset-x-0 bottom-0 flex items-end gap-5 pb-7 text-white">
          <DateBox date={e.date} big />
          <div className="min-w-0"><Link to="/evenements" className="mb-2 inline-flex items-center gap-1 text-[13px] text-white/70 hover:text-white"><ArrowLeft className="h-4 w-4" />Événements</Link><h1 className="text-[26px] font-semibold leading-tight sm:text-[34px]">{e.title}</h1><div className="text-white/75">{d?.kind} · organisé par {e.by}</div></div>
        </div>
      </div>
      <div className="wrap grid grid-cols-1 gap-10 py-8 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <div>
          <h2 className="text-[18px] font-semibold">À propos</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-nuit-500">{d?.desc}</p>
          <div className="mt-6 grid gap-px overflow-hidden border border-ligne bg-ligne sm:grid-cols-3">
            {[[Calendar, "Date", e.date], [Clock, "Heure", e.time], [MapPin, "Lieu", e.place]].map(([I, k, v]) => { const Ic = I as typeof Calendar; return <div key={k as string} className="bg-white p-4"><div className="flex items-center gap-2 text-[12px] uppercase tracking-wide text-nuit-300"><Ic className="h-4 w-4" />{k as string}</div><div className="mt-1 font-medium">{v as string}</div></div>; })}
          </div>
          <h2 className="mt-8 text-[18px] font-semibold">Ils participent</h2>
          <div className="mt-3 flex items-center gap-3"><div className="flex -space-x-2">{PROS.slice(0, 7).map((p) => <Avatar key={p.id} src={p.photo} name={p.name} size={36} ring />)}</div><span className="text-[14px] text-nuit-400">et {e.going - 7 + (on ? 1 : 0)} autres</span></div>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-[140px] lg:self-start">
          <div className="card p-6">
            <div className="text-[15px] font-semibold">{e.going + (on ? 1 : 0)} participants</div>
            <p className="mt-1 text-[13px] text-nuit-400">Entrée libre. Inscription conseillée pour l'organisation.</p>
            <button onClick={() => gate(() => toast(going.toggle(e.id) ? "Participation enregistrée" : "Participation annulée", "info"))} className={`mt-4 w-full ${on ? "btn-soft" : "btn-accent"}`}>{on ? <><Check className="h-4 w-4" />Je participe</> : "Je participe"}</button>
            <div className="mt-2 grid grid-cols-2 gap-2"><Link to="/messages" className="btn-ghost btn-sm"><MessageSquare className="h-4 w-4" />Contacter</Link><button onClick={share} className="btn-ghost btn-sm"><Share2 className="h-4 w-4" />Partager</button></div>
          </div>
          <Link to="/carte" className="link">Voir sur KOINÉO Map <ChevronRight className="h-4 w-4" /></Link>
        </aside>
      </div>
    </>
  );
}

/* ───────────── ENTREPRISES ───────────── */
export function Companies() {
  const [q, setQ] = useState("");
  const [sector, setSector] = useState("Tous");
  const sectors = ["Tous", ...Array.from(new Set(COMPANIES_PUB.map((c) => c.sector)))];
  const list = COMPANIES_PUB.filter((c) => (sector === "Tous" || c.sector === sector) && (c.name + c.desc + c.city).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageTop crumbs={[["Business Network", "/business"], ["Entreprises"]]} title="Entreprises" subtitle="Les entreprises de la communauté : leurs services, leurs offres d'emploi, leurs appels d'offres." action={<Link to="/inscription" className="btn-primary"><Building2 className="h-4 w-4" />Créer la page de mon entreprise</Link>}>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 border border-nuit-200 bg-white px-4"><Search className="h-4 w-4 text-nuit-300" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, activité, ville" className="w-full py-3 text-[14px] outline-none" /></label>
          <div className="flex flex-wrap gap-2">{sectors.map((t) => <button key={t} onClick={() => setSector(t)} className={`chip ${sector === t ? "chip-on" : "chip-off"}`}>{t}</button>)}</div>
        </div>
      </PageTop>
      <div className="wrap py-8">
        {list.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((c, i) => (
              <Reveal key={c.id} delay={(i % 3) * 0.05}>
                <Link to={`/entreprises/${c.id}`} data-cursor="Voir" onMouseMove={spot} className="spot group block border border-ligne bg-white transition hover:shadow-lift">
                  <div className="aspect-[16/7] overflow-hidden"><img src={c.photo} alt="" className="img-cover transition-transform duration-[1.1s] group-hover:scale-105" /></div>
                  <div className="flex gap-4 p-5">
                    <Avatar src={c.logo} name={c.name} size={48} className="-mt-10 border-2 border-white" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 font-semibold">{c.name} {c.verified && <Verified />}</div>
                      <div className="text-[13px] text-nuit-400">{c.sector} · {c.city} · {c.staff}</div>
                      <p className="mt-2 line-clamp-2 text-[13px] text-nuit-500">{c.desc}</p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : <Empty title="Aucune entreprise ne correspond" />}
      </div>
    </>
  );
}

export function CompanyPage() {
  const { id } = useParams();
  const c = COMPANIES_PUB.find((x) => x.id === id) ?? COMPANIES_PUB[0];
  const follow = useSet("follow-co");
  const gate = useGate();
  const jobs = JOBS.filter((j) => j.company === c.name);
  const tenders = TENDERS.filter((t) => t.by === c.name);
  const team = PROS.filter((p) => p.city === c.city).slice(0, 4);
  const on = follow.has(c.id);
  return (
    <>
      <div className="relative h-48 overflow-hidden bg-nuit sm:h-64"><img src={c.photo} alt="" className="img-cover opacity-70" /><div className="absolute inset-0 bg-gradient-to-t from-nuit-950/80 to-transparent" /></div>
      <div className="wrap">
        <div className="-mt-12 flex flex-col gap-5 border-b border-ligne pb-6 sm:flex-row sm:items-end">
          <Avatar src={c.logo} name={c.name} size={104} className="border-4 border-white" />
          <div className="min-w-0 flex-1"><h1 className="flex items-center gap-2 text-[26px] font-semibold">{c.name} {c.verified && <Verified className="!h-5 !w-5" />}</h1><div className="text-nuit-400">{c.sector} · {c.city} · {c.staff}</div></div>
          <div className="flex flex-wrap gap-2"><Link to="/messages" className="btn-primary"><MessageSquare className="h-4 w-4" />Contacter</Link><button onClick={() => gate(() => toast(follow.toggle(c.id) ? `Vous suivez ${c.name}` : "Vous ne suivez plus cette entreprise", "info"))} className={on ? "btn-soft" : "btn-ghost"}>{on ? <><Check className="h-4 w-4" />Suivie</> : "Suivre"}</button></div>
        </div>
      </div>
      <div className="wrap grid grid-cols-1 gap-10 py-8 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
        <div className="space-y-10">
          <section><h2 className="text-[18px] font-semibold">Présentation</h2><p className="mt-2 text-[15px] leading-relaxed text-nuit-500">{c.desc}</p></section>
          <section>
            <h2 className="mb-3 border-b border-ligne pb-3 text-[18px] font-semibold">Offres d'emploi <span className="text-nuit-300">· {jobs.length}</span></h2>
            {jobs.length ? jobs.map((j) => <Link key={j.id} to="/emploi" className="flex items-center justify-between border-b border-ligne py-3 hover:text-ciel-600"><div><div className="font-medium">{j.title}</div><div className="text-[13px] text-nuit-400">{j.type} · {j.city}</div></div><ChevronRight className="h-4 w-4 text-nuit-300" /></Link>) : <p className="text-[14px] text-nuit-400">Aucune offre en ce moment.</p>}
          </section>
          <section>
            <h2 className="mb-3 border-b border-ligne pb-3 text-[18px] font-semibold">Appels d'offres <span className="text-nuit-300">· {tenders.length}</span></h2>
            {tenders.length ? tenders.map((t) => <Link key={t.id} to={`/appels-offres/${t.id}`} className="flex items-center justify-between border-b border-ligne py-3 hover:text-ciel-600"><div><div className="font-medium">{t.title}</div><div className="text-[13px] text-nuit-400">Réponse avant le {t.deadline}</div></div><ChevronRight className="h-4 w-4 text-nuit-300" /></Link>) : <p className="text-[14px] text-nuit-400">Aucun appel d'offres en cours.</p>}
          </section>
        </div>
        <aside className="space-y-6">
          <div className="card p-5"><div className="font-semibold">Informations</div><div className="mt-3 space-y-2 text-[14px] text-nuit-500"><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-nuit-300" />{c.city}</div><div className="flex items-center gap-2"><Users className="h-4 w-4 text-nuit-300" />{c.staff}</div><div className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-nuit-300" />{c.sector}</div></div></div>
          <div><div className="mb-2 font-semibold">Membres de l'équipe</div>{team.map((p) => <Link key={p.id} to={`/professionnels/${p.id}`} className="flex items-center gap-3 py-2"><Avatar src={p.photo} name={p.name} size={36} /><div className="min-w-0"><div className="text-[14px] font-medium">{p.name}</div><div className="truncate text-[12px] text-nuit-300">{p.role}</div></div></Link>)}</div>
        </aside>
      </div>
    </>
  );
}

/* ───────────── APPEL D'OFFRES ───────────── */
export function TenderPage() {
  const { id } = useParams();
  const t = TENDERS.find((x) => x.id === id) ?? TENDERS[0];
  const d = TENDER_DETAILS[t.id];
  const sent = useSet("tenders");
  const gate = useGate();
  const f = useDrawer<boolean>();
  const on = sent.has(t.id);
  return (
    <>
      <PageTop crumbs={[["Business Network", "/business"], ["Appel d'offres"]]} title={t.title} subtitle={`${t.by} · ${d?.cat} · ${d?.city}`} />
      <div className="wrap grid grid-cols-1 gap-10 py-8 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <div>
          <h2 className="text-[18px] font-semibold">Le besoin</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-nuit-500">{d?.desc}</p>
          <h2 className="mt-8 text-[18px] font-semibold">Ce qui est attendu</h2>
          <ul className="mt-3 space-y-2">{d?.needs.map((n) => <li key={n} className="flex items-center gap-2 text-[15px] text-nuit-500"><Check className="h-4 w-4 text-ciel" />{n}</li>)}</ul>
          <h2 className="mt-8 text-[18px] font-semibold">Comment ça marche</h2>
          <div className="mt-3 grid gap-px overflow-hidden border border-ligne bg-ligne sm:grid-cols-3">{["Vous envoyez une proposition", "L'entreprise compare les réponses", "Vous échangez par messagerie"].map((s, i) => <div key={s} className="bg-white p-4"><div className="text-[20px] font-semibold text-ciel">{i + 1}</div><div className="mt-1 text-[14px]">{s}</div></div>)}</div>
        </div>
        <aside className="lg:sticky lg:top-[140px] lg:self-start">
          <div className="card p-6">
            <div className="flex items-center gap-2 text-[13px] text-nuit-400"><Clock className="h-4 w-4" />Réponse avant le {t.deadline}</div>
            <div className="mt-1 flex items-center gap-2 text-[13px] text-nuit-400"><FileText className="h-4 w-4" />{t.offers + (on ? 1 : 0)} propositions reçues</div>
            {on ? <div className="mt-5 flex items-center gap-2 bg-ciel-50 px-4 py-3 text-[14px] text-ciel-700"><Check className="h-4 w-4" />Proposition envoyée</div>
              : <button onClick={() => gate(() => f.show(true))} className="btn-accent mt-5 w-full">Faire une proposition</button>}
            <Link to="/messages" className="btn-ghost mt-2 w-full"><MessageSquare className="h-4 w-4" />Poser une question</Link>
          </div>
        </aside>
      </div>
      <FormDrawer open={!!f.open} onClose={f.close} title="Faire une proposition" intro={<>Pour : <b className="text-nuit">{t.title}</b></>} done="Proposition envoyée à l'entreprise" onDone={() => sent.add(t.id)}
        fields={[{ name: "approche", label: "Votre approche", type: "textarea", required: true, placeholder: "Comment vous comptez répondre au besoin…" }, { name: "delai", label: "Délai proposé", placeholder: "Ex. 6 semaines" }, { name: "refs", label: "Références", placeholder: "Liens vers des réalisations" }, { name: "doc", label: "Document (facultatif)", type: "file" }]} submit="Envoyer ma proposition" />
    </>
  );
}

/* ───────────── RECHERCHE GLOBALE ───────────── */
const TYPES = ["Tout", "Services", "Professionnels", "Entreprises", "Églises", "Emplois", "Événements", "Projets"] as const;
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const q = params.get("q") ?? "";
  const type = (params.get("type") as (typeof TYPES)[number]) ?? "Tout";
  const [v, setV] = useState(q);
  const m = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  const r = {
    Services: LISTINGS.filter((l) => m(l.title + l.category + l.seller + l.city)),
    Professionnels: PROS.filter((p) => m(p.name + p.role + p.city + p.skills.join(" "))),
    Entreprises: COMPANIES_PUB.filter((c) => m(c.name + c.sector + c.city + c.desc)),
    Églises: CHURCHES.filter((c) => m(c.name + c.type + c.city + c.need)),
    Emplois: JOBS.filter((j) => m(j.title + j.company + j.city + j.type)),
    Événements: EVENTS.filter((e) => m(e.title + e.place + e.by)),
    Projets: PROJECTS.filter((x) => m(x.name + x.pitch + x.sector + x.city + x.seeking + x.wants.join(" "))),
  };
  const total = Object.values(r).reduce((a, b) => a + b.length, 0);
  const show = (t: keyof typeof r) => (type === "Tout" || type === t) && r[t].length > 0;
  const go = (e: FormEvent) => { e.preventDefault(); setParams({ q: v, type }); };
  const head = (t: keyof typeof r) => <div className="mb-4 flex items-end justify-between border-b border-ligne pb-3"><h2 className="text-[18px] font-semibold">{t} <span className="text-nuit-300">· {r[t].length}</span></h2>{type === "Tout" && r[t].length > 3 && <button onClick={() => setParams({ q, type: t })} className="link">Tout voir <ChevronRight className="h-4 w-4" /></button>}</div>;
  const lim = <X,>(a: X[]) => (type === "Tout" ? a.slice(0, 3) : a);
  return (
    <>
      <PageTop crumbs={[["Recherche"]]} title={q ? <>Résultats pour « {q} »</> : "Rechercher sur KOINÉO"} subtitle={`${total} résultat${total > 1 ? "s" : ""}`}>
        <form onSubmit={go} className="mt-6 flex border border-nuit-200 bg-white focus-within:border-ciel">
          <Search className="ml-4 h-5 w-5 self-center text-nuit-300" />
          <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Une personne, un service, une église, une offre…" className="min-w-0 flex-1 px-3 py-3.5 text-[15px] outline-none" />
          <button className="bg-bordeaux px-5 text-[14px] font-medium text-white hover:bg-bordeaux-500 sm:px-8">Rechercher</button>
        </form>
        <div className="mt-4 flex gap-2 overflow-x-auto scrollbar-none">{TYPES.map((t) => <button key={t} onClick={() => setParams({ q, type: t })} className={`chip shrink-0 ${type === t ? "chip-on" : "chip-off"}`}>{t}{t !== "Tout" && <span className="opacity-60">{r[t].length}</span>}</button>)}</div>
      </PageTop>
      <div className="wrap space-y-12 py-8">
        {total === 0 && <Empty title="Aucun résultat">Essayez un autre mot, ou parcourez les <Link to="/categories" className="link">catégories</Link>.</Empty>}
        {show("Services") && <section>{head("Services")}<div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{lim(r.Services).map((l) => <ListingCard key={l.id} l={l} />)}</div></section>}
        {show("Professionnels") && <section>{head("Professionnels")}<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{lim(r.Professionnels).map((p) => <Link key={p.id} to={`/professionnels/${p.id}`} className="card card-hover flex items-center gap-4 p-4"><Avatar src={p.photo} name={p.name} size={48} /><div className="min-w-0 flex-1"><div className="flex items-center gap-1 font-medium">{p.name} {p.verified && <Verified />}</div><div className="truncate text-[13px] text-nuit-400">{p.role} · {p.city}</div><Stars value={p.rating} reviews={p.reviews} /></div></Link>)}</div></section>}
        {show("Entreprises") && <section>{head("Entreprises")}<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{lim(r.Entreprises).map((c) => <Link key={c.id} to={`/entreprises/${c.id}`} className="card card-hover flex items-center gap-4 p-4"><Avatar src={c.logo} name={c.name} size={48} /><div className="min-w-0"><div className="font-medium">{c.name}</div><div className="truncate text-[13px] text-nuit-400">{c.sector} · {c.city}</div></div></Link>)}</div></section>}
        {show("Églises") && <section>{head("Églises")}<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{lim(r.Églises).map((c) => <Link key={c.id} to={`/eglises/${c.id}`} className="card card-hover flex items-center gap-4 p-4"><img src={c.photo} alt="" className="h-14 w-20 shrink-0 object-cover" /><div className="min-w-0"><div className="flex items-center gap-1 font-medium">{c.name} {c.verified && <Verified />}</div><div className="truncate text-[13px] text-nuit-400">{c.type} · {c.city}</div></div></Link>)}</div></section>}
        {show("Emplois") && <section>{head("Emplois")}{lim(r.Emplois).map((j) => <Link key={j.id} to="/emploi" className="flex items-center justify-between border-b border-ligne py-3 hover:text-ciel-600"><div><div className="font-medium">{j.title}</div><div className="text-[13px] text-nuit-400">{j.company} · {j.type} · {j.city}</div></div><ChevronRight className="h-4 w-4 text-nuit-300" /></Link>)}</section>}
        {show("Événements") && <section>{head("Événements")}<div className="grid gap-3 sm:grid-cols-2">{lim(r.Événements).map((e) => <Link key={e.id} to={`/evenements/${e.id}`} className="flex gap-4 border border-ligne p-4 hover:shadow-lift"><DateBox date={e.date} /><div className="min-w-0"><div className="font-medium">{e.title}</div><div className="text-[13px] text-nuit-400">{e.time} · {e.place}</div></div></Link>)}</div></section>}
        {show("Projets") && <section>{head("Projets")}<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{lim(r.Projets).map((x) => <Link key={x.id} to={`/associes/${x.id}`} className="flex gap-4 border border-ligne p-4 hover:shadow-lift"><img src={x.photo} alt="" className="h-16 w-20 shrink-0 object-cover" /><div className="min-w-0"><div className="font-medium">{x.name}</div><div className="text-[12px] text-nuit-400">{x.city} · {x.stage}</div><div className="mt-1 truncate text-[13px] text-bordeaux">Cherche : {x.seeking}</div></div></Link>)}</div></section>}
        {total > 0 && <div className="border-t border-ligne pt-6 text-[14px] text-nuit-400">Vous ne trouvez pas ? <button onClick={() => nav("/proposer")} className="link">Publiez une demande</button> : les membres vous répondent.</div>}
      </div>
    </>
  );
}

