// Génère public/logo.svg, favicon.svg et les icônes PNG (via Playwright).
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const NAVY = "#1F2A63", WINE = "#7A1F46";
const N = [[200,430,117,NAVY],[435,665,82,NAVY],[455,425,103,WINE],[663,218,73,WINE],[682,420,86,WINE],[855,595,61,WINE],[668,648,76,WINE],[530,800,68,WINE]];
const L = [[0,1],[2,3],[4,5],[6,7]];
const rgb = (h) => [1,3,5].map((i) => (parseInt(h.slice(i,i+2),16)/255).toFixed(4));
const filt = (id, h) => { const [r,g,b] = rgb(h); return `<filter id="${id}" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b"/><feColorMatrix in="b" mode="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 28 -12"/></filter>`; };
function svg(mono) {
  const g = [NAVY, WINE].map((col) => {
    const f = mono ?? col;
    const cs = N.filter((n) => n[3] === col).map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
    const ls = L.filter(([a]) => N[a][3] === col).map(([a,b]) => `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" stroke="${f}" stroke-width="44"/>`).join("");
    return `<g filter="url(#g${col.slice(1)})" fill="${f}">${cs}${ls}</g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 120 880 780"><defs>${filt("g"+NAVY.slice(1), mono ?? NAVY)}${filt("g"+WINE.slice(1), mono ?? WINE)}</defs>${g}</svg>`;
}
const out = process.argv[2] ?? "public";
writeFileSync(`${out}/logo.svg`, svg());
writeFileSync(`${out}/logo-white.svg`, svg("#FFFFFF"));
writeFileSync(`${out}/favicon.svg`, svg());
const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage();
const shot = async (html, file, w, h, transparent = true) => {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<html><body style="margin:0">${html}</body></html>`);
  await p.screenshot({ path: file, omitBackground: transparent });
};
const icon = (s) => `<div style="width:${s}px;height:${s}px;background:#F5F3EF;display:grid;place-items:center"><div style="width:${s*0.7}px">${svg()}</div></div>`;
await shot(icon(512), `${out}/icon-512.png`, 512, 512, false);
await shot(icon(192), `${out}/icon-192.png`, 192, 192, false);
await shot(`<div style="width:1200px">${svg()}</div>`, `${process.argv[3] ?? "docs"}/assets/logo.png`, 1200, 1064);
await shot(`<div style="width:1200px">${svg("#FFFFFF")}</div>`, `${process.argv[3] ?? "docs"}/assets/logo-white.png`, 1200, 1064);
await b.close();
console.log("logos ok");
