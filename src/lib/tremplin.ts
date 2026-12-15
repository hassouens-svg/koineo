/* KOINÉO Tremplin — données et actions.
   Deux moteurs derrière la même interface :
   - Supabase (membre connecté pour de vrai) : tables projects, project_offers, project_meetings, project_cheers ;
   - démonstration (localStorage) : les réponses des autres membres sont simulées. */
import { useEffect, useSyncExternalStore } from "react";
import { useExamples } from "./site";
import { MENTORS, PROJECTS, TALENTS, type Project, type SupportKind } from "../data/tremplin";
import { toast } from "./demo";
import { useSession } from "./session";
import { supabase } from "./supabase";

export type OfferStatus = "envoyee" | "acceptee" | "declinee" | "retiree";
export type Meeting = {
  id: string; offerId: string; mode: "visio" | "presentiel"; startsAt: string; duration: number;
  place?: string; visioUrl?: string; note?: string; byMe: boolean;
  status: "proposee" | "confirmee" | "annulee" | "faite"; outcome?: "continuer" | "en_rester_la";
};
export type Offer = {
  id: string; projectId: string; projectName: string; projectPhoto: string; kind: SupportKind; message: string; availability?: string;
  status: OfferStatus; createdAt: string;
  /** true : c'est moi qui propose mon aide ; false : proposition reçue sur un de mes projets */
  mine: boolean;
  other: { name: string; photo?: string; headline?: string };
  meeting?: Meeting;
};
export type MyProject = { id: string; name: string; pitch: string; status: "en_attente" | "publie" | "masque"; photo: string };
export type NewProject = { name: string; pitch: string; sector: string; city: string; stage: string; seeking: string; supports: SupportKind[]; wants: string[]; commitment: string; problem: string; private: string };
export type NewMeeting = { mode: "visio" | "presentiel"; startsAt: string; duration: number; place?: string; note?: string };

type State = { offers: Offer[]; cheers: string[]; mine: MyProject[]; live: Project[]; ready: boolean };
let state: State = { offers: [], cheers: [], mine: [], live: [], ready: false };
const subs = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; subs.forEach((f) => f()); };

const uid = () => Math.random().toString(36).slice(2, 10);
const first = (n: string) => n.split(" ")[0];
export const jitsi = (offerId: string, at: string) => `https://meet.jit.si/koineo-${offerId.replace(/-/g, "")}-${at.replace(/\D/g, "").slice(0, 12)}`;

/* ───────────── Démonstration ───────────── */
const KEY = "koineo-tremplin";
const inDays = (d: number, h = 19) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, 0, 0, 0); return x.toISOString().slice(0, 16); };
function seed(): Pick<State, "offers" | "cheers" | "mine"> {
  const louange = PROJECTS.find((p) => p.id === "a5")!;
  return {
    mine: [{ id: "m1", name: "Lumen Studio", pitch: "Agence de communication pour les églises et les associations.", status: "publie", photo: "/img/pj-board.jpg" }],
    cheers: ["a2"],
    offers: [
      // Ma proposition à Louange Studio : acceptée, Hugo propose une visio que je dois confirmer
      { id: "o1", projectId: "a5", projectName: louange.name, projectPhoto: louange.photo, kind: "reseau", message: "Je travaille avec une dizaine d'églises à Dijon, je peux vous présenter à leurs responsables louange.", availability: "Soirs et week-ends", status: "acceptee", createdAt: inDays(-6), mine: true,
        other: { name: louange.founder.name, photo: louange.founder.photo, headline: louange.founder.role },
        meeting: { id: "g1", offerId: "o1", mode: "visio", startsAt: inDays(3, 20), duration: 45, visioUrl: jitsi("o1", inDays(3, 20)), byMe: false, status: "proposee", note: "On fait le point sur les églises à contacter en premier ?" } },
      // Reçues sur mon projet Lumen Studio
      { id: "o2", projectId: "m1", projectName: "Lumen Studio", projectPhoto: "/img/pj-board.jpg", kind: "rejoindre", message: "Développeur no-code, je peux construire vos outils clients le soir. Votre projet a du sens pour moi.", availability: "Soirs et week-ends", status: "envoyee", createdAt: inDays(-1), mine: false,
        other: { name: TALENTS[0].name, photo: TALENTS[0].photo, headline: TALENTS[0].headline } },
      { id: "o3", projectId: "m1", projectName: "Lumen Studio", projectPhoto: "/img/pj-board.jpg", kind: "conseiller", message: "J'accompagne des créateurs depuis 20 ans. Je vous propose de relire votre prévisionnel et vos statuts.", availability: "2 heures par mois", status: "acceptee", createdAt: inDays(-9), mine: false,
        other: { name: MENTORS[0].name, photo: MENTORS[0].photo, headline: MENTORS[0].role },
        meeting: { id: "g2", offerId: "o3", mode: "presentiel", startsAt: inDays(6, 10), duration: 60, place: "Café du Théâtre, place du Théâtre, Dijon", byMe: true, status: "confirmee" } },
      { id: "o4", projectId: "m1", projectName: "Lumen Studio", projectPhoto: "/img/pj-board.jpg", kind: "reseau", message: "Je connais bien les réseaux commerciaux à Dijon, je peux vous ouvrir quelques portes.", availability: "Temps partiel", status: "envoyee", createdAt: inDays(-2), mine: false,
        other: { name: TALENTS[2].name, photo: TALENTS[2].photo, headline: TALENTS[2].headline } },
    ],
  };
}
function demoLoad() {
  try { const raw = JSON.parse(localStorage.getItem(KEY) || "null"); if (raw?.offers) return set({ ...raw, live: [], ready: true }); } catch { /* ignore */ }
  set({ ...seed(), live: [], ready: true });
}
const demoSave = () => { try { localStorage.setItem(KEY, JSON.stringify({ offers: state.offers, cheers: state.cheers, mine: state.mine })); } catch { /* ignore */ } };
const patchOffer = (id: string, f: (o: Offer) => Offer) => { set({ offers: state.offers.map((o) => (o.id === id ? f(o) : o)) }); demoSave(); };

