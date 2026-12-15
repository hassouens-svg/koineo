import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Briefcase, Building2, Check, Church, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { LogoMark } from "../components/Logo";
import { Avatar } from "../components/ui";
import { supabase } from "../lib/supabase";
import { MEMBERS } from "../data/mock";
import { signIn } from "../lib/session";
import { useExamples } from "../lib/site";
import { toast } from "../lib/demo";

/** Gabarit écran d'authentification : panneau de marque + formulaire */
function AuthFrame({ children, back = "/" }: { children: ReactNode; photo?: string; quote?: string; who?: string; back?: string }) {
  const examples = useExamples();
  return (
    <div className="grid min-h-[100svh] bg-white lg:grid-cols-[1fr_1.1fr] grid-cols-1 [&>*]:min-w-0">
      <div className="relative hidden overflow-hidden bg-nuit text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:48px_48px]" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 0.06, scale: 1 }} transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }} className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2"><LogoMark size={560} mono="#FFFFFF" /></motion.div>
        <Link to="/" className="relative m-10 flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded bg-white"><LogoMark size={30} /></span><span className="text-[19px] font-semibold tracking-[.14em]">KOINÉO</span></Link>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="relative mx-10 mt-auto mb-12 max-w-md">
          <div className="text-[56px] font-light italic leading-none text-or/60">κοινωνία</div>
          <p className="mt-5 text-[17px] leading-relaxed text-white/80">Le nom s'inspire de <em>Koinonia</em>, un terme grec associé à la communion, au partage et à la fraternité.</p>
          <div className="mt-8 border-t border-white/15 pt-6 text-[15px] font-medium leading-relaxed">Les talents se rencontrent.<br />Les opportunités circulent.<br /><span className="text-ciel-300">La communauté grandit.</span></div>
          {examples && <div className="mt-8 flex items-center gap-3 text-[13px] text-white/60"><div className="flex -space-x-2">{MEMBERS.slice(0, 5).map((m) => <Avatar key={m.name} src={m.photo} name={m.name} size={30} ring className="!ring-nuit" />)}</div>Une communauté qui grandit chaque jour</div>}
        </motion.div>
      </div>
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to={back} className="flex items-center gap-2 text-[14px] font-medium text-nuit-400 hover:text-nuit"><ArrowLeft className="h-4 w-4" /> Retour</Link>
          <Link to="/" className="flex items-center gap-2 lg:hidden"><LogoMark size={28} /><span className="font-semibold tracking-[.14em]">KOINÉO</span></Link>
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-[12px] text-nuit-300">En continuant, vous acceptez nos <Link to="/legal#cgu" className="underline">conditions d'utilisation</Link> et notre <Link to="/legal#confidentialite" className="underline">politique de confidentialité</Link>.</p>
      </div>
    </div>
  );
}

// Fournisseurs lus en direct dans la configuration Supabase : le bouton Google apparaît
// dès que Google est activé dans le tableau de bord, sans redéploiement. En démo, tout s'affiche.
let providersCache: Record<string, boolean> | null = null;
function useProviders() {
  const [p, setP] = useState<Record<string, boolean> | null>(providersCache);
  useEffect(() => {
    if (!supabase || providersCache) return;
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } })
      .then((r) => r.json()).then((d) => { providersCache = d.external ?? {}; setP(providersCache); }).catch(() => setP({}));
  }, []);
  return (k: string) => !supabase || !!p?.[k];
}

