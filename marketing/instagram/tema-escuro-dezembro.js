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

// ============================================================
// Slides de POST (1080x1350, usados por gerar-posts-dezembro.js pros 3
// posts novos em tema escuro) — mesma receita visual dos stories acima,
// só com a geometria de carrossel de feed em vez de story. P.svgIcone
// (gerar-posts.js) é reaproveitado aqui pros ícones de "por que
// comprar" (truck/credit-card/package/gem): já existem lá, coloridos só
// na hora de chamar — não precisam de cópia em ICONES_ESCURO.
// ============================================================
const P = require('./gerar-posts.js');

function slideCapaEscura(largura, altura, fotoUri, posicao, eyebrow, titulo, sub, medalhaoUri) {
  return baseEscuro(largura, altura, `
    <div class="cartao-foto" style="left:0;top:0;width:${largura}px;height:${altura}px;border-radius:0;box-shadow:none;">
      <img src="${fotoUri}" alt="" style="object-position:${posicao};">
    </div>
    <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(12,8,5,0.93) 0%, rgba(12,8,5,0.55) 38%, rgba(12,8,5,0.05) 60%, transparent 74%);"></div>
    <div style="position:absolute; left:72px; right:72px; bottom:96px; text-align:center;">
      <p class="eyebrow">${P.escaparHtml(eyebrow)}</p>
      <h1 id="titulo" class="titulo" style="font-size:80px; line-height:1.06; text-shadow:0 0 30px rgba(201,122,74,0.4);">${titulo}</h1>
      <p style="margin-top:18px; font-size:30px; color:${COBRE_CLARO};">${P.escaparHtml(sub)}</p>
    </div>
    <div style="position:absolute; left:${largura - 72 - 108}px; top:72px; z-index:4;">${medalhaoLogoEscuro(medalhaoUri, 108)}</div>`, '');
  // Achado real (verificar-logo-texto.js, 2026-12-04): com o badge no
  // canto INFERIOR direito (bottom:72), ele caía em cima do título/sub
  // da faixa de texto — que ocupa a largura toda bem perto da base. Subiu
  // pro canto SUPERIOR direito (sobre a foto aberta, sem texto ali).
}

// ---- Capa escura PANORÂMICA (2026-12-06, post 007) ----
// A capa padrão usa a 1ª foto (vertical) — no Kit Casinhas ela é a
// versão "recortada pra 4:5" com padding cinza em cima, e o resultado
// foi a foto "quebrada": faixa cinza lisa + emenda visível no meio.
// Aqui a foto ORIGINAL horizontal (1600x900) sangra até as bordas,
// ampliada pelo enquadramento pedido (enq.escala/x/y, em px da tela) pra
// casinhas ficarem grandes; o topo (só parede) escurece num degradê
// quente — vira "anoitecer", casa com o título — e a base funde no fundo
// escuro com outro degradê longo, onde mora o texto. Sem emenda nenhuma:
// a foto é uma camada só, os degradês são sobrepostos. A própria foto
// também leva mask-image esfumando o terço de baixo: só o degradê por
// cima não bastou (1ª tentativa deixou uma linha reta onde a foto
// terminava). Sem id="titulo": o encolhe-título reduzia o título de 88px
// pra ~44px aqui (o bloco não tem altura fixa e ele lia como "estourou").
function slideCapaEscuraPanoramica(largura, altura, fotoUri, enq, eyebrow, titulo, sub, medalhaoUri) {
  return baseEscuro(largura, altura, `
    <img src="${fotoUri}" alt="" style="position:absolute; left:${enq.x}px; top:${enq.y}px; width:${enq.largura}px; height:auto; z-index:1;
      -webkit-mask-image:linear-gradient(to bottom, #000 0%, #000 62%, transparent 97%); mask-image:linear-gradient(to bottom, #000 0%, #000 62%, transparent 97%);">
    <div style="position:absolute; inset:0; z-index:2; background:
      linear-gradient(to bottom, rgba(18,12,7,0.86) 0%, rgba(18,12,7,0.45) 20%, rgba(18,12,7,0) 36%),
      linear-gradient(to top, ${BG_1} 0%, ${BG_1} 22%, rgba(23,20,15,0.85) 30%, rgba(23,20,15,0) 46%),
      radial-gradient(ellipse at 50% 55%, rgba(227,165,114,0.10) 0%, transparent 60%);"></div>
    <div style="position:absolute; inset:0; z-index:2; background:linear-gradient(90deg, rgba(18,12,7,0.35), transparent 14%, transparent 86%, rgba(18,12,7,0.35));"></div>
    <div style="position:absolute; left:72px; right:72px; bottom:84px; text-align:center; z-index:3;">
      <p class="eyebrow">${P.escaparHtml(eyebrow)}</p>
      <h1 class="titulo" style="font-size:88px; line-height:1.05; text-shadow:0 0 34px rgba(227,165,114,0.45);">${titulo}</h1>
      <p class="sub" style="margin-top:18px; font-size:30px; color:${COBRE_CLARO};">${P.escaparHtml(sub)}</p>
    </div>
    <div style="position:absolute; left:${largura - 72 - 116}px; top:72px; z-index:4;">${medalhaoLogoEscuro(medalhaoUri, 116)}</div>`, '');
}