/* ───────────── Supabase ───────────── */
const STAGE_LABEL: Record<string, Project["stage"]> = { idee: "Idée", prototype: "Prototype", premiers_clients: "Premiers clients", croissance: "En croissance" };
export const STAGE_KEY: Record<string, string> = { "Idée": "idee", "Prototype": "prototype", "Premiers clients": "premiers_clients", "En croissance": "croissance" };
const ago = (d: string) => { const n = Math.round((Date.now() - +new Date(d)) / 864e5); return n <= 0 ? "aujourd'hui" : n === 1 ? "hier" : n < 7 ? `il y a ${n} jours` : n < 30 ? `il y a ${Math.round(n / 7)} semaine${n >= 14 ? "s" : ""}` : `il y a ${Math.round(n / 30)} mois`; };

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export function fromRow(r: Row): Project {
  return {
    id: r.id, name: r.name, pitch: r.pitch, sector: r.sector ?? "", city: r.city ?? "", remote: !!r.remote, photo: r.photo_url || "/img/pj-board.jpg",
    stage: STAGE_LABEL[r.stage] ?? "Idée", since: String(new Date(r.created_at).getFullYear()),
    founder: { name: r.owner_name ?? "Membre KOINÉO", photo: r.owner_photo ?? "", role: r.owner_role ?? "Porteur·se du projet" },
    seeking: r.seeking ?? "", wants: r.wants ?? [], commitment: r.commitment ?? "Temps partiel", deal: "",
    brings: r.brings ?? [], problem: r.problem ?? "", done: r.done ?? [], values: r.values_text ?? "",
    private: { figures: [], needs: "", next: "" }, interested: 0, posted: ago(r.created_at), supports: r.supports ?? ["rejoindre"], live: true, ownerId: r.owner_id,
  };
}

async function liveLoadPublic() {
  if (!supabase) return;
  const { data } = await supabase.from("projects").select("*").eq("status", "publie").order("created_at", { ascending: false }).limit(60);
  set({ live: (data ?? []).map(fromRow) });
}
async function liveLoad(me: string) {
  if (!supabase) return;
  const [proj, feed, meet, ch] = await Promise.all([
    supabase.from("projects").select("id,name,pitch,status,photo_url").eq("owner_id", me),
    supabase.from("offer_feed").select("*").order("created_at", { ascending: false }),
    supabase.from("project_meetings").select("*").neq("status", "annulee").order("created_at", { ascending: false }),
    supabase.from("project_cheers").select("project_id").eq("user_id", me),
  ]);
  const meetings = (meet.data ?? []) as Row[];
  const offers: Offer[] = ((feed.data ?? []) as Row[]).map((f) => {
    const mine = f.user_id === me;
    const m = meetings.find((x) => x.offer_id === f.id);
    return {
      id: f.id, projectId: f.project_id, projectName: f.project_name, projectPhoto: f.project_photo || "/img/pj-board.jpg", kind: f.kind, message: f.message, availability: f.availability,
      status: f.status, createdAt: f.created_at, mine,
      other: mine ? { name: f.owner_name ?? "Porteur du projet", photo: f.owner_photo ?? undefined } : { name: f.helper_name, photo: f.helper_photo ?? undefined, headline: f.helper_city ?? undefined },
      meeting: m && { id: m.id, offerId: m.offer_id, mode: m.mode, startsAt: m.starts_at, duration: m.duration_min, place: m.place ?? undefined, visioUrl: m.visio_url ?? undefined, note: m.note ?? undefined, byMe: m.proposed_by === me, status: m.status, outcome: m.outcome ?? undefined },
    };
  });
  set({
    offers, cheers: ((ch.data ?? []) as Row[]).map((c) => c.project_id),
    mine: ((proj.data ?? []) as Row[]).map((p) => ({ id: p.id, name: p.name, pitch: p.pitch, status: p.status, photo: p.photo_url || "/img/pj-board.jpg" })),
    ready: true,
  });
}

