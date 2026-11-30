// Schematic: a coronal kidney (cortex, medullary pyramids, pelvis and ureter) that grows with total kidney
// volume and fades as GFR falls, with cysts placed where the entity puts them (collecting duct, cortico-
// medullary junction, distal tubule, beside a tumour, or diffuse in a shrunken end-stage kidney). Two zoom
// insets follow the same lesion: a tubular cell with its primary cilium and rising cAMP, and a tubule segment
// budding a cyst. A GFR gauge and TKV readout sit alongside. Positions are seeded so cysts grow in place.
// Built once per entity and language, then only updated, so every change is eased.
import { stage, set, txt, show, place, hot, clamp, esc, seeded, KIDNEY, PYRAMIDS, PELVIS } from './kit.js';

const N = 48;
const KX = 210, KY = 212;
// a point inside the kidney outline, in KIDNEY units (≈ x −40…56, y −76…76)
const inside = (i, a) => {
  const t = seeded(i, a) * Math.PI * 2, r = Math.sqrt(seeded(i, a + 1)) * 0.9;
  return [8 + 44 * r * Math.cos(t), 70 * r * Math.sin(t)];
};

function build(e, tr) {
  const L = (k) => esc(tr(`schem.${k}`));
  const cysts = Array.from({ length: N }, (_, i) => `<circle data-r="c${i}" cx="0" cy="0" r="0" fill="var(--cyst)" stroke="var(--s1)" stroke-width="1.2" vector-effect="non-scaling-stroke" opacity="0"/>`).join('');
  const stones = Array.from({ length: 9 }, (_, i) => `<circle data-r="s${i}" cx="0" cy="0" r="2.6" fill="var(--ink2)" opacity="0"/>`).join('');
  const camp = Array.from({ length: 10 }, (_, i) => `<circle data-r="m${i}" cx="${520 + seeded(i, 9) * 80}" cy="${104 + seeded(i, 10) * 44}" r="4" fill="var(--s1)" opacity="0"/>`).join('');
  return `<svg viewBox="0 0 720 420" role="img" aria-label="${L('aria')}">
  <g data-r="kid" style="transform: translate(${KX}px, ${KY}px) scale(1.5)">
    <path data-r="kOut" d="${KIDNEY}" fill="var(--tissue)" stroke="var(--tissue-line)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
    <path d="M10 -74 C 44 -74 54 -40 52 0 C 50 44 36 74 6 74" fill="none" stroke="var(--tissue-line)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" opacity=".7"/>
    <path data-r="pyr" d="${PYRAMIDS}" fill="var(--tissue2)" opacity=".9"/>
    <path d="${PELVIS}" fill="var(--urine)" stroke="var(--urine-line)" vector-effect="non-scaling-stroke"/>
    <path d="M-52 26 C -64 50 -66 80 -62 110" stroke="var(--tissue-line)" stroke-width="5" fill="none"/>
    ${cysts}${stones}
    <circle data-r="tumor" cx="26" cy="-34" r="0" fill="var(--hot)" opacity=".55" stroke="var(--hot)" stroke-width="2" vector-effect="non-scaling-stroke"/>
    <path data-r="fade" d="${KIDNEY}" fill="var(--page)" opacity="0"/>
  </g>
  <text data-r="kT" x="${KX}" y="410" text-anchor="middle" class="val"></text>
  <text data-r="locT" x="${KX}" y="24" text-anchor="middle" class="ttl is-hot"></text>
  <!-- inset 1: tubular cell, primary cilium, cAMP -->
  <rect x="458" y="40" width="190" height="130" rx="12" fill="var(--surface)" stroke="var(--ring)"/>
  <text x="468" y="58" class="small">${L('zoomCell')}</text>
  <rect x="478" y="96" width="150" height="62" rx="10" fill="var(--tissue)" stroke="var(--tissue-line)" stroke-width="1.5"/>
  <ellipse cx="530" cy="132" rx="16" ry="11" fill="var(--tissue2)"/>
  <path data-r="cil" d="M560 96 C 562 80 570 70 584 62" stroke="var(--tissue-line)" stroke-width="4" fill="none" stroke-linecap="round"/>
  <text x="590" y="72" class="small">${L('cilio')}</text>
  ${camp}
  <text data-r="campT" x="590" y="152" class="small" style="font-weight:700"></text>
  <!-- inset 2: tubule budding a cyst -->
  <rect x="458" y="182" width="190" height="130" rx="12" fill="var(--surface)" stroke="var(--ring)"/>
  <text x="468" y="200" class="small">${L('zoomTub')}</text>
  <path d="M470 228 H636 M470 252 H548 M588 252 H636" stroke="var(--tissue-line)" stroke-width="7" stroke-linecap="round"/>
  <ellipse data-r="pouch" cx="568" cy="262" rx="18" ry="8" fill="var(--cyst)" stroke="var(--tissue-line)" stroke-width="3"/>
  <!-- GFR gauge -->
  <text x="690" y="58" text-anchor="middle" class="small">${L('fg')}</text>
  <text data-r="fgV" x="690" y="80" text-anchor="middle" class="big"></text>
  <rect x="678" y="92" width="24" height="200" rx="7" fill="none" stroke="var(--axis)"/>
  <rect data-r="fgBar" x="678" y="292" width="24" height="0" rx="7" fill="var(--s1)" opacity=".75"/>
  <text data-r="liver" x="458" y="340" class="small"></text>
  <g data-r="legend">
    <circle cx="464" cy="364" r="6" fill="var(--cyst)" stroke="var(--s1)"/><text x="476" y="368" class="small">${L('cyst')}</text>
    <circle data-r="lgTum" cx="534" cy="364" r="6" fill="var(--hot)" opacity="0"/><text data-r="lgTumT" x="546" y="368" class="small"></text>
    <circle data-r="lgSt" cx="464" cy="386" r="4" fill="var(--ink2)" opacity="0"/><text data-r="lgStT" x="476" y="390" class="small"></text>
  </g>
</svg>`;
}

