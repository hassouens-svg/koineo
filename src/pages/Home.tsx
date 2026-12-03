import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarDays, FileText, HandHeart, Map as MapIcon, MapPin, Plus, Star } from "lucide-react";
import { Avatar, Section, Verified, rise, stagger } from "../components/ui";
import { CENTER, JOBS, LISTINGS, MAP_ITEMS, ME, POSTS, img } from "../data/mock";

const ACTIONS = [
  { to: "/app/marketplace", label: "Publier une annonce", icon: Plus },
  { to: "/app/marketplace", label: "Demander un devis", icon: FileText },
  { to: "/app/map", label: "Ouvrir la carte", icon: MapIcon },
  { to: "/app/solidarite", label: "Proposer de l'aide", icon: HandHeart },
];

const km = (lat: number, lng: number) => Math.hypot((lat - CENTER.lat) * 111, (lng - CENTER.lng) * 75).toFixed(1);

export default function Home() {
  const events = MAP_ITEMS.filter((i) => i.kind === "evenement");
  const around = MAP_ITEMS.filter((m) => ["pro", "service", "entrepreneur", "eglise", "asso"].includes(m.kind)).slice(0, 5);
  const date = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.div variants={rise}>
        <div className="text-[14px] font-medium capitalize text-nuit-300">{date}</div>
        <h1 className="h-display mt-1 text-[34px] sm:text-[44px]">Bonjour {ME.first}.</h1>
      </motion.div>

      <motion.div variants={rise} className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ACTIONS.map(({ to, label, icon: Icon }) => (
          <Link key={label} to={to} className="card card-hover group flex items-center gap-3 p-4">
            <span className="icon-tile h-11 w-11 transition group-hover:bg-nuit group-hover:text-white"><Icon className="h-5 w-5" strokeWidth={1.8} /></span>
            <span className="text-[14px] font-semibold leading-tight">{label}</span>
          </Link>
        ))}
      </motion.div>

      <motion.div variants={rise} className="mt-8 grid gap-5 lg:grid-cols-5">
        <Link to="/app/map" className="zoom-img group relative col-span-3 min-h-[340px] overflow-hidden rounded-[28px] bg-nuit">
          <img src={img("hero-worship")} alt="Soirée louange" className="img-cover absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-nuit-950/90 via-nuit-950/25 to-transparent" />
          <div className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-bold">Cette semaine près de vous</div>
          <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
            <div className="flex items-center gap-2 text-[14px] text-white/75"><CalendarDays className="h-4 w-4" /> Samedi 20h · Place Darcy, Dijon</div>
            <div className="mt-2 text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">Soirée louange inter-églises</div>
            <div className="mt-5 flex items-center justify-between">
              <div className="flex items-center gap-3"><div className="flex -space-x-2">{["p-chloe", "p-liam", "p-maria", "p-kai"].map((p) => <Avatar key={p} src={img(p)} name="" size={32} ring className="!ring-nuit-950" />)}</div><span className="text-[14px] text-white/75">42 participants</span></div>
              <span className="btn bg-white !py-2.5 text-nuit">Participer</span>
            </div>
          </div>
        </Link>
        <div className="card col-span-2 p-6">
          <div className="flex items-center justify-between"><h3 className="text-[18px] font-bold">Autour de moi</h3><span className="chip chip-off"><MapPin className="h-3.5 w-3.5" /> 5 km</span></div>
          <ul className="mt-3 divide-y divide-nuit/[.06]">
            {around.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <Avatar src={m.photo} name={m.name} size={44} />
                <div className="min-w-0 flex-1"><div className="flex items-center gap-1 truncate text-[15px] font-bold">{m.name} {m.verified && <Verified />}</div><div className="truncate text-[13px] text-nuit-300">{m.subtitle}</div></div>
                <span className="text-[13px] font-semibold text-nuit-300">{km(m.lat, m.lng)} km</span>
              </li>
            ))}
          </ul>
          <Link to="/app/map" className="btn-link mt-2">Voir sur la carte <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </motion.div>

      <Section title="Recommandés pour vous" action={<Link to="/app/marketplace" className="btn-link">Tout voir <ArrowRight className="h-4 w-4" /></Link>}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LISTINGS.slice(0, 4).map((l) => (
            <Link to="/app/marketplace" key={l.id} className="card card-hover group overflow-hidden">
              <div className="zoom-img relative aspect-[4/3] overflow-hidden"><img src={l.photo} alt={l.title} loading="lazy" className="img-cover" />{l.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-bold">{l.tag}</span>}</div>
              <div className="p-4">
                <div className="flex items-center gap-2 text-[13px] text-nuit-300"><Avatar src={l.sellerPhoto} name={l.seller} size={22} /> {l.seller} {l.verified && <Verified />}</div>
                <div className="mt-2 line-clamp-2 min-h-[44px] text-[15px] font-bold leading-snug">{l.title}</div>
                <div className="mt-3 flex items-center justify-between"><span className="flex items-center gap-1 text-[13px] font-semibold"><Star className="h-4 w-4 fill-or text-or" /> {l.rating}</span><span className="font-bold">{l.price}</span></div>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <div className="grid gap-x-8 lg:grid-cols-2">
        <Section title="Opportunités" action={<Link to="/app/emploi" className="btn-link">Emploi <ArrowRight className="h-4 w-4" /></Link>}>
          <div className="card divide-y divide-nuit/[.06]">
            {JOBS.slice(0, 4).map((j) => (
              <Link to="/app/emploi" key={j.id} className="flex items-center gap-4 p-4 transition hover:bg-ivoire-50">
                <img src={j.photo} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-bold">{j.title}</div><div className="text-[13px] text-nuit-300">{j.company} · {j.city}</div></div>
                <span className="chip chip-off">{j.type}</span>
              </Link>
            ))}
          </div>
        </Section>
        <Section title="Événements">
          <div className="card divide-y divide-nuit/[.06]">
            {[...events, MAP_ITEMS[5]].map((e, i) => (
              <div key={e.id} className="flex items-center gap-4 p-4">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ivoire text-center"><div><div className="text-[10px] font-bold uppercase text-bordeaux">Déc</div><div className="text-[20px] font-bold leading-none">{12 + i * 3}</div></div></div>
                <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-bold">{e.name}</div><div className="truncate text-[13px] text-nuit-300">{e.subtitle}</div></div>
                <button className="btn-ghost !px-4 !py-2 text-[13px]">Participer</button>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section title="Nouveaux professionnels">
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-none">
          {MAP_ITEMS.filter((p) => ["pro", "service", "entrepreneur", "membre"].includes(p.kind)).map((p) => (
            <div key={p.id} className="card w-[190px] shrink-0 overflow-hidden">
              <div className="aspect-square overflow-hidden"><img src={p.photo} alt={p.name} loading="lazy" className="img-cover" /></div>
              <div className="p-4">
                <div className="flex items-center gap-1 truncate text-[15px] font-bold">{p.name} {p.verified && <Verified />}</div>
                <div className="truncate text-[13px] text-nuit-300">{p.subtitle}</div>
                <button className="btn-ghost mt-3 w-full !py-2 text-[13px]">Se connecter</button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Actualités du réseau" action={<Link to="/app/business" className="btn-link">Business <ArrowUpRight className="h-4 w-4" /></Link>}>
        <div className="grid gap-5 lg:grid-cols-3">
          {POSTS.map((p) => (
            <div key={p.id} className="card overflow-hidden">
              {p.image && <img src={p.image} alt="" className="aspect-[16/9] w-full object-cover" />}
              <div className="p-5">
                <div className="flex items-center gap-3"><Avatar src={p.photo} name={p.author} size={38} /><div><div className="text-[14px] font-bold">{p.author}</div><div className="text-[12px] text-nuit-300">{p.role} · {p.time}</div></div></div>
                <p className="mt-3 text-[14px] leading-relaxed text-nuit-500">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </motion.div>
  );
}
