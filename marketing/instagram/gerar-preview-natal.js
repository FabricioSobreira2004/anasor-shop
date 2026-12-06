#!/usr/bin/env node
// ============================================================
// _preview-natal.png — folha de conferência do pacote "Natal feito à
// mão" pra o Fabrício olhar pelo celular (pedido 2026-12-06): os 30
// stories natalinos (6 sequências em linhas de 5), as capas dos 8 posts
// e as capas dos 2 Reels de Natal, com o número de cada arte.
//
//   cd marketing/instagram
//   node gerar-preview-natal.js
//
// Saída: E:\projetos\site-mae\INSTAGRAM\_preview-natal.png
// (lê direto das pastas fixas STORIES\/POSTS\/REELS\ — sempre mostra o
// que está de fato pronto pra postar).
// ============================================================
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const S = require('./gerar-stories-natal.js');
const PN = require('./gerar-posts-natal.js');

const RAIZ = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM');
const REELS_NATAL = ['007-natal-presentes-feitos-a-mao', '008-natal-anjos-de-luz'];

function cartao(arquivo, rotulo, largura, altura) {
  if (!fs.existsSync(arquivo)) return `<div class="c" style="width:${largura}px;"><div class="falta" style="height:${altura}px;">falta</div><p>${rotulo}</p></div>`;
  return `<div class="c" style="width:${largura}px;"><img src="${P.dataUri(arquivo)}" style="width:${largura}px;height:${altura}px;"><p>${rotulo}</p></div>`;
}

async function main() {
  const linhas = [];
  let n = S.PRIMEIRO_NUMERO;
  for (const [i, seq] of S.SEQUENCIAS.entries()) {
    const itens = seq.stories.map(() => {
      const nome = String(n++).padStart(3, '0');
      return cartao(path.join(RAIZ, 'STORIES', `${nome}.png`), nome, 200, 356);
    });
    linhas.push(`<h2>Stories · S${i + 1} — ${P.escaparHtml(seq.titulo)}</h2><div class="l">${itens.join('')}</div>`);
  }
  const capas = PN.POSTS.map((p) => cartao(path.join(RAIZ, 'POSTS', `${p.numero}-${p.slug}`, '1.png'), `POST ${p.numero}`, 240, 300));
  linhas.push(`<h2>Posts (capas) 011–018</h2><div class="l">${capas.slice(0, 4).join('')}</div><div class="l">${capas.slice(4).join('')}</div>`);
  const reels = REELS_NATAL.map((r) => cartao(path.join(RAIZ, 'REELS', r, 'capa.png'), `REEL ${r.slice(0, 3)}`, 200, 356));
  linhas.push(`<h2>Reels de Natal (capas)</h2><div class="l">${reels.join('')}</div>`);

  const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@1,600&family=Jost:wght@500;600&display=block" rel="stylesheet"><style>
    *{margin:0;box-sizing:border-box} body{width:1140px;background:#1A120C;padding:36px 40px 50px;font-family:Jost;color:#F6EBDD}
    h1{font-family:Fraunces;font-style:italic;font-size:54px;color:#E8C27A;margin-bottom:6px} .s{font-size:22px;color:#D9C08A;margin-bottom:24px}
    h2{font-size:24px;font-weight:600;letter-spacing:.04em;color:#E3A572;margin:22px 0 10px} .l{display:flex;gap:14px;margin-bottom:8px}
    .c img{display:block;border-radius:10px;object-fit:cover;box-shadow:0 6px 16px rgba(0,0,0,.5)} .c p{text-align:center;font-size:20px;font-weight:600;margin-top:6px}
    .falta{display:flex;align-items:center;justify-content:center;border:2px dashed #886;border-radius:10px;color:#998}
  </style></head><body><h1>Natal feito à mão — conferência</h1><p class="s">30 stories (036–065) · 8 posts (011–018) · 2 Reels (007–008) — sem preço; CTA "valores e compra no link da bio"</p>${linhas.join('')}</body></html>`;
  const nav = await chromium.launch();
  try {
    const pg = await nav.newPage();
    await pg.setViewportSize({ width: 1140, height: 800 });
    await pg.setContent(html, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(RAIZ, '_preview-natal.png'), fullPage: true });
    console.log(`✅ ${path.join(RAIZ, '_preview-natal.png')}`);
  } finally {
    await nav.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