export function drawSchematic(box, e, pt, tr) {
  const R = stage(box, `${e.key}|${tr('schem.aria')}`, () => build(e, tr));
  const Ls = clamp(pt.lesion || 0, 0, 1);
  const fg = pt.g.fg ?? 100;
  const health = clamp(fg / 100, 0, 1);
  const tkv = pt.g.tkv;
  const s = tkv ? clamp(1.15 + 0.32 * Math.log2(tkv / 280 + 1), 1.15, 1.9) : e.loc === 'difuso' ? 1.05 : 1.45;
  place(R.kid, KX, KY, s);
  set(R.kOut, { style: { filter: `saturate(${(0.35 + 0.65 * health).toFixed(2)})` } });
  set(R.fade, { opacity: 0.45 * (1 - health) });
  txt(R.kT, `${tr('schem.rinon')}${tkv ? ` · TKV ${Math.round(tkv)} mL` : ''}`);
  txt(R.locT, tr(`schem.loc.${e.loc}`));
  // cysts by location
  const pos = []; // [x, y, r]
  if (e.loc === 'colector' && e.key !== 'esponja') {
    const n = Math.round(4 + 44 * Ls);
    for (let i = 0; i < n; i++) { const [x, y] = inside(i, 1); pos.push([x, y, 3 + 11 * Ls * seeded(i, 3)]); }
  } else if (e.key === 'esponja') {
    // dilated medullary collecting ducts at the papillae
    const tips = [[-8, -20], [-6, 4], [-8, 22]];
    for (let i = 0; i < 12; i++) { const [tx, ty] = tips[i % 3]; pos.push([tx + 10 + (i % 4) * 8, ty + (seeded(i, 4) - 0.5) * 14, 2.5 + 2.5 * Ls]); }
  } else if (e.loc === 'corticomedular') {
    const n = Math.round(3 + 16 * Ls);
    for (let i = 0; i < n; i++) { const a = -1.35 + (2.7 * i) / Math.max(1, n - 1); pos.push([12 + 34 * Math.cos(a), 56 * Math.sin(a), 3 + 2.5 * seeded(i, 5)]); }
  } else if (e.loc === 'distal') {
    const n = Math.min(10, Math.round(pt.g.quistes || 0));
    for (let i = 0; i < n; i++) { const [x, y] = inside(i + 3, 2); pos.push([x, y, 8 + 4 * seeded(i, 6)]); }
  } else if (e.loc === 'tumor') {
    for (let i = 0; i < 7; i++) { const [x, y] = inside(i + 7, 3); pos.push([x, y, 4 + 4 * seeded(i, 7)]); }
  } else if (e.loc === 'difuso') {
    const n = Math.min(N, Math.round(pt.g.quistes || 0));
    for (let i = 0; i < n; i++) { const [x, y] = inside(i + 11, 4); pos.push([x, y, 2 + 3 * seeded(i, 8)]); }
  }
  for (let i = 0; i < N; i++) {
    const p = pos[i];
    if (p) set(R[`c${i}`], { cx: p[0], cy: p[1], r: p[2], opacity: 1 }); else set(R[`c${i}`], { r: 0, opacity: 0 });
  }
  // stones (medullary sponge kidney)
  const nst = e.key === 'esponja' ? Math.min(9, Math.round(pt.g.litiasis || 0)) : 0;
  for (let i = 0; i < 9; i++) { const p = pos[i]; if (i < nst && p) set(R[`s${i}`], { cx: p[0] + 1, cy: p[1] + 1, opacity: 1 }); else show(R[`s${i}`], false); }
  // tumour (VHL clear-cell carcinoma, TSC angiomyolipoma)
  const size = pt.g.tumor ?? pt.g.aml ?? 0;
  set(R.tumor, { r: e.loc === 'tumor' && size > 0.2 ? 4 + size * 1.6 : 0 });
  const tumourName = e.loc === 'tumor' ? tr(e.key === 'et' ? 'schem.aml' : 'schem.ccr') : '';
  show(R.lgTum, !!tumourName, 0.6); txt(R.lgTumT, tumourName);
  show(R.lgSt, e.key === 'esponja'); txt(R.lgStT, e.key === 'esponja' ? tr('schem.stone') : '');
  // insets follow the same lesion: cAMP rises in the cell, the tubule wall buds a cyst
  const nc = Math.round(10 * Ls);
  for (let i = 0; i < 10; i++) show(R[`m${i}`], i < nc, 0.85);
  txt(R.campT, `${tr('schem.ampc')}${Ls > 0.05 ? ' ↑' : ''}`);
  set(R.cil, { d: Ls > 0.5 ? 'M560 96 C 560 88 566 84 574 82' : 'M560 96 C 562 80 570 70 584 62' });
  set(R.pouch, { rx: 18 + 22 * Ls, ry: 8 + 26 * Ls, cy: 256 + 12 * Ls });
  // GFR gauge
  txt(R.fgV, Math.round(fg));
  const h = 200 * clamp(fg / 120, 0, 1);
  set(R.fgBar, { y: 292 - h, height: h });
  const liver = e.key === 'pqrar' || e.key === 'pqrad';
  txt(R.liver, liver ? tr(e.key === 'pqrar' ? 'schem.liverFib' : 'schem.liverCyst') : '');
}