// ---- Etiqueta de chamada 3D (2026-12-06, pedido do Fabrício) ----
// Substitui o texto SOLTO que ficava embaixo das fotos ("Orgânicas",
// "Outro ângulo", "Fantasia para"...): extrairDestaques() às vezes
// cortava a frase no meio, e mesmo quando acertava, uma linha itálica
// flutuando no escuro parecia sobra. Agora é um BLOCO: fundo marrom
// translúcido com relevo, fio dourado fino, sombra em camadas — nome da
// peça + frase curta de ação. Exportada pra reaproveitar no Raku e nos
// slides de Natal (mesmo componente, nunca cópia).
const DOURADO_FIO = '#D9B26F';
const ICONES_ETIQUETA = {
  'Peça única, feita à mão': '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  'Arraste para ver mais': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  'Garanta a sua · link na bio': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
};
function cssEtiquetaChamada() {
  return `
    .etiqueta-chamada { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: 10px;
      min-width: 560px; max-width: 880px; padding: 26px 56px 24px; border-radius: 34px; text-align: center;
      background: linear-gradient(180deg, rgba(64,40,24,0.97) 0%, rgba(34,22,14,0.98) 100%);
      border: 1.5px solid ${DOURADO_FIO};
      box-shadow: inset 0 1.5px 0 rgba(255,236,200,0.28), inset 0 -6px 12px rgba(0,0,0,0.35),
        0 0 0 5px rgba(23,20,15,0.55), 0 8px 0 #2A190E, 0 22px 40px rgba(0,0,0,0.55); }
    .etiqueta-chamada::before { content: ''; position: absolute; left: 50%; top: -8px; width: 90px; height: 14px; transform: translateX(-50%);
      border-radius: 999px; background: linear-gradient(90deg, #8A6A36, ${DOURADO_FIO}, #F4DDA6, ${DOURADO_FIO}, #8A6A36); box-shadow: 0 3px 6px rgba(0,0,0,0.45); }
    .etiqueta-chamada .titulo { font-size: 48px; line-height: 1.1; color: ${CREME}; }
    .etiqueta-chamada .sub { display: inline-flex; align-items: center; gap: 12px; font-family: 'Jost', sans-serif; font-weight: 600;
      font-size: 24px; letter-spacing: 0.12em; text-transform: uppercase; color: ${DOURADO_FIO}; }
  `;
}
function etiquetaChamadaHtml(nome, frase) {
  const icone = ICONES_ETIQUETA[frase];
  const svg = icone ? `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${DOURADO_FIO}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icone}</svg>` : '';
  return `<div class="etiqueta-chamada"><h2 class="titulo">${P.escaparHtml(nome)}</h2><p class="sub">${svg}<span>${P.escaparHtml(frase)}</span></p></div>`;
}
// Frase por posição: a última foto do carrossel empurra pra compra, as
// outras alternam "peça única" (valor) e "arraste" (navegação).
function fraseEtiqueta(indice, total) {
  if (indice === total - 1) return 'Garanta a sua · link na bio';
  return indice % 2 === 0 ? 'Peça única, feita à mão' : 'Arraste para ver mais';
}