/* ───────────── Initialisation ───────────── */
let mode: string | null = null;
function ensure(key: string, me?: string) {
  if (mode === key) return;
  mode = key;
  if (key === "demo") demoLoad();
  else { set({ offers: [], cheers: [], mine: [], ready: false }); if (me) { void liveLoadPublic(); void liveLoad(me); } else void liveLoadPublic().then(() => set({ ready: true })); }
}

/* ───────────── Hook ───────────── */
export function useTremplin() {
  const s = useSession();
  const live = !!supabase && !s?.demo;
  const me = live ? s?.id : undefined;
  const key = live ? `live:${me ?? "anon"}` : "demo";
  useEffect(() => ensure(key, me), [key, me]);
  if (mode === null) ensure(key, me);
  const st = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  const reload = () => (me ? liveLoad(me) : Promise.resolve());
  const fail = (e: { message: string } | null) => { if (e) { toast(e.message.includes("propre projet") ? "On ne propose pas son aide à son propre projet." : "Action impossible pour le moment. Réessayez.", "info"); return true; } return false; };

  /** Projets visibles : ceux de la base, puis les exemples. */
  const examples = useExamples();
  const projects: Project[] = examples ? [...st.live, ...PROJECTS] : st.live;
  const offerFor = (projectId: string) => st.offers.find((o) => o.mine && o.projectId === projectId && o.status !== "retiree");

  return {
    ...st, live, projects, offerFor,
    received: st.offers.filter((o) => !o.mine),
    sent: st.offers.filter((o) => o.mine),
    meetings: st.offers.filter((o) => o.meeting && o.meeting.status !== "annulee"),
    /** Exemples affichés en mode réel : on montre le fonctionnement sans écrire en base. */
    isExample: (p: Project) => live && !p.live,

    async offer(p: Project, kind: SupportKind, message: string, availability: string) {
      if (live && !p.live) { toast("C'est un projet d'exemple : votre proposition n'est pas envoyée.", "info"); return false; }
      if (live && supabase && me) {
        const { error } = await supabase.from("project_offers").insert({ project_id: p.id, user_id: me, kind, message, availability });
        if (fail(error)) return false;
        await reload(); toast(`Proposition envoyée à ${first(p.founder.name)}`); return true;
      }
      const o: Offer = { id: uid(), projectId: p.id, projectName: p.name, projectPhoto: p.photo, kind, message, availability, status: "envoyee", createdAt: new Date().toISOString(), mine: true, other: { name: p.founder.name, photo: p.founder.photo, headline: p.founder.role } };
      set({ offers: [o, ...state.offers.filter((x) => !(x.mine && x.projectId === p.id))] }); demoSave();
      toast(`Proposition envoyée à ${first(p.founder.name)}`);
      setTimeout(() => { patchOffer(o.id, (x) => ({ ...x, status: "acceptee" })); toast(`${first(p.founder.name)} a accepté votre proposition. Planifiez une rencontre.`); }, 2600);
      return true;
    },
    async answer(o: Offer, ok: boolean) {
      const status: OfferStatus = ok ? "acceptee" : "declinee";
      if (live && supabase) { if (fail((await supabase.from("project_offers").update({ status }).eq("id", o.id)).error)) return; await reload(); }
      else patchOffer(o.id, (x) => ({ ...x, status }));
      toast(ok ? `Vous accompagnez désormais ${first(o.other.name)} : proposez une rencontre` : "Proposition déclinée. Un message de remerciement est envoyé.", ok ? "ok" : "info");
    },
    async withdraw(o: Offer) {
      if (live && supabase) { if (fail((await supabase.from("project_offers").update({ status: "retiree" }).eq("id", o.id)).error)) return; await reload(); }
      else patchOffer(o.id, (x) => ({ ...x, status: "retiree" }));
      toast("Proposition retirée", "info");
    },
    async propose(o: Offer, m: NewMeeting) {
      const startsAt = new Date(m.startsAt).toISOString();
      if (live && supabase) {
        if (o.meeting) await supabase.from("project_meetings").update({ status: "annulee" }).eq("id", o.meeting.id);
        const { error } = await supabase.from("project_meetings").insert({ offer_id: o.id, mode: m.mode, starts_at: startsAt, duration_min: m.duration, place: m.mode === "presentiel" ? m.place : null, note: m.note || null, proposed_by: me });
        if (fail(error)) return; await reload();
      } else {
        const g: Meeting = { id: uid(), offerId: o.id, mode: m.mode, startsAt: m.startsAt, duration: m.duration, place: m.mode === "presentiel" ? m.place : undefined, visioUrl: m.mode === "visio" ? jitsi(o.id, m.startsAt) : undefined, note: m.note, byMe: true, status: "proposee" };
        patchOffer(o.id, (x) => ({ ...x, meeting: g }));
        setTimeout(() => { patchOffer(o.id, (x) => (x.meeting?.id === g.id ? { ...x, meeting: { ...g, status: "confirmee" } } : x)); toast(`${first(o.other.name)} a confirmé la rencontre`); }, 2500);
      }
      toast(`Rencontre proposée à ${first(o.other.name)}`);
    },
    async meetingStatus(o: Offer, status: Meeting["status"], outcome?: Meeting["outcome"]) {
      if (!o.meeting) return;
      if (live && supabase) { if (fail((await supabase.from("project_meetings").update({ status, outcome: outcome ?? null }).eq("id", o.meeting.id)).error)) return; await reload(); }
      else patchOffer(o.id, (x) => ({ ...x, meeting: x.meeting && { ...x.meeting, status, outcome } }));
      toast(status === "confirmee" ? "Rencontre confirmée" : status === "annulee" ? "Rencontre annulée" : outcome === "continuer" ? "Belle nouvelle : vous continuez ensemble" : "C'est noté. Merci pour cet échange.", status === "annulee" ? "info" : "ok");
    },
    async cheer(p: Project) {
      const on = !st.cheers.includes(p.id);
      if (live && supabase && me && p.live) {
        if (on) await supabase.from("project_cheers").insert({ project_id: p.id, user_id: me });
        else await supabase.from("project_cheers").delete().eq("project_id", p.id).eq("user_id", me);
      }
      set({ cheers: on ? [...state.cheers, p.id] : state.cheers.filter((x) => x !== p.id) });
      if (!live) demoSave();
      if (on) toast(`${first(p.founder.name)} saura que vous soutenez ${p.name}`);
    },
    async submit(n: NewProject) {
      if (live && supabase && me) {
        const { data, error } = await supabase.from("projects").insert({
          owner_id: me, name: n.name, pitch: n.pitch, sector: n.sector || null, city: n.city || null, stage: STAGE_KEY[n.stage] ?? "idee",
          seeking: n.seeking || null, supports: n.supports.length ? n.supports : ["rejoindre"], wants: n.wants, commitment: n.commitment || null, problem: n.problem || null,
        }).select("id").single();
        if (fail(error)) return false;
        if (n.private) await supabase.from("project_private").insert({ project_id: data!.id, needs: n.private });
        await reload();
      } else {
        set({ mine: [{ id: uid(), name: n.name, pitch: n.pitch, status: "en_attente", photo: "/img/pj-board.jpg" }, ...state.mine] }); demoSave();
      }
      toast("Projet envoyé : il sera visible après une relecture rapide");
      return true;
    },
  };
}

/** Détails confidentiels d'un projet réel (lisibles seulement si la proposition a été acceptée). */
export async function loadPrivate(projectId: string) {
  if (!supabase) return null;
  const { data } = await supabase.from("project_private").select("figures,needs,next_step").eq("project_id", projectId).maybeSingle();
  return data ? { figures: data.figures ? String(data.figures).split("\n").filter(Boolean) : [], needs: data.needs ?? "", next: data.next_step ?? "" } : null;
}

/** Fichier .ics pour ajouter la rencontre à son agenda. */
export function icsHref(m: Meeting, title: string) {
  const d = (x: Date) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(m.startsAt), end = new Date(+start + m.duration * 60000);
  const where = m.mode === "visio" ? m.visioUrl ?? "Visio" : m.place ?? "";
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KOINEO//Tremplin//FR", "BEGIN:VEVENT", `UID:${m.id}@koineo`, `DTSTAMP:${d(new Date())}`, `DTSTART:${d(start)}`, `DTEND:${d(end)}`, `SUMMARY:${title}`, `LOCATION:${where.replace(/,/g, "\\,")}`, `DESCRIPTION:${(m.note ?? "Rencontre KOINÉO Tremplin").replace(/\n/g, " ")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
