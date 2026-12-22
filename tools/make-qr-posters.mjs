// Makes the gym's QR posters: print/qr.svg, print/qr.png and print/poster-*.html, which
// tools/make-qr-posters.sh turns into print/poster-a4-dark.pdf, print/poster-a4-light.pdf and PNGs.
// Run from the repo root:  node tools/make-qr-posters.mjs   (needs: npm i qrcode @fontsource/alfa-slab-one
// @fontsource/barlow @fontsource/barlow-condensed in the folder given as FONTS_DIR, default ../poster)
// The QR goes to the members page with ?qr, which shows the "Get TRI FIT on your phone" steps first.
// If the site moves to its own domain, GitHub forwards this address there, so printed posters keep working.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const FONTS_DIR = process.env.FONTS_DIR || path.resolve('../poster');
const require = createRequire(path.join(FONTS_DIR, 'package.json'));
const QR = require('qrcode');
export const URL = process.env.QR_URL || 'https://gerardqueen.github.io/trifit_kinross-shire/app.html?qr';

const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (pkg, file) => b64(path.join(FONTS_DIR, 'node_modules/@fontsource', pkg, 'files', file));
const icon = b64('img/icon-512.png'), logo = b64('img/logo.png');

// QR as one SVG path, error correction H so the icon in the middle doesn't stop it scanning.
const q = QR.create(URL, { errorCorrectionLevel: 'H' }), n = q.modules.size, quiet = 4, N = n + quiet * 2;
const hole = Math.ceil(n * 0.24) | 1, h0 = Math.floor((n - hole) / 2), h1 = h0 + hole; // clear centre for the icon
let d = '';
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++)
  if (q.modules.get(x, y) && !(x >= h0 && x < h1 && y >= h0 && y < h1)) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
const pad = 0.35, iconSize = hole - pad * 2;
const qrSvg = (bg = '#fff', fg = '#000') => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">
<rect width="${N}" height="${N}" fill="${bg}"/><path d="${d}" fill="${fg}"/>
<image x="${h0 + quiet + pad}" y="${h0 + quiet + pad}" width="${iconSize}" height="${iconSize}" xlink:href="data:image/png;base64,${icon}" preserveAspectRatio="xMidYMid meet"/></svg>`;
fs.mkdirSync('print', { recursive: true });
fs.writeFileSync('print/qr.svg', qrSvg());

const css = (dark) => `
@font-face{font-family:Alfa;src:url(data:font/woff2;base64,${font('alfa-slab-one', 'alfa-slab-one-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:400;src:url(data:font/woff2;base64,${font('barlow', 'barlow-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:600;src:url(data:font/woff2;base64,${font('barlow', 'barlow-latin-600-normal.woff2')})}
@font-face{font-family:Cond;font-weight:600;src:url(data:font/woff2;base64,${font('barlow-condensed', 'barlow-condensed-latin-600-normal.woff2')})}
@font-face{font-family:Cond;font-weight:700;src:url(data:font/woff2;base64,${font('barlow-condensed', 'barlow-condensed-latin-700-normal.woff2')})}
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0}
body{width:210mm;height:297mm;background:${dark ? '#0c0c0d' : '#fff'};color:${dark ? '#f3f2ee' : '#0c0c0d'};font-family:Barlow,sans-serif;
  display:flex;flex-direction:column;align-items:center;padding:14mm 16mm 11mm;text-align:center;overflow:hidden;position:relative}
${dark ? 'body::before{content:"";position:absolute;inset:0;background:radial-gradient(130mm 110mm at 82% 12%,#26262a 0,transparent 70%);z-index:0}' : ''}
body>*{position:relative;z-index:1}
.brand{display:flex;align-items:center;gap:5mm}
.brand img{width:${dark ? '21mm' : '19mm'};height:auto;${dark ? '' : 'border-radius:5mm'}}
.brand b{font:400 11mm/1 Alfa,serif;letter-spacing:.6mm;text-align:left}
.brand small{display:block;font:600 4.4mm/1 Cond,sans-serif;letter-spacing:1.3mm;text-transform:uppercase;color:${dark ? '#a5a4a0' : '#55555a'};margin-top:2mm}
h1{font:400 15.5mm/1 Alfa,serif;margin:10mm 0 0;letter-spacing:.2mm;white-space:nowrap}
.lead{font:600 5.2mm/1.3 Cond,sans-serif;letter-spacing:.6mm;text-transform:uppercase;color:${dark ? '#a5a4a0' : '#55555a'};margin:5mm 0 0}
.qr{margin-top:9mm;width:108mm;height:108mm;background:#fff;border-radius:7mm;padding:${dark ? '3mm' : '5mm'};${dark ? '' : 'border:.4mm solid #c9c8c4;'}}
.qr svg{width:100%;height:100%;display:block}
.scan{font:700 6.2mm/1 Cond,sans-serif;letter-spacing:1.1mm;text-transform:uppercase;margin:5mm 0 0}
.scan span{color:${dark ? '#f0c02c' : '#0c0c0d'}}
ol{list-style:none;padding:0;margin:10mm 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;width:100%;text-align:left}
li{border:.35mm solid ${dark ? '#3a3a3f' : '#c9c8c4'};border-radius:4mm;padding:4.5mm 4.5mm;font:400 4mm/1.35 Barlow,sans-serif;color:${dark ? '#d8d7d3' : '#2a2a2e'}}
li b{display:block;font:700 5.2mm/1.05 Cond,sans-serif;letter-spacing:.4mm;text-transform:uppercase;color:${dark ? '#fff' : '#0c0c0d'};margin:3mm 0 2mm}
li i{font-style:normal;display:grid;place-items:center;width:9mm;height:9mm;border-radius:50%;background:${dark ? '#fff' : '#0c0c0d'};color:${dark ? '#000' : '#fff'};font:700 5.4mm/1 Cond,sans-serif}
.foot{margin-top:auto;padding-top:6mm;font:600 4.3mm/1.4 Cond,sans-serif;letter-spacing:.6mm;text-transform:uppercase;color:${dark ? '#a5a4a0' : '#55555a'}}
`;
const page = (dark) => `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>TRI FIT app poster</title><style>${css(dark)}</style></head><body>
<div class="brand"><img src="data:image/png;base64,${dark ? logo : icon}" alt=""><b>TRI FIT<small>Kinross-shire</small></b></div>
<h1>Get the TRI FIT app</h1>
<p class="lead">Book classes &middot; today's training &middot; scores &amp; PBs</p>
<div class="qr">${qrSvg()}</div>
<p class="scan">Scan with your <span>phone camera</span></p>
<ol>
  <li><i>1</i><b>Scan the code</b>It opens the TRI FIT members page.</li>
  <li><i>2</i><b>Add to Home Screen</b>iPhone: Share, then Add to Home Screen. Android: &#8942; menu, then Install app.</li>
  <li><i>3</i><b>Open it &amp; sign up</b>Use the same email as your TeamUp account.</li>
</ol>
<p class="foot">Free for members &middot; no app store needed</p>
</body></html>`;
fs.writeFileSync('print/poster-a4-dark.html', page(true));
fs.writeFileSync('print/poster-a4-light.html', page(false));
console.log('QR', n + 'x' + n, 'modules for', URL);
