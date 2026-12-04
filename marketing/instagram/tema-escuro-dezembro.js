#!/usr/bin/env node
// ============================================================
// Tema visual ESCURO ("fumaça e cobre") compartilhado entre os
// geradores da rodada de dezembro/2026 (gerar-stories-dezembro.js e
// gerar-posts-dezembro.js) — pedido explícito do Fabrício: "escuro
// Raku (fumaça e cobre) é o meu favorito". MESMA receita de
// gerar-carrossel-raku.js (cores, monograma, grão, bokeh, gummy),
// extraída pra módulo porque esta rodada tem 2 scripts novos usando o
// tema escuro em conteúdos diferentes — evita duplicar o bloco de CSS.
// ============================================================

const CREME = '#F3ECE3';
const COBRE = '#C97A4A';
const COBRE_CLARO = '#E3A572';
const BG_1 = '#17140F';
const BG_2 = '#332318';
const COBRE_FUNDO = '#5C331A';

const MONOGRAMA_ESCURO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='380'%3E%3Ctext x='190' y='245' text-anchor='middle' font-family='Fraunces, Georgia, serif' font-style='italic' font-size='170' fill='none' stroke='%23C97A4A' stroke-width='2' opacity='0.06'%3EAS%3C/text%3E%3C/svg%3E")`;
const GRAO_ESCURO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)' opacity='0.07'/%3E%3C/svg%3E")`;

