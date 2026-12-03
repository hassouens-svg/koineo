import { motion } from "framer-motion";
import { useState } from "react";
import { Bell, Bookmark, Briefcase, CalendarDays, Church, Clock, FileText, Gift, Handshake, Heart, MapPin, MessageCircle, Paperclip, Plus, Repeat2, Send, Share2, Users } from "lucide-react";
import { Avatar, PageHeader, Section, Verified, rise, stagger } from "../components/ui";
import { CONVERSATIONS, JOBS, MAP_ITEMS, ME, POSTS, SOLIDARITY, img } from "../data/mock";

/* ───────────── BUSINESS ───────────── */
export function Business() {
  return (
    <>
      <PageHeader eyebrow="Business Network" title="Entreprendre ensemble." subtitle="Partenaires, fournisseurs, appels d'offres et groupes thématiques." action={<button className="btn-primary"><Plus className="h-4 w-4" /> Publier un besoin</button>} />
      <div className="grid gap-8 lg:grid-cols-3">
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5 lg:col-span-2">
          <div className="card flex items-center gap-3 p-4">
            <Avatar src={ME.photo} name={ME.name} size={44} />
            <button className="flex-1 rounded-full bg-ivoire px-5 py-3 text-left text-[14px] text-nuit-300">Partagez une actualité, un projet, un besoin…</button>
          </div>
          {POSTS.map((p) => (
            <motion.article variants={rise} key={p.id} className="card overflow-hidden">
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <Avatar src={p.photo} name={p.author} size={46} />
                  <div className="flex-1"><div className="flex items-center gap-1 text-[15px] font-bold">{p.author} <Verified /></div><div className="text-[13px] text-nuit-300">{p.role} · {p.time}</div></div>
                  {p.tender && <span className="chip bg-or-50 text-or-700 ring-1 ring-or/30"><FileText className="h-3.5 w-3.5" /> Appel d'offres</span>}
                </div>
                <p className="mt-4 text-[15px] leading-relaxed">{p.text}</p>
                {p.tender && <button className="btn-accent mt-4 !py-2.5"><Send className="h-4 w-4" /> Envoyer une proposition</button>}
              </div>
              {p.image && <img src={p.image} alt="" className="aspect-[16/8] w-full object-cover" />}
              <div className="flex gap-6 border-t border-nuit/[.06] px-5 py-3 text-[13px] font-semibold text-nuit-300">
                <button className="flex items-center gap-1.5 hover:text-bordeaux"><Heart className="h-4 w-4" /> {p.likes}</button>
                <button className="flex items-center gap-1.5 hover:text-nuit"><MessageCircle className="h-4 w-4" /> {p.comments}</button>
                <button className="flex items-center gap-1.5 hover:text-nuit"><Share2 className="h-4 w-4" /> Partager</button>
              </div>
            </motion.article>
          ))}
        </motion.div>
        <aside className="space-y-5">
          <div className="card p-5">
            <h3 className="font-bold">Groupes thématiques</h3>
            {[["Entrepreneurs Bourgogne", "biz-friends", 312], ["Tech & Foi", "biz-laptop", 128], ["Femmes d'impact", "biz-meeting", 540], ["Artisans du bâtiment", "cat-build", 86]].map(([g, p, n]) => (
              <div key={g as string} className="mt-4 flex items-center gap-3">
                <img src={img(p as string)} alt="" className="h-11 w-11 rounded-xl object-cover" />
                <div className="flex-1 text-[14px] font-semibold">{g}<div className="text-[12px] font-normal text-nuit-300">{n} membres</div></div>
                <button className="text-[13px] font-semibold text-bordeaux">Rejoindre</button>
              </div>
            ))}
          </div>
          <div className="card p-5">
            <h3 className="font-bold">Partenaires suggérés</h3>
            {MAP_ITEMS.filter((m) => ["entrepreneur", "pro", "service"].includes(m.kind)).map((m) => (
              <div key={m.id} className="mt-4 flex items-center gap-3">
                <Avatar src={m.photo} name={m.name} size={42} />
                <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-bold">{m.name}</div><div className="truncate text-[12px] text-nuit-300">{m.subtitle}</div></div>
                <button className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-nuit/12 hover:bg-ivoire" aria-label="Partenariat"><Handshake className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

/* ───────────── EMPLOI ───────────── */
export function Jobs() {
  const [type, setType] = useState("Tous");
  const list = JOBS.filter((j) => type === "Tous" || j.type === type);
  return (
    <>
      <PageHeader eyebrow="Career & Jobs" title="Travailler, recruter, évoluer." subtitle="CDI, CDD, alternance, stages et missions freelance dans des structures qui partagent vos valeurs." action={<div className="flex gap-2"><button className="btn-ghost"><Bell className="h-4 w-4" /> Alerte</button><button className="btn-primary"><Plus className="h-4 w-4" /> Publier une offre</button></div>} />
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {["Tous", "CDI", "CDD", "Alternance", "Stage", "Freelance"].map((t) => <button key={t} onClick={() => setType(t)} className={`chip ${type === t ? "chip-on" : "chip-off"}`}>{t}</button>)}
      </div>
      <motion.div variants={stagger} initial="hidden" animate="show" className="mt-6 grid gap-3">
        {list.map((j) => (
          <motion.div variants={rise} key={j.id} className="card card-hover flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
            <img src={j.photo} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
            <div className="flex-1">
              <div className="text-[17px] font-bold">{j.title}</div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-nuit-300">
                <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> {j.company}</span>
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {j.city} · {j.distance}</span>
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {j.posted}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="chip chip-off">{j.type}</span>
              <span className="chip bg-ivoire text-nuit">{j.salary}</span>
              <button className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-nuit/12" aria-label="Sauvegarder"><Bookmark className="h-4 w-4" /></button>
              <button className="btn-primary !py-2.5">Postuler</button>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}

/* ───────────── SOLIDARITÉ ───────────── */
export function Solidarity() {
  return (
    <>
      <PageHeader eyebrow="Solidarité" title="Donner, échanger, s'entraider." subtitle="Dons, troc de compétences, entraide, logement et collectes — 100 % gratuit." action={<button className="btn-primary"><Plus className="h-4 w-4" /> Proposer</button>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[{ i: Gift, l: "Donner un objet" }, { i: Repeat2, l: "Troquer un talent" }, { i: Handshake, l: "Demander de l'aide" }, { i: Heart, l: "Lancer une collecte" }].map(({ i: I, l }) => (
          <button key={l} className="card card-hover group flex items-center gap-3 p-4 text-left">
            <span className="icon-tile h-11 w-11 transition group-hover:bg-bordeaux group-hover:text-white"><I className="h-5 w-5" strokeWidth={1.8} /></span>
            <span className="text-[14px] font-semibold">{l}</span>
          </button>
        ))}
      </div>
      <motion.div variants={stagger} initial="hidden" animate="show" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SOLIDARITY.map((s) => (
          <motion.div variants={rise} key={s.id} className="card card-hover overflow-hidden">
            <div className="zoom-img relative aspect-[16/10] overflow-hidden"><img src={s.photo} alt="" loading="lazy" className="img-cover" /><span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-bold">{s.kind}</span></div>
            <div className="p-5">
              <h3 className="text-[17px] font-bold">{s.title}</h3>
              <div className="mt-1 text-[13px] text-nuit-300">{s.who} · {s.city}</div>
              {"progress" in s && s.progress !== undefined && (
                <div className="mt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-ivoire"><motion.div initial={{ width: 0 }} animate={{ width: `${s.progress}%` }} transition={{ duration: 1.2, delay: 0.3 }} className="h-full rounded-full bg-bordeaux" /></div>
                  <div className="mt-1.5 text-[12px] font-semibold text-bordeaux">{s.progress} % de l'objectif</div>
                </div>
              )}
              <button className="btn-ghost mt-4 w-full !py-2.5">Je suis intéressé·e</button>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}

/* ───────────── ÉGLISES ───────────── */
export function Churches() {
  const list = MAP_ITEMS.filter((m) => m.kind === "eglise" || m.kind === "asso");
  return (
    <>
      <PageHeader eyebrow="Églises & communautés" title="Églises et associations." subtitle="Pages officielles, événements, besoins en prestataires et liens entre communautés." action={<button className="btn-primary"><Church className="h-4 w-4" /> Créer la page de mon église</button>} />
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-5 md:grid-cols-3">
        {list.map((c) => (
          <motion.div variants={rise} key={c.id} className="card card-hover overflow-hidden">
            <div className="zoom-img aspect-[16/10] overflow-hidden"><img src={c.photo} alt={c.name} className="img-cover" /></div>
            <div className="p-5">
              <div className="flex items-center gap-1.5 text-[18px] font-bold">{c.name} {c.verified && <Verified />}</div>
              <div className="text-[13px] text-nuit-300">{c.subtitle} · {c.city}</div>
              <p className="mt-3 text-[14px] text-nuit-500">{c.bio}</p>
              <div className="mt-4 grid grid-cols-2 gap-2"><button className="btn-ghost !py-2.5">Suivre</button><button className="btn-primary !py-2.5">Contacter</button></div>
            </div>
          </motion.div>
        ))}
      </motion.div>
      <Section title="Besoins publiés par les églises">
        <div className="grid gap-4 sm:grid-cols-3">
          {[["cat-photo", "Vidéaste pour le culte de Noël", "Église Le Rocher"], ["conference", "Technicien sonorisation", "Paroisse Saint-Michel"], ["cat-tech", "Refonte du site web", "Les Mains Ouvertes"]].map(([p, t, w]) => (
            <div key={t} className="card flex items-center gap-4 p-4"><img src={img(p)} alt="" className="h-16 w-16 rounded-2xl object-cover" /><div className="flex-1"><div className="font-bold leading-tight">{t}</div><div className="text-[13px] text-nuit-300">{w}</div><button className="btn-link mt-1 !text-[13px]">Proposer mes services</button></div></div>
          ))}
        </div>
      </Section>
    </>
  );
}

/* ───────────── MESSAGES ───────────── */
export function Messages() {
  const [active, setActive] = useState(CONVERSATIONS[0]);
  return (
    <>
      <PageHeader title="Messages" />
      <div className="card grid h-[calc(100svh-250px)] min-h-[480px] overflow-hidden md:grid-cols-[320px_1fr]">
        <div className="border-r border-nuit/[.06]">
          {CONVERSATIONS.map((c) => (
            <button key={c.id} onClick={() => setActive(c)} className={`flex w-full items-center gap-3 px-4 py-4 text-left transition ${active.id === c.id ? "bg-ivoire" : "hover:bg-ivoire-50"}`}>
              <Avatar src={c.photo} name={c.name} size={46} />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between text-[14px] font-bold"><span className="truncate">{c.name}</span><span className="text-[11px] font-medium text-nuit-300">{c.time}</span></div>
                <div className="truncate text-[13px] text-nuit-300">{c.last}</div>
              </div>
              {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1.5 text-[11px] font-bold text-white">{c.unread}</span>}
            </button>
          ))}
        </div>
        <div className="hidden flex-col md:flex">
          <div className="flex items-center gap-3 border-b border-nuit/[.06] px-5 py-3.5">
            <Avatar src={active.photo} name={active.name} size={40} />
            <div><div className="font-bold">{active.name}</div>{active.context && <div className="text-[12px] text-bordeaux">À propos de : {active.context}</div>}</div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-ivoire-50 p-6">
            <div className="max-w-[70%] rounded-[20px] rounded-bl-md bg-white px-4 py-2.5 text-[14px] shadow-soft">Bonjour ! J'ai vu votre annonce, êtes-vous disponible en janvier ?</div>
            <div className="ml-auto max-w-[70%] rounded-[20px] rounded-br-md bg-nuit px-4 py-2.5 text-[14px] text-white">Oui tout à fait. Pouvez-vous me préciser le besoin ?</div>
            <div className="max-w-[70%] rounded-[20px] rounded-bl-md bg-white px-4 py-2.5 text-[14px] shadow-soft">{active.last}</div>
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2 border-t border-nuit/[.06] p-3">
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full text-nuit-300 hover:bg-ivoire" aria-label="Joindre"><Paperclip className="h-5 w-5" /></button>
            <input className="input !rounded-full !py-3" placeholder="Écrire un message…" />
            <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-nuit text-white" aria-label="Envoyer"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      </div>
    </>
  );
}

/* ───────────── NOTIFICATIONS ───────────── */
export function Notifications() {
  const items = [
    { p: img("p-ben"), t: "Ben Lefèvre a accepté votre demande de connexion", d: "il y a 5 min", i: Users },
    { p: img("p-kai"), t: "Nouveau devis reçu : captation vidéo (250 €)", d: "il y a 1 h", i: FileText },
    { p: img("hero-worship"), t: "Soirée louange samedi — 42 participants", d: "il y a 3 h", i: CalendarDays },
    { p: img("biz-cowork"), t: "3 nouvelles offres correspondent à votre alerte « Communication »", d: "hier", i: Briefcase },
    { p: img("sol-kids"), t: "La collecte « Salle des jeunes » a atteint 68 %", d: "hier", i: Heart },
  ];
  return (
    <>
      <PageHeader title="Notifications" />
      <motion.div variants={stagger} initial="hidden" animate="show" className="card divide-y divide-nuit/[.06]">
        {items.map(({ p, t, d, i: I }) => (
          <motion.div variants={rise} key={t} className="flex items-center gap-4 p-4">
            <div className="relative"><Avatar src={p} name="" size={48} /><span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-nuit text-white ring-2 ring-white"><I className="h-3 w-3" /></span></div>
            <div className="flex-1"><div className="text-[14px] font-semibold">{t}</div><div className="text-[12px] text-nuit-300">{d}</div></div>
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}
