// Captures d'écran de l'app (utilisées dans le PDF et le PPTX).
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const base = process.argv[2] ?? "http://localhost:4173";
const out = process.argv[3] ?? "docs/screens";
const b = await chromium.launch();
const desk = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const mob = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
// Les tuiles CARTO sont bloquées dans l'environnement de build : on simule un fond de carte
// (rues/parcs/rivière déterministes) uniquement pour les captures. En production, vraies tuiles.
function h(a, b) { let x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
function tile(z, x, y) {
  const S = 256, ox = x * S, oy = y * S, step = 2 ** (z - 10) * 6; // densité des rues selon zoom
  const sp = Math.max(28, Math.min(120, 256 / step * 6));
  let r = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#EEF1F4"/>`;
  for (let gx = Math.floor(ox / sp) * sp; gx < ox + S + sp; gx += sp)
    for (let gy = Math.floor(oy / sp) * sp; gy < oy + S + sp; gy += sp) {
      const v = h(gx, gy);
      if (v < 0.08) r += `<rect x="${gx - ox + 4}" y="${gy - oy + 4}" width="${sp - 8}" height="${sp - 8}" rx="6" fill="#D5EBD7"/>`;
      else r += `<rect x="${gx - ox + 3}" y="${gy - oy + 3}" width="${sp - 6}" height="${sp - 6}" rx="3" fill="${v < 0.5 ? "#E6E9EE" : "#E9ECF0"}"/>`;
    }
  for (let gx = Math.floor(ox / sp) * sp; gx < ox + S + sp; gx += sp) { const w = Math.round(gx / sp) % 4 === 0 ? 7 : 4; r += `<rect x="${gx - ox - w / 2}" y="0" width="${w}" height="256" fill="${w > 5 ? "#FFF6E0" : "#FFFFFF"}"/>`; }
  for (let gy = Math.floor(oy / sp) * sp; gy < oy + S + sp; gy += sp) { const w = Math.round(gy / sp) % 4 === 0 ? 7 : 4; r += `<rect x="0" y="${gy - oy - w / 2}" width="256" height="${w}" fill="${w > 5 ? "#FFF6E0" : "#FFFFFF"}"/>`; }
  const scale = 2 ** (z - 13); let d = "";
  for (let px = -8; px <= 264; px += 8) { const gx = ox + px; const gy = (5786 * 256 * 2 ** (z - 14)) + 200 * scale + Math.sin(gx / (300 * scale)) * 80 * scale; d += `${px === -8 ? "M" : "L"}${px},${(gy - oy).toFixed(1)}`; }
  r += `<path d="${d}" stroke="#BFD9EE" stroke-width="${Math.max(6, 22 * scale)}" fill="none" stroke-linecap="round"/>`;
  return r + "</svg>";
}
// MapLibre décode les tuiles raster en PNG : on dessine directement le fond simulé en PNG (zlib).
import zlib from "node:zlib";
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function encode(px) { const raw = Buffer.alloc(256 * (256 * 3 + 1)); for (let y = 0; y < 256; y++) { raw[y * 769] = 0; px.copy(raw, y * 769 + 1, y * 768, y * 768 + 768); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(256, 0); ih.writeUInt32BE(256, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function tilePng(z, x, y) {
  const S = 256, ox = x * S, oy = y * S, step = 2 ** (z - 10) * 6, sp = Math.max(28, Math.min(120, 256 / step * 6));
  const px = Buffer.alloc(S * S * 3);
  const rect = (x0, y0, w, h, col) => { const c = hex(col); for (let yy = Math.max(0, Math.floor(y0)); yy < Math.min(S, y0 + h); yy++) for (let xx = Math.max(0, Math.floor(x0)); xx < Math.min(S, x0 + w); xx++) { const i = (yy * S + xx) * 3; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; } };
  rect(0, 0, S, S, "#EEF1F4");
  for (let gx = Math.floor(ox / sp) * sp; gx < ox + S + sp; gx += sp) for (let gy = Math.floor(oy / sp) * sp; gy < oy + S + sp; gy += sp) {
    const v = h(gx, gy); rect(gx - ox + 3, gy - oy + 3, sp - 6, sp - 6, v < 0.08 ? "#D5EBD7" : v < 0.5 ? "#E6E9EE" : "#E9ECF0"); }
  for (let gx = Math.floor(ox / sp) * sp; gx < ox + S + sp; gx += sp) { const w = Math.round(gx / sp) % 4 === 0 ? 7 : 4; rect(gx - ox - w / 2, 0, w, S, w > 5 ? "#FFF6E0" : "#FFFFFF"); }
  for (let gy = Math.floor(oy / sp) * sp; gy < oy + S + sp; gy += sp) { const w = Math.round(gy / sp) % 4 === 0 ? 7 : 4; rect(0, gy - oy - w / 2, S, w, w > 5 ? "#FFF6E0" : "#FFFFFF"); }
  const scale = 2 ** (z - 13), rw = Math.max(6, 22 * scale) / 2;
  for (let xx = 0; xx < S; xx++) { const gy = 5786 * 256 * 2 ** (z - 14) + 200 * scale + Math.sin((ox + xx) / (300 * scale)) * 80 * scale - oy; rect(xx, gy - rw, 1, rw * 2, "#BFD9EE"); }
  return encode(px);
}
async function mockTiles(c) {
  await c.route(/openfreemap\.org/, (route) => route.abort());
  await c.route(/arcgisonline\.com|openstreetmap\.org\//, async (route) => {
    const u = route.request().url();
    if (u.includes("Reference")) return route.fulfill({ status: 404 });
    const m = u.match(/\/(\d+)\/(\d+)\/(\d+)(\.png)?$/);
    const esri = u.includes("arcgis"); // Esri : z/y/x
    route.fulfill({ contentType: "image/png", body: tilePng(+m[1], esri ? +m[3] : +m[2], esri ? +m[2] : +m[3]) });
  });
}
for (const c of [desk, mob]) await mockTiles(c);
async function shot(ctx, path, file, opts = {}) {
  const p = await ctx.newPage();
  await p.goto(base + path + (path.includes("?") ? "&" : "?") + (opts.splash ? "" : "nosplash=1"));
  await p.waitForTimeout(opts.wait ?? 1800);
  if (opts.hover) { await p.hover(opts.hover); await p.waitForTimeout(700); }
  if (opts.full) {
    const h = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 500) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(120); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
  }
  if (opts.click) { await p.locator(opts.click).nth(opts.nth ?? 4).click({ force: true }); await p.waitForTimeout(opts.after ?? 900); }
  await p.screenshot({ path: `${out}/${file}.png`, fullPage: !!opts.full });
  await p.close();
}
const only = process.argv[4] ? new RegExp(process.argv[4]) : null;
const S = (ctx, path, file, opts) => (!only || only.test(file) ? shot(ctx, path, file, opts) : null);
const deskM = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const deskA = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const mobM = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
for (const c of [deskM, deskA, mobM]) await mockTiles(c);
// Visiteur
await S(desk, "/", "d-landing");
await S(desk, "/", "d-landing-full", { full: true, wait: 2500 });
await S(desk, "/", "d-mega", { hover: "header button:has-text('Audiovisuel')" });
await S(desk, "/annonces", "d-market");
await S(desk, "/annonces/l2", "d-listing");
await S(desk, "/professionnels", "d-directory");
await S(desk, "/a-propos", "d-about");
await S(desk, "/connexion", "d-login");
await S(desk, "/inscription", "d-auth");
await S(desk, "/categories", "d-categories");
await S(desk, "/professionnels/p1", "d-pro-profile");
await S(desk, "/eglises/c1", "d-church");
await S(desk, "/contact", "d-contact");
await S(desk, "/legal", "d-legal");
await S(desk, "/mot-de-passe", "d-password");
await S(desk, "/carte", "d-map-visitor", { wait: 6000 });
await S(mob, "/annonces/l2", "m-listing");
await S(desk, "/evenements", "d-events");
await S(desk, "/evenements/e1", "d-event");
await S(desk, "/entreprises", "d-companies");
await S(desk, "/entreprises/co1", "d-company");
await S(desk, "/appels-offres/t1", "d-tender");
await S(desk, "/recherche?q=dijon", "d-search");
await S(desk, "/associes", "d-associes");
await S(desk, "/associes", "d-associes-full", { full: true, wait: 2200 });
await S(mob, "/", "m-splash", { splash: true, wait: 2300 });
await S(mob, "/", "m-landing");
await S(mob, "/inscription", "m-auth");
// Membre connecté
await S(deskM, "/?as=membre", "d-home");
await S(deskM, "/carte", "d-map", { wait: 6000 });
await S(deskM, "/business", "d-business");
await S(deskM, "/emploi", "d-jobs");
await S(deskM, "/solidarite", "d-solidarity");
await S(deskM, "/eglises", "d-churches");
await S(deskM, "/messages", "d-messages");
await S(deskM, "/mon-espace?tab=confidentialite", "d-me");
await S(deskM, "/espace-pro", "d-pro");
await S(deskM, "/proposer", "d-publish");
await S(deskM, "/favoris", "d-favorites");
await S(deskM, "/notifications", "d-notifs");
await S(deskM, "/mon-espace", "d-me-profil");
await S(deskM, "/mon-espace?tab=annonces", "d-me-annonces");
await S(deskM, "/mon-espace?tab=commandes", "d-me-demandes");
await S(deskM, "/mon-espace?tab=candidatures", "d-me-candidatures");
await S(deskM, "/mon-espace?tab=geo", "d-me-geo");
await S(deskM, "/annonces/l2", "d-listing-member");
await S(deskM, "/associes/a2", "d-project", { wait: 2200 });
await S(deskM, "/associes/a5", "d-project-sent", { wait: 2200 });
await S(mobM, "/associes", "m-associes", { wait: 2200 });
await S(mobM, "/messages?as=membre", "m-messages");
await S(mobM, "/?as=membre", "m-home");
await S(mobM, "/carte", "m-map", { wait: 6000 });
await S(mobM, "/carte", "m-map-profile", { wait: 6000, click: ".k-pin" });
await S(mobM, "/annonces", "m-market");
await S(mobM, "/mon-espace", "m-me");
// Super administrateur
await S(deskA, "/admin?as=admin", "a-dashboard");
for (const [r, f] of [["statistiques", "a-stats"], ["utilisateurs", "a-users"], ["verifications", "a-verifs"], ["annonces", "a-listings"], ["signalements", "a-reports"], ["professionnels", "a-pros"], ["entreprises", "a-companies"], ["structures", "a-orgs"], ["publications", "a-posts"], ["associes", "a-associes"], ["editorial", "a-editorial"], ["categories", "a-categories"], ["zones", "a-zones"], ["roles", "a-roles"], ["suspect", "a-suspect"], ["parametres", "a-settings"], ["journal", "a-journal"]]) await S(deskA, "/admin/" + r, f);
await S(deskA, "/admin/utilisateurs", "a-user-drawer", { click: "tbody tr button[aria-label=Ouvrir]", nth: 1 });
await b.close();
console.log("shots ok");