function Social({ onClick }: { onClick: (p: "google" | "apple") => void }) {
  const enabled = useProviders();
  if (!enabled("google") && !enabled("apple")) return null;
  return (
    <div className="grid gap-3">
      {enabled("google") && <button type="button" onClick={() => onClick("google")} className="btn-ghost w-full !py-3.5">
        <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.4-.2-2.1H12v4h6c-.1 1-.8 2.5-2.3 3.5v2.8h3.7c2.1-2 3.2-4.9 3.2-8.2z" /><path fill="#34A853" d="M12 23c3 0 5.6-1 7.4-2.7l-3.7-2.8c-1 .7-2.3 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2v2.9C3.8 20.6 7.6 23 12 23z" /><path fill="#FBBC05" d="M5.8 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V7H2C1.4 8.5 1 10.2 1 12s.4 3.5 1 5l3.8-2.9z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.6 2.1 15 1 12 1 7.6 1 3.8 3.4 2 7l3.8 2.9C6.7 7.3 9.1 5.4 12 5.4z" /></svg>
        Continuer avec Google
      </button>}
      {enabled("apple") && <button type="button" onClick={() => onClick("apple")} className="btn w-full bg-black !py-3.5 text-white hover:bg-black/85">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9s-2-.9-3.4-.9c-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3.1-1.5z" /></svg>
        Continuer avec Apple
      </button>}
      <div className="my-3 flex items-center gap-4 text-[13px] text-nuit-300"><span className="h-px flex-1 bg-nuit/10" />ou<span className="h-px flex-1 bg-nuit/10" /></div>
    </div>
  );
}

async function oauth(p: "google" | "apple", nav: (s: string) => void) {
  if (!supabase) { signIn("membre"); return nav("/"); }
  await supabase.auth.signInWithOAuth({ provider: p, options: { redirectTo: window.location.origin + "/mon-espace", queryParams: p === "google" ? { prompt: "select_account" } : undefined } });
}

/* ───────── CONNEXION ───────── */
export function Login() {
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) { signIn("membre"); return nav("/"); }
    const { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
    if (error) setErr(error.message.includes("confirm") ? "Confirmez d'abord votre adresse via l'e-mail reçu." : "E-mail ou mot de passe incorrect."); else nav(new URLSearchParams(location.search).get("next") || "/mon-espace");
  }
  return (
    <AuthFrame >
      <h1 className="title text-[30px]">Connexion</h1>
      <p className="mt-2 text-nuit-300">Connectez-vous pour retrouver votre communauté.</p>
      <div className="mt-8"><Social onClick={(p) => oauth(p, nav)} /></div>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">E-mail</label><div className="relative"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit-300" /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input !pl-11" placeholder="vous@exemple.fr" /></div></div>
        <div>
          <div className="flex justify-between"><label className="label">Mot de passe</label><Link to="/mot-de-passe" className="text-[13px] font-medium text-ciel-600">Oublié ?</Link></div>
          <div className="relative"><Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit-300" /><input type={show ? "text" : "password"} required value={pwd} onChange={(e) => setPwd(e.target.value)} className="input !px-11" placeholder="••••••••" /><button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-nuit-300" aria-label="Afficher">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
        </div>
        {err && <p className="text-[13px] font-medium text-bordeaux">{err}</p>}
        <button className="btn-primary w-full !py-3.5">Se connecter</button>
      </form>
      {!supabase && <p className="mt-4 text-center text-[12px] text-nuit-300">Démo : saisissez une adresse commençant par « admin » pour ouvrir le back-office.</p>}
      <p className="mt-6 text-center text-[14px] text-nuit-300">Pas encore membre ? <Link to="/inscription" className="font-semibold text-nuit underline-offset-4 hover:underline">Créer un compte</Link></p>
    </AuthFrame>
  );
}

/* ───────── MOT DE PASSE OUBLIÉ ───────── */
export function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (supabase) await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/nouveau-mot-de-passe" });
    setSent(true);
  }
  return (
    <AuthFrame back="/connexion" >
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <span className="icon-box h-14 w-14"><Mail className="h-6 w-6" /></span>
            <h1 className="title mt-6 text-[30px]">Vérifiez vos e-mails.</h1>
            <p className="mt-2 text-nuit-300">Si un compte existe pour <b className="text-nuit">{email}</b>, vous recevrez un lien pour choisir un nouveau mot de passe.</p>
            <Link to="/connexion" className="btn-primary mt-8 w-full !py-3.5">Retour à la connexion</Link>
          </motion.div>
        ) : (
          <motion.form key="f" onSubmit={submit} exit={{ opacity: 0 }}>
            <h1 className="title text-[30px]">Mot de passe oublié.</h1>
            <p className="mt-2 text-nuit-300">Indiquez votre e-mail, nous vous envoyons un lien de réinitialisation.</p>
            <label className="label mt-8">E-mail</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="vous@exemple.fr" />
            <button className="btn-primary mt-5 w-full !py-3.5">Envoyer le lien</button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthFrame>
  );
}

