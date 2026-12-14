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
import { Business, ChurchPage, Churches, Favorites, Jobs, Messages, Notifications, Solidarity } from "./pages/Sections";
import { MySpace, ProSpace, Publish } from "./pages/Account";
import { ForgotPassword, Login, Register } from "./pages/Auth";
import { About, Contact, Legal } from "./pages/PublicPages";
import AdminLayout from "./pages/admin/AdminLayout";
import * as A from "./pages/admin/Admin";
import PopupsAdmin from "./pages/admin/Popups";
import ShopsAdmin from "./pages/admin/ShopsAdmin";
import { CartPage, MyShop, OrderPage, ProductPage, ShopPage, Shops } from "./pages/Shop";
import { useSession } from "./lib/session";
import { Toaster } from "./lib/demo";
import { Companies, CompanyPage, EventPage, Events, SearchPage, TenderPage } from "./pages/More";

function shouldSplash() {
  try {
    if (new URLSearchParams(location.search).has("nosplash")) return false;
    return !sessionStorage.getItem("koineo-splash");
  } catch { return true; }
}

/** Pages réservées aux membres connectés */
function Member({ children }: { children: JSX.Element }) {
  return useSession() ? children : <Navigate to="/connexion" replace />;
}

export default function App() {
  const [splash, setSplash] = useState(shouldSplash);
  const s = useSession();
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
          <Route index element={s ? <Home /> : <Landing />} />
          <Route path="decouvrir" element={<Landing />} />
          <Route path="annonces" element={<Listings />} />
          <Route path="annonces/:id" element={<ListingDetail />} />
          <Route path="categories" element={<Categories />} />
          <Route path="boutiques" element={<Shops />} />
          <Route path="boutiques/:slug" element={<ShopPage />} />
          <Route path="produits/:id" element={<ProductPage />} />
          <Route path="panier" element={<CartPage />} />
          <Route path="commande/:id" element={<Member><OrderPage /></Member>} />
          <Route path="ma-boutique" element={<Member><MyShop /></Member>} />
          <Route path="professionnels" element={<Pros />} />
          <Route path="professionnels/:id" element={<ProProfile />} />
          <Route path="business" element={<Business />} />
          <Route path="tremplin" element={<Tremplin />} />
          <Route path="tremplin/:id" element={<ProjectPage />} />
          <Route path="associes/*" element={<Navigate to="/tremplin" replace />} />
          <Route path="emploi" element={<Jobs />} />
          <Route path="solidarite" element={<Solidarity />} />
          <Route path="eglises" element={<Churches />} />
          <Route path="eglises/:id" element={<ChurchPage />} />
          <Route path="evenements" element={<Events />} />
          <Route path="evenements/:id" element={<EventPage />} />
          <Route path="entreprises" element={<Companies />} />
          <Route path="entreprises/:id" element={<CompanyPage />} />
          <Route path="appels-offres/:id" element={<TenderPage />} />
          <Route path="recherche" element={<SearchPage />} />
          <Route path="a-propos" element={<About />} />
          <Route path="tarifs" element={<Navigate to="/" replace />} />
          <Route path="contact" element={<Contact />} />
          <Route path="legal" element={<Legal />} />
          <Route path="messages" element={<Member><Messages /></Member>} />
          <Route path="favoris" element={<Member><Favorites /></Member>} />
          <Route path="notifications" element={<Member><Notifications /></Member>} />
          <Route path="mon-espace" element={<Member><MySpace /></Member>} />
          <Route path="espace-pro" element={<Member><ProSpace /></Member>} />
          <Route path="proposer" element={<Member><Publish /></Member>} />
        </Route>
        <Route element={<SiteLayout footer={false} />}><Route path="carte" element={<Suspense fallback={<div className="h-[calc(100dvh-120px)] bg-nuit-50" />}><MapPage /></Suspense>} /></Route>
        <Route path="connexion" element={<Login />} />
        <Route path="inscription" element={<Register />} />
        <Route path="mot-de-passe" element={<ForgotPassword />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<A.Dashboard />} />
          <Route path="statistiques" element={<A.Statistics />} />
          <Route path="utilisateurs" element={<A.UsersPage />} />
          <Route path="professionnels" element={<A.ProsPage />} />
          <Route path="verifications" element={<A.Verifications />} />
          <Route path="entreprises" element={<A.Companies />} />
          <Route path="structures" element={<A.Orgs />} />
          <Route path="annonces" element={<A.ListingsPage />} />
          <Route path="publications" element={<A.PostsPage />} />
          <Route path="tremplin" element={<A.TremplinAdmin />} />
          <Route path="signalements" element={<A.ReportsPage />} />
          <Route path="editorial" element={<A.Editorial />} />
          <Route path="popups" element={<PopupsAdmin />} />
          <Route path="boutiques" element={<ShopsAdmin />} />
          <Route path="categories" element={<A.CategoriesAdmin />} />
          <Route path="zones" element={<A.Zones />} />
          <Route path="suspect" element={<A.Suspicious />} />
          <Route path="roles" element={<A.Roles />} />
          <Route path="journal" element={<A.AuditLog />} />
          <Route path="parametres" element={<A.Settings />} />
        </Route>
        {/* Anciennes adresses */}
        <Route path="app/*" element={<Navigate to="/" replace />} />
        <Route path="membres" element={<Navigate to="/professionnels" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
