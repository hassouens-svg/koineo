import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import PublicLayout from "./components/PublicLayout";
import Splash from "./components/Splash";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import MapPage from "./pages/MapPage";
import Marketplace from "./pages/Marketplace";
import { Business, Churches, Jobs, Messages, Notifications, Solidarity } from "./pages/Sections";
import { Admin, Me } from "./pages/Account";
import { ForgotPassword, Login, Register } from "./pages/Auth";
import { About, Contact, Directory, PublicListings } from "./pages/PublicPages";

function shouldSplash() {
  try {
    if (new URLSearchParams(location.search).has("nosplash")) return false;
    return !sessionStorage.getItem("koineo-splash");
  } catch {
    return true;
  }
}

export default function App() {
  const [splash, setSplash] = useState(shouldSplash);
  useEffect(() => {
    if (!splash) return;
    const t = setTimeout(() => {
      setSplash(false);
      try { sessionStorage.setItem("koineo-splash", "1"); } catch { /* ignore */ }
    }, 2700);
    return () => clearTimeout(t);
  }, [splash]);

  return (
    <>
      <AnimatePresence>{splash && <Splash key="splash" />}</AnimatePresence>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Landing />} />
          <Route path="annonces" element={<PublicListings />} />
          <Route path="membres" element={<Directory />} />
          <Route path="a-propos" element={<About />} />
          <Route path="contact" element={<Contact />} />
        </Route>
        <Route path="connexion" element={<Login />} />
        <Route path="inscription" element={<Register />} />
        <Route path="mot-de-passe" element={<ForgotPassword />} />
        <Route path="bienvenue" element={<Navigate to="/inscription" replace />} />
        <Route path="app" element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="map" element={<MapPage />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="business" element={<Business />} />
          <Route path="emploi" element={<Jobs />} />
          <Route path="solidarite" element={<Solidarity />} />
          <Route path="eglises" element={<Churches />} />
          <Route path="messages" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="moi" element={<Me />} />
          <Route path="admin" element={<Admin />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