/* ───────── NOUVEAU MOT DE PASSE (après le lien reçu par e-mail) ───────── */
export function NewPassword() {
  const nav = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (pw.length < 8) return setErr("8 caractères minimum.");
    if (pw !== pw2) return setErr("Les deux mots de passe ne sont pas identiques.");
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr(/session/i.test(error.message) ? "Le lien a expiré. Redemandez un lien depuis « Mot de passe oublié »." : "Impossible de changer le mot de passe : " + error.message);
    toast("Mot de passe modifié");
    nav("/mon-espace");
  }
  return (
    <AuthFrame back="/connexion">
      <form onSubmit={submit}>
        <h1 className="title text-[30px]">Nouveau mot de passe.</h1>
        <p className="mt-2 text-nuit-300">Choisissez un mot de passe d'au moins 8 caractères.</p>
        <label className="label mt-8">Nouveau mot de passe</label>
        <input type="password" required autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className="input" />
        <label className="label mt-4">Confirmer</label>
        <input type="password" required autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} className="input" />
        {err && <p className="mt-3 text-[13px] text-bordeaux">{err}</p>}
        <button disabled={busy} className="btn-primary mt-5 w-full !py-3.5 disabled:opacity-60">Enregistrer</button>
        <Link to="/mot-de-passe" className="mt-4 block text-center text-[13px] text-nuit-400">Redemander un lien</Link>
      </form>
    </AuthFrame>
  );
}

/* ───────── INSCRIPTION (3 étapes) ───────── */
const TYPES = [
  { k: "particulier", l: "Particulier", d: "Découvrir, échanger, s'entraider", i: User },
  { k: "pro", l: "Professionnel", d: "Proposer mes services", i: Briefcase },
  { k: "entreprise", l: "Entreprise", d: "Recruter, publier des appels d'offres", i: Building2 },
  { k: "eglise", l: "Église ou association", d: "Créer notre page officielle", i: Church },
];