function slideFotoEscura(largura, altura, fotoUri, posicao, nome, frase, medalhaoUri) {
  // Foto maior (top 72 → 1060) e a etiqueta "montada" sobre a borda de
  // baixo do cartão — o bloco encosta na foto em vez de boiar sozinho.
  // O medalhão da marca sobe pro canto de cima da foto: embaixo agora
  // mora a etiqueta (e o verificador logo×texto pega se encostar).
  return baseEscuro(largura, altura, `
    <div class="cartao-foto" style="left:72px; top:72px; width:${largura - 144}px; height:${altura - 72 - 210}px;">
      <img src="${fotoUri}" alt="" style="object-position:${posicao};">
    </div>
    <div style="position:absolute; left:0; right:0; top:${altura - 210 - 44}px; display:flex; justify-content:center; z-index:3;">${etiquetaChamadaHtml(nome, frase)}</div>
    <div style="position:absolute; left:${largura - 72 - 108 - 24}px; top:${72 + 24}px; z-index:4;">${medalhaoLogoEscuro(medalhaoUri, 108)}</div>`, cssEtiquetaChamada());
}

function slideConfiancaEscura(largura, altura, medalhaoUri, rostoUri) {
  const itens = [
    ['truck', 'Frete grátis para todo o Brasil'],
    ['credit-card', 'Pix, crédito ou débito — via Mercado Pago'],
    ['package', 'Envio em até 7 dias úteis'],
    ['gem', 'Peça única: ninguém vai ter uma igual'],
  ];
  return baseEscuro(largura, altura, `
    <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:0 72px; text-align:center;">
      <div class="rosto-escuro" style="width:132px;height:132px; margin-bottom:26px;"><img src="${rostoUri}" alt="Anasor Sobreira" style="width:${132 / 560 * 1195}px;height:${132 / 560 * 896}px;left:${-280 * (132 / 560)}px;top:${-290 * (132 / 560)}px;"></div>
      <p class="eyebrow" style="margin-bottom:0;">Por que comprar com a</p>
      <h1 class="titulo" style="font-size:60px; margin:8px 0 44px;">Anasor Sobreira</h1>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; width:100%; max-width:860px; margin-bottom:48px;">
        ${itens.map(([icone, texto]) => `<div style="display:flex; align-items:center; gap:18px; text-align:left; background:rgba(243,236,227,0.06); border:1px solid rgba(201,122,74,0.3); border-radius:24px; padding:20px 22px;">
          <span style="flex-shrink:0; width:60px; height:60px; border-radius:50%; display:flex; align-items:center; justify-content:center; background-image:linear-gradient(135deg, ${COBRE_CLARO}, ${COBRE});">${P.svgIcone(icone, 30, '#1A0F08')}</span>
          <span style="font-family:'Jost', sans-serif; font-size:23px; line-height:1.3; color:${CREME};">${P.escaparHtml(texto)}</span>
        </div>`).join('')}
      </div>
      <div class="botao-gummy"><span>Garanta a sua · Link na bio</span></div>
    </div>`, '');
}

function slideChamadaEscura(largura, altura, rostoUri, titulo, sub, medalhaoUri) {
  return baseEscuro(largura, altura, `
    <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:36px; padding:0 72px; text-align:center;">
      <div class="rosto-escuro" style="width:150px;height:150px;"><img src="${rostoUri}" alt="Anasor Sobreira" style="width:${150 / 560 * 1195}px;height:${150 / 560 * 896}px;left:${-280 * (150 / 560)}px;top:${-290 * (150 / 560)}px;"></div>
      <div>
        <h1 id="titulo" class="titulo" style="font-size:68px; line-height:1.12; text-shadow:0 0 30px rgba(201,122,74,0.4);">${titulo}</h1>
        <p style="margin-top:16px; font-size:30px; color:${COBRE_CLARO};">${P.escaparHtml(sub)}</p>
      </div>
      <div class="botao-gummy"><span>Link na bio</span></div>
      <p style="font-family:'Jost', sans-serif; font-weight:500; font-size:28px; color:${COBRE_CLARO}; display:flex; align-items:center; gap:10px;">${P.svgCoracao(22, COBRE_CLARO)} @anasor.ceramica</p>
    </div>`, '');
}

module.exports = {
  CREME, COBRE, COBRE_CLARO, BG_1, BG_2, COBRE_FUNDO,
  MONOGRAMA_ESCURO, GRAO_ESCURO, criarRng, bokehHtml,
  ICONES_ESCURO, iconeEscuro, cssBaseEscuro, baseEscuro, medalhaoLogoEscuro,
  slideCapaEscura, slideFotoEscura, slideConfiancaEscura, slideChamadaEscura,
  slideCapaEscuraPanoramica, DOURADO_FIO, cssEtiquetaChamada, etiquetaChamadaHtml, fraseEtiqueta,
};
