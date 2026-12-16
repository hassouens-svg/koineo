// Premier paramétrage du compte, juste après l'inscription (e-mail ou Google).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Briefcase, Building2, Check, Church, Gift, Loader2, Rocket, ShoppingBag, Sparkles, Store, User } from "lucide-react";
import { LogoMark } from "../components/Logo";
import { toast } from "../lib/demo";
import { refreshProfile, useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import { CONTACT_RULE, dbError, hasContact, notify } from "../lib/shop";
import { CITIES } from "../data/vitrine";

const TYPES = [["particulier", "Particulier", "Je suis membre de la communauté", User], ["pro", "Indépendant", "Micro-entrepreneur, artisan, freelance…", Briefcase], ["entreprise", "Entreprise", "Société, commerce", Building2], ["eglise", "Église ou association", "Je représente une structure", Church]] as const;
const GOALS = [["acheter", "Acheter et réserver", ShoppingBag], ["vendre_produits", "Vendre des produits", Store], ["vendre_services", "Proposer mes services", Sparkles], ["donner", "Donner ou aider", Gift], ["projet", "Porter ou soutenir un projet", Rocket]] as const;
const REVENUE = [["debut", "Je débute, je ne sais pas encore"], ["moins_1k", "Moins de 1 000 € par an"], ["1k_10k", "1 000 à 10 000 € par an"], ["10k_50k", "10 000 à 50 000 € par an"], ["plus_50k", "Plus de 50 000 € par an"]] as const;
const HEARD = ["Mon église", "Un ami ou la famille", "Les réseaux sociaux", "Une recherche Google", "Un événement", "Autre"];

export default function Welcome() {
  const s = useSession();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ public_name: s?.name ?? "", city: s?.city ?? "", account_type: "particulier", goals: ["acheter"] as string[], activity: "", revenue_estimate: "", heard_from: "" });
  const [busy, setBusy] = useState(false);
  const sells = f.goals.some((g) => g.startsWith("vendre"));
  const steps = sells ? 3 : 2;
  const toggle = (g: string) => setF({ ...f, goals: f.goals.includes(g) ? f.goals.filter((x) => x !== g) : [...f.goals, g] });
  const ok = [f.public_name.trim().length >= 2 && f.city.trim().length >= 2, f.goals.length > 0, !sells || (!!f.revenue_estimate && f.activity.trim().length >= 3)][step];
  const finish = async () => {
    if (hasContact(f.public_name, f.activity)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const { error } = await supabase!.from("profiles").update({ public_name: f.public_name.trim(), city: f.city.trim(), account_type: f.account_type, goals: f.goals, activity: f.activity.trim() || null, revenue_estimate: f.revenue_estimate || null, heard_from: f.heard_from || null, onboarded_at: new Date().toISOString() }).eq("id", s!.id!);
    if (error) { setBusy(false); toast("Enregistrement impossible : " + dbError(error.message), "error"); return; }
    await refreshProfile();
    notify("welcome");
    setBusy(false);
    toast(`Bienvenue sur KOINÉO, ${f.public_name.split(" ")[0]} !`);
    nav(sells ? "/ma-boutique" : f.goals.includes("donner") ? "/solidarite" : f.goals.includes("projet") ? "/tremplin" : "/marketplace", { replace: true });
  };
  const next = () => (step + 1 < steps ? setStep(step + 1) : finish());
  return (
    <div className="min-h-screen bg-ivoire">
      <div className="mx-auto max-w-xl px-4 py-8 sm:py-14">
        <div className="flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded bg-white"><LogoMark size={30} /></span><span className="text-[19px] font-semibold tracking-[.14em]">KOINÉO</span></div>
        <div className="mt-8 flex gap-1.5">{Array.from({ length: steps }, (_, i) => <span key={i} className={`h-1 flex-1 ${i <= step ? "bg-bordeaux" : "bg-nuit-100"}`} />)}</div>
        <div className="mt-6 border border-ligne bg-white p-5 sm:p-7">
          {step === 0 && (
            <>
              <h1 className="title text-[26px]">Bienvenue ! Faisons connaissance</h1>
              <p className="mt-1 text-[14px] text-nuit-400">Trois questions pour préparer votre compte. Vous pourrez tout changer ensuite.</p>
              <div className="mt-5"><label className="label">Votre nom affiché *</label><input value={f.public_name} onChange={(e) => setF({ ...f, public_name: e.target.value })} maxLength={60} className="input" placeholder="Prénom Nom, ou nom de votre activité" /></div>
              <div className="mt-4"><label className="label">Votre ville *</label><input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} list="w-cities" maxLength={60} className="input" placeholder="Ex. Dijon" /><datalist id="w-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist></div>
              <div className="mt-4"><span className="label">Vous êtes</span><div className="grid gap-2 sm:grid-cols-2">{TYPES.map(([k, l, d, I]) => <button key={k} type="button" onClick={() => setF({ ...f, account_type: k })} className={`flex items-start gap-3 border p-3 text-left ${f.account_type === k ? "border-nuit bg-nuit-50" : "border-ligne hover:border-nuit-200"}`}><I className="mt-0.5 h-5 w-5 shrink-0 text-bordeaux" strokeWidth={1.7} /><span><span className="block text-[14px] font-medium">{l}</span><span className="block text-[12px] text-nuit-400">{d}</span></span></button>)}</div></div>
            </>
          )}
          {step === 1 && (
            <>
              <h1 className="title text-[26px]">Que voulez-vous faire sur KOINÉO ?</h1>
              <p className="mt-1 text-[14px] text-nuit-400">Choisissez tout ce qui vous correspond. On peut être particulier et proposer des services.</p>
              <div className="mt-5 grid gap-2">{GOALS.map(([k, l, I]) => { const on = f.goals.includes(k); return <button key={k} type="button" onClick={() => toggle(k)} className={`flex items-center gap-3 border p-3.5 text-left text-[15px] ${on ? "border-nuit bg-nuit-50 font-medium" : "border-ligne hover:border-nuit-200"}`}><I className="h-5 w-5 text-bordeaux" strokeWidth={1.7} /><span className="flex-1">{l}</span><span className={`grid h-5 w-5 place-items-center border ${on ? "border-nuit bg-nuit text-white" : "border-nuit-200"}`}>{on && <Check className="h-3.5 w-3.5" />}</span></button>; })}</div>
              <div className="mt-5"><label className="label">Comment avez-vous connu KOINÉO ?</label><select value={f.heard_from} onChange={(e) => setF({ ...f, heard_from: e.target.value })} className="input"><option value="">Choisir…</option>{HEARD.map((h) => <option key={h}>{h}</option>)}</select></div>
            </>
          )}
          {step === 2 && (
            <>
              <h1 className="title text-[26px]">Votre activité</h1>
              <p className="mt-1 text-[14px] text-nuit-400">Pour vous guider au mieux (statut, plafonds, paiements). Ces réponses ne sont pas affichées publiquement.</p>
              <div className="mt-5"><label className="label">Que proposez-vous ? *</label><input value={f.activity} onChange={(e) => setF({ ...f, activity: e.target.value })} maxLength={200} className="input" placeholder="Ex. Coiffure afro à domicile, gâteaux sur commande…" /></div>
              <div className="mt-4"><span className="label">Combien pensez-vous encaisser sur KOINÉO ? *</span><div className="grid gap-2">{REVENUE.map(([k, l]) => <button key={k} type="button" onClick={() => setF({ ...f, revenue_estimate: k })} className={`border p-3 text-left text-[14px] ${f.revenue_estimate === k ? "border-nuit bg-nuit-50 font-medium" : "border-ligne hover:border-nuit-200"}`}>{l}</button>)}</div></div>
              {f.account_type === "particulier" && ["10k_50k", "plus_50k"].includes(f.revenue_estimate) && <p className="mt-4 bg-or-50 p-3 text-[13px] text-nuit-600">À ce niveau, il faut un statut : la micro-entreprise se crée gratuitement en quelques jours sur autoentrepreneur.urssaf.fr. En attendant, vous pouvez déjà ouvrir votre boutique.</p>}
              {f.account_type === "particulier" && ["moins_1k", "1k_10k", "debut"].includes(f.revenue_estimate) && <p className="mt-4 bg-ciel-50 p-3 text-[13px] text-ciel-700">Vous pouvez commencer en tant que particulier. Au-delà de 2 000 € encaissés, KOINÉO vous demandera un justificatif (SIRET ou autre).</p>}
            </>
          )}
          <div className="mt-7 flex items-center justify-between gap-3">
            {step > 0 ? <button onClick={() => setStep(step - 1)} className="btn-ghost"><ArrowLeft className="h-4 w-4" />Retour</button> : <span />}
            <button onClick={next} disabled={!ok || busy} className="btn-primary disabled:opacity-50">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{step + 1 < steps ? <>Continuer<ArrowRight className="h-4 w-4" /></> : sells ? "Créer mon compte et ma boutique" : "Accéder à mon compte"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
