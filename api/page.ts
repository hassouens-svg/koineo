import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SITE } from "./_lib.js";

/**
 * Aperçu des liens partagés (WhatsApp, Facebook, SMS…) : on renvoie la page de l'application
 * avec le titre, la description et la photo de la boutique ou de l'offre.
 */
const SB = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const KEY = process.env.VITE_SUPABASE_ANON_KEY || "";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const eur = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

let shell: { html: string; at: number } | null = null;
async function base(host: string) {
  if (shell && Date.now() - shell.at < 300000) return shell.html;
  for (const h of [host, "www.koineo-connect.com", "koineo.vercel.app"]) {
    try {
      const r = await fetch(`https://${h}/index.html`, { signal: AbortSignal.timeout(4000) });
      const t = await r.text();
      if (r.ok && t.includes('id="root"')) { shell = { html: t, at: Date.now() }; return t; }
    } catch { /* hôte suivant */ }
  }
  if (shell) return shell.html;
  throw new Error("index indisponible");
}

async function rest(path: string) {
  if (!SB || !KEY) return null;
  const r = await fetch(`${SB}/rest/v1/${path}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(3000) });
  if (!r.ok) return null;
  const rows = (await r.json()) as Record<string, unknown>[];
  return rows[0] ?? null;
}

export default async function page(req: VercelRequest, res: VercelResponse) {
  const kind = String(req.query.k || "");
  const id = String(req.query.id || "").slice(0, 120);
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || new URL(SITE).host);
  let html: string;
  try { html = await base(host); } catch {
    // Secours : on laisse l'application ouvrir la bonne page elle-même.
    res.status(302).setHeader("Location", `/?aller=${encodeURIComponent(kind === "p" ? `/produits/${id}` : `/s/${id}`)}`).end(); return;
  }

  let title = "KOINÉO";
  let desc = "L'écosystème qui nous connecte : marketplace, prestations, solidarité.";
  let image = `${SITE}/icon-512.png`;
  try {
    if (kind === "s" && /^[a-z0-9-]+$/i.test(id)) {
      const s = await rest(`shops?slug=eq.${encodeURIComponent(id)}&select=*`);
      if (s) {
        const site = (s.site ?? {}) as { hero?: { title?: string; subtitle?: string; image?: string } };
        title = `${s.name}${s.city ? ` · ${s.city}` : ""}`;
        desc = String(site.hero?.subtitle || s.tagline || s.description || "Découvrez cette boutique sur KOINÉO. Paiement protégé.");
        image = String(site.hero?.image || s.cover_url || s.logo_url || image);
      }
    } else if (kind === "p" && /^[0-9a-f-]{36}$/i.test(id)) {
      const p = await rest(`products?id=eq.${id}&select=title,description,price_cents,photos,shops(name,city)`);
      if (p) {
        const shop = (p.shops ?? {}) as { name?: string; city?: string };
        title = `${p.title} · ${eur(Number(p.price_cents))}`;
        desc = `${shop.name ? `${shop.name}${shop.city ? `, ${shop.city}` : ""} · ` : ""}${String(p.description || "Paiement protégé sur KOINÉO.")}`;
        const photos = (p.photos ?? []) as string[];
        if (photos[0]) image = photos[0];
      }
    }
  } catch { /* aperçu par défaut */ }

  const url = `${SITE}${req.url?.startsWith("/api/") ? (kind === "s" ? `/s/${id}` : `/produits/${id}`) : req.url ?? ""}`;
  const meta = [
    `<title>${esc(cut(title, 70))} | KOINÉO</title>`,
    `<meta name="description" content="${esc(cut(desc, 200))}" />`,
    `<meta property="og:type" content="website" />`, `<meta property="og:site_name" content="KOINÉO" />`,
    `<meta property="og:title" content="${esc(cut(title, 90))}" />`, `<meta property="og:description" content="${esc(cut(desc, 200))}" />`,
    `<meta property="og:image" content="${esc(image)}" />`, `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
  html = html.replace(/<title>[^<]*<\/title>/, "").replace(/\s*<meta (name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/g, "").replace("</head>", `    ${meta}\n  </head>`);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
  res.status(200).send(html);
}