export function Register() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [type, setType] = useState(params.get("type") ?? "particulier");
  const [form, setForm] = useState({ name: "", email: "", password: "", city: "" });
  const [consent, setConsent] = useState({ cgu: false, map: false, faith: false });
  const [msg, setMsg] = useState<string | null>(null);

  async function finish() {
    if (!supabase) { signIn("membre"); return nav("/"); }
    const { error } = await supabase.auth.signUp({ email: form.email, password: form.password, options: { emailRedirectTo: window.location.origin + "/", data: { full_name: form.name, account_type: type, city: form.city, consents: consent } } });
    if (error) setMsg(error.message.includes("registered") ? "Un compte existe déjà avec cette adresse." : error.message); else setMsg("Compte créé. Vérifiez vos e-mails et cliquez sur le lien de confirmation, puis connectez-vous.");
  }

  const titles = ["Vous êtes…", "Créez votre compte.", "Vos choix de confidentialité."];
  return (
    <AuthFrame >
      <div className="mb-8 flex items-center gap-3">
        {step > 0 && <button onClick={() => setStep(step - 1)} className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-nuit/15" aria-label="Précédent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex flex-1 gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-nuit/10"><motion.span className="block h-full bg-nuit" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5 }} /></span>)}</div>
        <span className="text-[13px] font-semibold text-nuit-300">{step + 1}/3</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
          <h1 className="title text-[30px]">{titles[step]}</h1>
          {step === 0 && (
            <>
              <p className="mt-2 text-nuit-300">Votre espace s'adapte à votre profil. Modifiable plus tard.</p>
              <div className="mt-7 grid gap-3">
                {TYPES.map(({ k, l, d, i: I }) => (
                  <button key={k} onClick={() => setType(k)} className={`flex items-center gap-4 rounded bg-white p-4 text-left ring-1 transition ${type === k ? "ring-2 ring-nuit" : "ring-ligne hover:ring-nuit-300"}`}>
                    <span className={`grid h-12 w-12 place-items-center rounded transition ${type === k ? "bg-nuit text-white" : "bg-ivoire text-nuit"}`}><I className="h-5 w-5" strokeWidth={1.8} /></span>
                    <span className="flex-1"><span className="block font-bold">{l}</span><span className="text-[14px] text-nuit-300">{d}</span></span>
                    <span className={`grid h-6 w-6 place-items-center rounded-full transition ${type === k ? "bg-nuit text-white" : "ring-2 ring-nuit/15"}`}>{type === k && <Check className="h-3.5 w-3.5" />}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep(1)} className="btn-primary mt-7 w-full !py-3.5">Continuer <ArrowRight className="h-4 w-4" /></button>
              <p className="mt-6 text-center text-[14px] text-nuit-300">Déjà membre ? <Link to="/connexion" className="font-semibold text-nuit hover:underline">Se connecter</Link></p>
            </>
          )}
          {step === 1 && (
            <>
              <p className="mt-2 text-nuit-300">Gratuit, sans engagement.</p>
              <div className="mt-7"><Social onClick={(p) => oauth(p, nav)} /></div>
              <div className="space-y-4">
                <div><label className="label">{type === "eglise" ? "Nom de l'église ou de l'association" : type === "entreprise" ? "Nom de l'entreprise" : "Nom public"}</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder={type === "eglise" ? "Église Le Rocher" : "Prénom N."} /></div>
                <div><label className="label">E-mail</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="vous@exemple.fr" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Mot de passe</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" placeholder="8 caractères min." /></div>
                  <div><label className="label">Ville</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" placeholder="Dijon" /></div>
                </div>
              </div>
              <button onClick={() => setStep(2)} className="btn-primary mt-7 w-full !py-3.5">Continuer <ArrowRight className="h-4 w-4" /></button>
            </>
          )}
          {step === 2 && (
            <>
              <p className="mt-2 text-nuit-300">Vous gardez le contrôle. Tout est modifiable dans « Mon espace ».</p>
              <div className="mt-7 space-y-3">
                {[
                  { k: "cgu" as const, t: "J'accepte les conditions d'utilisation et la politique de confidentialité.", req: true },
                  { k: "map" as const, t: "Apparaître sur KOINÉO Map (zone approximative, jamais mon adresse)." },
                  { k: "faith" as const, t: "J'autorise l'affichage de mon église / confession. Donnée sensible : consentement distinct, facultatif." },
                ].map(({ k, t, req }) => (
                  <button key={k} onClick={() => setConsent((c) => ({ ...c, [k]: !c[k] }))} className={`flex w-full items-start gap-3 rounded bg-white p-4 text-left ring-1 transition ${consent[k] ? "ring-nuit" : "ring-nuit/10"}`}>
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-sm transition ${consent[k] ? "bg-nuit text-white" : "ring-2 ring-nuit/20"}`}>{consent[k] && <Check className="h-3.5 w-3.5" />}</span>
                    <span className="text-[14px] leading-relaxed">{t} {req && <span className="font-bold text-bordeaux">*</span>}</span>
                  </button>
                ))}
              </div>
              <button disabled={!consent.cgu} onClick={finish} className="btn-accent mt-7 w-full !py-3.5 disabled:opacity-40">Créer mon compte</button>
              {msg && <p className="mt-4 text-center text-[14px] text-nuit-500">{msg}</p>}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </AuthFrame>
  );
}