function criarRng(semente) {
  let h = 1779033703 ^ semente.length;
  for (let i = 0; i < semente.length; i += 1) {
    h = Math.imul(h ^ semente.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function mulberry32() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function bokehHtml(largura, altura, semente) {
  const rng = criarRng(semente);
  const qtd = Math.round((largura / 1080) * 14);
  const pontos = Array.from({ length: qtd }, () => ({
    x: rng() * largura, y: rng() * altura, d: 50 + rng() * 200, op: 0.04 + rng() * 0.13,
  }));
  return `<div class="bokeh-camada">${pontos.map((p) => `<div class="bokeh" style="left:${p.x.toFixed(0)}px;top:${p.y.toFixed(0)}px;width:${p.d.toFixed(0)}px;height:${p.d.toFixed(0)}px;opacity:${p.op.toFixed(2)};"></div>`).join('')}</div>`;
}

const ICONES_ESCURO = {
  chama: '<path d="M12 23c4 0 7-3 7-7 0-3-2-5-3-8-1 2-2 3-2 5a3 3 0 0 1-6 0c0-3 2-5 2-8-3 2-5 6-5 11 0 4 3 7 7 7z"/>',
  fumaca: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 16h15a3 3 0 1 1-3 3"/><path d="M3 12h18"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  coracao: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  'help-circle': '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
}; // ícones próprios: chama/fumaça/sparkles não existem no kit Lucide já
   // usado em gerar-posts.js (P.svgIcone) — mesma lista de gerar-
   // carrossel-raku.js + coracao/help-circle/message-circle (enquete e
   // caixinha de perguntas dos stories de interação, pedido desta rodada).
function iconeEscuro(nome, tamanho, cor) {
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES_ESCURO[nome]}</svg>`;
}

function cssBaseEscuro(largura, altura) {
  return `
    * { box-sizing: border-box; margin: 0; }
    html, body { width: ${largura}px; height: ${altura}px; overflow: hidden; }
    body {
      position: relative; font-family: 'Jost', sans-serif; color: ${CREME};
      background-color: ${BG_1};
      background-image: linear-gradient(135deg, ${BG_1} 0%, ${BG_2} 55%, ${BG_1} 100%), ${MONOGRAMA_ESCURO}, ${GRAO_ESCURO};
      background-size: 100% 100%, 380px, 140px;
      background-repeat: no-repeat, repeat, repeat;
    }
    .bokeh-camada { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
    .bokeh { position: absolute; border-radius: 50%; background: radial-gradient(circle, ${COBRE} 0%, transparent 70%); filter: blur(4px); transform: translate(-50%, -50%); }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 26px; letter-spacing: 0.14em; text-transform: uppercase; color: ${COBRE_CLARO}; text-align: center; margin-bottom: 10px; }
    .titulo { font-family: 'Fraunces', serif; font-style: italic; font-weight: 600; color: ${CREME}; text-align: center; }
    .cartao-foto { position: absolute; border-radius: 26px; overflow: hidden; box-shadow: 0 0 0 2.5px rgba(201,122,74,0.85), 0 22px 44px rgba(10,6,3,0.55), 0 2px 0 rgba(255,255,255,0.06) inset; }
    .cartao-foto img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .medalhao-assinatura { border-radius: 50%; padding: 13%; background: radial-gradient(circle at 34% 28%, ${BG_2}, ${BG_1} 78%); box-shadow: inset 0 2px 5px rgba(255,255,255,0.08), inset 0 -4px 8px rgba(0,0,0,0.6), 0 0 0 4px ${COBRE}, 0 3px 0 ${COBRE_FUNDO}, 0 14px 30px rgba(0,0,0,0.55); }
    .medalhao-assinatura img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .botao-gummy { display: inline-flex; align-items: center; justify-content: center; padding: 24px 64px; border-radius: 999px; background-image: linear-gradient(135deg, ${COBRE_CLARO}, ${COBRE} 60%, #7A4322); box-shadow: inset 2px 2px 4px rgba(255,255,255,0.45), inset -3px -4px 7px rgba(30,16,6,0.4), 0 7px 0 ${COBRE_FUNDO}, 0 18px 32px rgba(10,6,3,0.5); }
    .botao-gummy span { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 32px; color: #1A0F08; letter-spacing: 0.01em; }
    .legenda-gummy { display: inline-block; max-width: 760px; text-align: center; background: ${COBRE}; color: #1A0F08; font-family: 'Fraunces', serif; font-style: italic; font-weight: 600; font-size: 32px; line-height: 1.25; padding: 18px 40px; border-radius: 999px; box-shadow: 0 6px 0 #7A4322, 0 16px 28px rgba(10,6,3,0.4), inset 0 2px 0 rgba(255,255,255,0.3); }
    .rosto-escuro { position: relative; border-radius: 50%; overflow: hidden; flex-shrink: 0; display: inline-block; box-shadow: 0 0 0 8px ${BG_1}, 0 0 0 14px ${COBRE}, 0 18px 38px rgba(0,0,0,0.5); }
    .rosto-escuro img { position: absolute; display: block; }
    .confianca-escura { display: flex; justify-content: center; gap: 40px; }
    .confianca-escura__item { display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 260px; text-align: center; }
    .confianca-escura__medalhao { width: 84px; height: 84px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background-image: linear-gradient(135deg, ${COBRE}, ${COBRE_CLARO}); box-shadow: inset 2px 2px 4px rgba(255,255,255,0.35), inset -3px -3px 6px rgba(30,16,6,0.4), 0 5px 0 #7A4322, 0 12px 22px rgba(0,0,0,0.4); }
    .confianca-escura__texto { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 26px; color: ${CREME}; line-height: 1.3; }
    .chip-logo-escuro { width: 116px; height: 116px; border-radius: 50%; background: rgba(23,20,15,0.85); display: flex; align-items: center; justify-content: center; padding: 15px; box-shadow: 0 0 0 2px ${COBRE}, 0 8px 20px rgba(0,0,0,0.5); }
    .chip-logo-escuro img { width: 100%; height: 100%; object-fit: contain; }
    .placeholder-sticker { border: 3px dashed ${COBRE_CLARO}; border-radius: 28px; background: rgba(201,122,74,0.08); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
    .placeholder-sticker .rotulo { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 24px; letter-spacing: 0.1em; text-transform: uppercase; color: ${COBRE_CLARO}; }
    .placeholder-sticker .pergunta { font-family: 'Fraunces', serif; font-style: italic; font-size: 30px; color: ${CREME}; text-align: center; padding: 0 28px; }
  `;
}

function baseEscuro(largura, altura, corpo, cssExtra = '') {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,400..700;9..144,1,400..700&family=Jost:wght@400;500;600&display=block" rel="stylesheet">
<style>${cssBaseEscuro(largura, altura)}${cssExtra}</style></head><body>${bokehHtml(largura, altura, `escuro-${altura}`)}${corpo}</body></html>`;
}

function medalhaoLogoEscuro(medalhaoUri, tamanho) {
  return `<div class="medalhao-assinatura" style="width:${tamanho}px;height:${tamanho}px;"><img src="${medalhaoUri}" alt="Assinatura Anasor Sobreira"></div>`;
}

module.exports = {
  CREME, COBRE, COBRE_CLARO, BG_1, BG_2, COBRE_FUNDO,
  MONOGRAMA_ESCURO, GRAO_ESCURO, criarRng, bokehHtml,
  ICONES_ESCURO, iconeEscuro, cssBaseEscuro, baseEscuro, medalhaoLogoEscuro,
};
