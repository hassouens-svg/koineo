import { AnimatePresence } from "framer-motion";
import { Suspense, lazy, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Tremplin, { ProjectPage } from "./pages/Tremplin";
import SiteLayout from "./components/SiteLayout";
import Splash from "./components/Splash";
import Cursor from "./components/Cursor";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
const MapPage = lazy(() => import("./pages/MapPage"));
import { Categories, ListingDetail, Listings, ProProfile, Pros } from "./pages/Marketplace";
import { Business, ChurchPage, Churches, Favorites, Jobs, Messages, Notifications } from "./pages/Sections";
import { MySpace, ProSpace, Publish } from "./pages/Account";
import { ForgotPassword, Login, Register } from "./pages/Auth";
import { About, Contact, Legal } from "./pages/PublicPages";
import AdminLayout from "./pages/admin/AdminLayout";
import * as A from "./pages/admin/Admin";
import PopupsAdmin from "./pages/admin/Popups";
import ShopsAdmin from "./pages/admin/ShopsAdmin";
import SolidariteAdmin from "./pages/admin/SolidariteAdmin";
import ReportsAdmin from "./pages/admin/ReportsAdmin";
import * as R from "./pages/admin/RealAdmin";
import Marketplace, { ExampleOffer, ExampleShop } from "./pages/Market";
import Solidarite, { SolidariteDetail, SolidariteExample, ThreadPage, Threads } from "./pages/Dons";
import { CartPage, MyShop, OrderPage, ProductPage, ShopPage } from "./pages/Shop";
import { useSession } from "./lib/session";
import { useExamples } from "./lib/site";
import { ComingSoon, Help, LaunchHome } from "./pages/Launch";
import { NewPassword } from "./pages/Auth";
import LaunchAdmin from "./pages/admin/LaunchAdmin";
import { supabase } from "./lib/supabase";
import { useLocation, useNavigate } from "react-router-dom";
import Welcome from "./pages/Welcome";
import { Toaster } from "./lib/demo";
import { Companies, CompanyPage, EventPage, Events, SearchPage, TenderPage } from "./pages/More";

function shouldSplash() {
  try {
    if (/[?&](nosplash|apercu)/.test(location.search)) return false;
    return !sessionStorage.getItem("koineo-splash");
  } catch { return true; }
}

/** Rubrique encore en exemples : remplacée par « Bientôt » au lancement. */
function Ex({ pole, children }: { pole: string; children: JSX.Element }) {
  return useExamples() ? children : <ComingSoon pole={pole} />;
}

/** Pages réservées aux membres connectés */
function Member({ children }: { children: JSX.Element }) {
  return useSession() ? children : <Navigate to="/connexion" replace />;
}

export default function App() {
  const [splash, setSplash] = useState(shouldSplash);
  const s = useSession();
  const examples = useExamples();
  const nav = useNavigate();
  // Lien « mot de passe oublié » : on ouvre la page pour choisir le nouveau mot de passe.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((e) => { if (e === "PASSWORD_RECOVERY") nav("/nouveau-mot-de-passe"); });
    return () => data.subscription.unsubscribe();
  }, [nav]);
  // Nouveau compte (e-mail ou Google) : on passe d'abord par le paramétrage du compte.
  const { pathname } = useLocation();
  useEffect(() => {
    if (s?.needsWelcome && !/^\/(bienvenue|connexion|inscription|nouveau-mot-de-passe|legal|aide)/.test(pathname)) nav("/bienvenue", { replace: true });
  }, [s?.needsWelcome, pathname, nav]);
  useEffect(() => {
    if (!splash) return;
    const t = setTimeout(() => { setSplash(false); try { sessionStorage.setItem("koineo-splash", "1"); } catch { /* ignore */ } }, 2700);
    return () => clearTimeout(t);
  }, [splash]);

  return (
    <>
      <Cursor />
      <Toaster />
      <AnimatePresence>{splash && <Splash key="splash" />}</AnimatePresence>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={s ? (examples ? <Home /> : <LaunchHome />) : <Landing />} />
          <Route path="decouvrir" element={<Landing />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="marketplace/exemple/:id" element={<ExampleOffer />} />
          <Route path="marketplace/vitrine/:id" element={<ExampleShop />} />
          <Route path="annonces" element={examples ? <Listings /> : <Navigate to="/marketplace" replace />} />
          <Route path="annonces/:id" element={examples ? <ListingDetail /> : <Navigate to="/marketplace" replace />} />
          <Route path="categories" element={examples ? <Categories /> : <Navigate to="/marketplace" replace />} />
          <Route path="boutiques" element={<Navigate to="/marketplace?tab=boutiques" replace />} />
          <Route path="boutiques/:slug" element={<ShopPage />} />
          <Route path="s/:slug" element={<ShopPage />} />
          <Route path="produits/:id" element={<ProductPage />} />
          <Route path="panier" element={<CartPage />} />
          <Route path="commande/:id" element={<Member><OrderPage /></Member>} />
          <Route path="ma-boutique" element={<Member><MyShop /></Member>} />
          <Route path="professionnels" element={<Ex pole="Annuaire des pros"><Pros /></Ex>} />
          <Route path="professionnels/:id" element={<Ex pole="Annuaire des pros"><ProProfile /></Ex>} />
          <Route path="business" element={<Ex pole="Business"><Business /></Ex>} />
          <Route path="tremplin" element={<Tremplin />} />
          <Route path="tremplin/:id" element={<ProjectPage />} />
          <Route path="associes/*" element={<Navigate to="/tremplin" replace />} />
          <Route path="emploi" element={<Ex pole="Emploi"><Jobs /></Ex>} />
          <Route path="solidarite" element={<Solidarite />} />
          <Route path="solidarite/exemple/:kind/:id" element={<SolidariteExample />} />
          <Route path="solidarite/:kind/:id" element={<SolidariteDetail />} />
          <Route path="echanges" element={<Member><Threads /></Member>} />
          <Route path="echanges/:id" element={<Member><ThreadPage /></Member>} />
          <Route path="eglises" element={<Ex pole="Églises"><Churches /></Ex>} />
          <Route path="eglises/:id" element={<Ex pole="Églises"><ChurchPage /></Ex>} />
          <Route path="evenements" element={<Ex pole="Événements"><Events /></Ex>} />
          <Route path="evenements/:id" element={<Ex pole="Événements"><EventPage /></Ex>} />
          <Route path="entreprises" element={<Ex pole="Entreprises"><Companies /></Ex>} />
          <Route path="entreprises/:id" element={<Ex pole="Entreprises"><CompanyPage /></Ex>} />
          <Route path="appels-offres/:id" element={<Ex pole="Business"><TenderPage /></Ex>} />
          <Route path="recherche" element={<Ex pole="Recherche"><SearchPage /></Ex>} />
          <Route path="a-propos" element={<About />} />
          <Route path="tarifs" element={<Navigate to="/" replace />} />
          <Route path="contact" element={<Contact />} />
          <Route path="aide" element={<Help />} />
          <Route path="legal" element={<Legal />} />
          <Route path="messages" element={<Member><Ex pole="Messagerie"><Messages /></Ex></Member>} />
          <Route path="favoris" element={<Member><Ex pole="Marketplace"><Favorites /></Ex></Member>} />
          <Route path="notifications" element={<Member><Ex pole="Messagerie"><Notifications /></Ex></Member>} />
          <Route path="mon-espace" element={<Member><MySpace /></Member>} />
          <Route path="espace-pro" element={<Member><Ex pole="Espace professionnel"><ProSpace /></Ex></Member>} />
          <Route path="proposer" element={<Member><Ex pole="Marketplace"><Publish /></Ex></Member>} />
        </Route>
        <Route element={<SiteLayout footer={false} />}><Route path="carte" element={<Ex pole="KOINÉO Map"><Suspense fallback={<div className="h-[calc(100dvh-120px)] bg-nuit-50" />}><MapPage /></Suspense></Ex>} /></Route>
        <Route path="bienvenue" element={<Member><Welcome /></Member>} />
        <Route path="connexion" element={<Login />} />
        <Route path="inscription" element={<Register />} />
        <Route path="mot-de-passe" element={<ForgotPassword />} />
        <Route path="nouveau-mot-de-passe" element={<NewPassword />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<R.RDashboard />} />
          <Route path="lancement" element={<LaunchAdmin />} />
          <Route path="statistiques" element={<R.RStatistics />} />
          <Route path="utilisateurs" element={<R.RUsers />} />
          <Route path="professionnels" element={<ShopsAdmin key="pro" initial="boutiques" />} />
          <Route path="verifications" element={<ShopsAdmin key="verifs" initial="verifs" />} />
          <Route path="entreprises" element={<R.Soon title="Entreprises" what="Les fiches entreprises vérifiées (SIRET, équipe, offres d'emploi et appels d'offres) se géreront ici." />} />
          <Route path="structures" element={<R.Soon title="Églises et associations" what="Les pages des églises et associations (vérification, responsables, événements) se géreront ici." />} />
          <Route path="annonces" element={<R.RListings />} />
          <Route path="publications" element={<R.Soon title="Publications" what="Le fil d'actualité des membres et sa modération arriveront ici." />} />
          <Route path="tremplin" element={<A.TremplinAdmin />} />
          <Route path="signalements" element={<ReportsAdmin />} />
          <Route path="editorial" element={<R.Soon title="Contenus éditoriaux" what="Articles, témoignages et pages de la vitrine se rédigeront ici. En attendant, utilisez les pop-ups pour vos annonces." />} />
          <Route path="popups" element={<PopupsAdmin />} />
          <Route path="boutiques" element={<ShopsAdmin key="pay" />} />
          <Route path="solidarite" element={<SolidariteAdmin />} />
          <Route path="categories" element={<R.RCategories />} />
          <Route path="zones" element={<R.RZones />} />
          <Route path="suspect" element={<R.RSuspicious />} />
          <Route path="roles" element={<R.RUsers key="roles" staffOnly />} />
          <Route path="journal" element={<R.RJournal />} />
          <Route path="parametres" element={<ShopsAdmin key="config" initial="config" />} />
        </Route>
        {/* Anciennes adresses */}
        <Route path="app/*" element={<Navigate to="/" replace />} />
        <Route path="membres" element={<Navigate to="/professionnels" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
