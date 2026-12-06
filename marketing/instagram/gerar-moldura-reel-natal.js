#!/usr/bin/env node
// ============================================================
// Moldura natalina dos REELS de Natal (pacote "Natal feito à mão",
// 2026-12-06) — o MESMO quadro dos stories/posts (natal-quadro.js),
// exportado como PNG TRANSPARENTE 1080x1920 + JSON com a posição de
// cada lâmpada do pisca-pisca. O motor de Reels (site-mae\Criativos\
// motor-reels) põe o PNG por cima das cenas e desenha, em cima de cada
// lâmpada, um halo que acende/apaga com o frame (luzinhas piscando).
//
// Por que PNG + JSON e não vídeo com transparência: nesta máquina WebM
// com alfa (VP8/VP9) sai sempre opaco (achado registrado na memória do
// projeto) — PNG com alfa dentro da composição Remotion funciona.
//
// Composição pensada pra zona segura de Reels/TikTok: a guirlanda fica
// no alto (y≈230, região que já é só decorativa — nunca texto), SEM
// laço central e com bolas só nas pontas (o título do gancho fica no
// meio, y≈443); laços nos 2 cantos de cima; filete dourado fino em volta
// da tela; ramo com pinhas só no canto de baixo à ESQUERDA (a lateral
// direita é onde o app desenha curtir/comentar).
//
//   cd marketing/instagram
//   node gerar-moldura-reel-natal.js
//
// Saída: ..\..\..\site-mae\Criativos\motor-reels\assets\natal\
//   moldura-<tema>.png + lampadas-<tema>.json  (tema: noite, oliva, creme)
// ============================================================
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const N = require('./natal-quadro.js');
const T = require('./tema-escuro-dezembro.js');

const W = 1080;
const H = 1920;
const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'Criativos', 'motor-reels', 'assets', 'natal');

function moldura(tema) {
  const rng = T.criarRng(`reel-natal-${tema}`);
  const guir = N.guirlandaTopo(-20, W + 20, 230, rng, tema, { escala: 1, semLaco: true, caimento: 300, posBolas: [0.05, 0.16, 0.84, 0.95] });
  const lacoE = N.lacoSvg(150, 236, 210, N.TEMAS[tema].laco);
  const lacoD = N.lacoSvg(W - 150, 236, 210, N.TEMAS[tema].laco);
  const canto = N.cantoBaixo(70, 1440, rng, true, 1.05);
  // filete dourado em volta da tela (moldura fina, com chanfro)
  const filete = `<rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="26" fill="none" stroke="url(#ouroFilete)" stroke-width="12"/>
    <rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="18" fill="none" stroke="rgba(255,240,200,0.55)" stroke-width="2"/>`;
  const defsOuro = `<defs><linearGradient id="ouroFilete" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7A5A2A"/><stop offset="25%" stop-color="#F4DDA6"/><stop offset="50%" stop-color="#B8873E"/><stop offset="75%" stop-color="#F0D08A"/><stop offset="100%" stop-color="#6E4E16"/></linearGradient></defs>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${N.defsGlobais()}${defsOuro}${filete}${guir.svg}${lacoE}${lacoD}${canto}</svg>`;
  return { svg, lampadas: guir.lampadas };
}

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });
  const nav = await chromium.launch();
  try {
    const pg = await nav.newPage();
    await pg.setViewportSize({ width: W, height: H });
    for (const tema of ['noite', 'oliva', 'creme']) {
      const m = moldura(tema);
      await pg.setContent(`<!doctype html><html><head><style>*{margin:0}html,body{background:transparent;width:${W}px;height:${H}px;overflow:hidden}</style></head><body>${m.svg}</body></html>`);
      await pg.screenshot({ path: path.join(SAIDA, `moldura-${tema}.png`), omitBackground: true });
      fs.writeFileSync(path.join(SAIDA, `lampadas-${tema}.json`), JSON.stringify(m.lampadas.map((l) => ({ x: Math.round(l.x), y: Math.round(l.y) }))), 'utf8');
      console.log(`✅ moldura-${tema}.png (${m.lampadas.length} lâmpadas)`);
    }
  } finally {
    await nav.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
