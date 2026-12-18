#!/usr/bin/env node
// ============================================================
// "QUADRO DE ANO NOVO" — irmão do natal-quadro.js para a virada do ano
// (leva de posts 18/12/2026 a 01/01/2027, pedido do Fabrício).
//
// Por que um módulo novo (e não um tema a mais no natal-quadro.js): o
// pedido diz "depois do Natal, trocar pra dourado/champanhe e creme" —
// guirlanda de pinheiro, bola e laço deixam de fazer sentido. O que
// carrega a festa aqui é outro vocabulário: moldura de metal champanhe
// com cantos art déco, confete, serpentina e fogos de artifício finos.
// Tudo desenhado em SVG/CSS próprio, pelo mesmo motivo do natal-quadro
// (sem licença de banco de imagem pra conferir, paleta exata da marca).
//
// 2 temas:
//  - 'raku'      ESCURO — carvão, fumaça e cobre (o mesmo clima dos
//                posts 003/005 de Raku), acento champanhe;
//  - 'champanhe' CLARO  — papel creme, ouro velho e terracota (o clima
//                claro "pizza" dos posts 001/002).
// Tudo determinístico (semente por slide): re-render dá a mesma arte.
// ============================================================

const T = require('./tema-escuro-dezembro.js');

const TEMAS_AN = {
  raku: {
    nome: 'Raku — fumaça e cobre',
    texto: '#F3ECE3', acento: '#E7CD98', sub: '#DDA47C', ouro: '#E7CD98',
    claro: false,
  },
  champanhe: {
    nome: 'Champanhe e creme',
    texto: '#3B2A1E', acento: '#9A3C24', sub: '#85603F', ouro: '#B08A45',
    claro: true,
  },
};

// Paleta do confete: champanhe, ouro, creme e um toque de terracota
// (a cor da marca) — nada de arco-íris de festa infantil.
const CORES_CONFETE = ['#F3DDA8', '#E2BD72', '#C9A35A', '#FFF6E2', '#B8573A', '#E8C9A0'];

let contador = 0;
const novoId = (p) => { contador += 1; return `${p}${contador}`; };

// ---------------------------------------------------------------
// FUNDOS
// ---------------------------------------------------------------
// Fumaça do Raku: feTurbulence de baixa frequência pintada de cinza-
// cobre e recortada por um gradiente radial — lembra a nuvem que sobe do
// balde de serragem na queima (é literalmente o processo da peça).
function fumacaSvg(largura, altura, semente) {
  const f = novoId('fum');
  const m = novoId('mfum');
  const seed = Math.floor(T.criarRng(semente)() * 900) + 1;
  return `<svg style="position:absolute;left:0;top:0;" width="${largura}" height="${altura}">
    <defs>
      <filter id="${f}" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.0065" numOctaves="4" seed="${seed}"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.66  0 0 0 0 0.50  0 0 0 1.25 -0.52"/>
      </filter>
      <radialGradient id="${m}" cx="50%" cy="42%" r="70%"><stop offset="0%" stop-color="#fff" stop-opacity="0.85"/><stop offset="70%" stop-color="#fff" stop-opacity="0.35"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="${m}m"><rect width="100%" height="100%" fill="url(#${m})"/></mask>
    </defs>
    <rect width="100%" height="100%" filter="url(#${f})" mask="url(#${m}m)" opacity="0.34"/>
  </svg>`;
}

function fundoAnoNovoHtml(tema, largura, altura, semente) {
  const rng = T.criarRng(`fundo-an-${semente}`);
  const bokeh = [];
  const qtd = tema === 'champanhe' ? 9 : 14;
  for (let i = 0; i < qtd; i += 1) {
    const d = 70 + rng() * 230;
    const cor = tema === 'champanhe' ? 'rgba(214,178,110,0.32)' : 'rgba(231,160,100,0.42)';
    bokeh.push(`<div style="position:absolute; left:${(rng() * largura).toFixed(0)}px; top:${(rng() * altura).toFixed(0)}px; width:${d.toFixed(0)}px; height:${d.toFixed(0)}px; border-radius:50%; transform:translate(-50%,-50%); background:radial-gradient(circle, ${cor} 0%, rgba(0,0,0,0) 70%); opacity:${(0.25 + rng() * 0.5).toFixed(2)}; filter:blur(3px);"></div>`);
  }
  if (tema === 'raku') {
    return `<div style="position:absolute; inset:0; background:radial-gradient(ellipse 900px 760px at 50% 30%, #3A2719 0%, #1E150E 55%, #0E0A07 100%);"></div>
      ${fumacaSvg(largura, altura, semente)}
      <div style="position:absolute; left:-10%; right:-10%; bottom:-260px; height:620px; background:radial-gradient(ellipse at 50% 100%, rgba(201,122,74,0.40), rgba(201,122,74,0) 65%);"></div>
      <div style="position:absolute; inset:0; background-image:${T.GRAO_ESCURO}; background-size:140px;"></div>
      <div style="position:absolute; inset:0; overflow:hidden;">${bokeh.join('')}</div>`;
  }
  return `<div style="position:absolute; inset:0; background:radial-gradient(ellipse 900px 820px at 50% 26%, #FFFCF6 0%, #F7EEDF 55%, #EAD9BF 100%);"></div>
    <div style="position:absolute; inset:0; background-image:${T.GRAO_ESCURO}; background-size:140px; opacity:0.45;"></div>
    <div style="position:absolute; inset:0; overflow:hidden;">${bokeh.join('')}</div>`;
}

// ---------------------------------------------------------------
// FOGOS DE ARTIFÍCIO — raios finos com ponta brilhante (estilo "chuva
// de ouro"), em 2 anéis. Traço fino de propósito: fogos grossos viram
// clip-art; fino e dourado parece gravura de convite de festa.
// ---------------------------------------------------------------
function fogosSvg(cx, cy, raio, rng, cor = '#F3DDA8', opacidade = 0.9) {
  const g = novoId('fog');
  const n = 22 + Math.floor(rng() * 8);
  const partes = [`<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${cor}" stop-opacity="0"/><stop offset="1" stop-color="${cor}"/></linearGradient></defs>`];
  for (let anel = 0; anel < 2; anel += 1) {
    const r = raio * (anel === 0 ? 1 : 0.58);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + anel * 0.13 + (rng() - 0.5) * 0.05;
      const r0 = r * (0.28 + rng() * 0.12);
      const r1 = r * (0.86 + rng() * 0.16);
      const x0 = cx + Math.cos(a) * r0; const y0 = cy + Math.sin(a) * r0;
      const x1 = cx + Math.cos(a) * r1; const y1 = cy + Math.sin(a) * r1 + r1 * 0.04; // leve queda (gravidade)
      const sw = anel === 0 ? 2.2 : 1.6;
      partes.push(`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${cor}" stroke-opacity="${(0.25 + rng() * 0.5).toFixed(2)}" stroke-width="${sw}" stroke-linecap="round"/>`);
      partes.push(`<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${(anel === 0 ? 3.2 : 2.4).toFixed(1)}" fill="${cor}" filter="url(#anBrilho)"/>`);
    }
  }
  partes.push(`<circle cx="${cx}" cy="${cy}" r="${(raio * 0.09).toFixed(1)}" fill="#FFF6E2" opacity="0.8" filter="url(#anBrilho)"/>`);
  return `<g opacity="${opacidade}">${partes.join('')}</g>`;
}

// ---------------------------------------------------------------
// CONFETE + SERPENTINA espalhados numa área (x0,y0,x1,y1).
// ---------------------------------------------------------------
function confeteSvg(x0, y0, x1, y1, rng, qtd = 26) {
  const partes = [];
  for (let i = 0; i < qtd; i += 1) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    const cor = CORES_CONFETE[Math.floor(rng() * CORES_CONFETE.length)];
    const rot = Math.round(rng() * 180);
    if (rng() < 0.62) {
      const w = 7 + rng() * 6; const h = 14 + rng() * 10;
      partes.push(`<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${cor}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" filter="url(#anSombraPeq)"/>`);
    } else {
      partes.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + rng() * 4).toFixed(1)}" fill="${cor}" filter="url(#anSombraPeq)"/>`);
    }
  }
  return partes.join('');
}
// Serpentina: uma curva em S com 2 cachos (loops), metálica.
function serpentinaSvg(x, y, escala, angulo, cor = 'ouro') {
  const g = novoId('serp');
  const [a, b, c] = cor === 'terracota' ? ['#F0A486', '#B8573A', '#7A2C1C'] : ['#FFF1C4', '#D4A547', '#7A5A2A'];
  return `<g transform="translate(${x} ${y}) rotate(${angulo}) scale(${escala})" filter="url(#anSombraPeq)">
    <defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${c}"/><stop offset="0.45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <path d="M0,0 C40,-30 70,30 40,40 C10,50 20,0 60,-10 C110,-22 120,40 160,30 C190,22 185,-10 165,-6 C150,-2 160,20 190,18 C220,16 240,-8 270,4" stroke="url(#${g})" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>`;
}

// Estrelinha de 4 pontas (brilho de taça/flash).
function cintilaSvg(x, y, r, cor = '#FFF3D0', op = 0.9) {
  const k = r * 0.2;
  return `<path d="M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r} Z" fill="${cor}" opacity="${op}" filter="url(#anBrilho)"/>`;
}

function defsAn() {
  return `<defs>
    <filter id="anBrilho" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="anSombraPeq" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#000" flood-opacity="0.35"/></filter>
    <linearGradient id="anOuroTraco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A5A2A"/><stop offset="0.35" stop-color="#F6E3B4"/><stop offset="0.6" stop-color="#C9A35A"/><stop offset="1" stop-color="#8C6A32"/></linearGradient>
  </defs>`;
}

// Brilhos soltos pela tela (o "glitter" do Ano Novo): menos pontos que
// o do Natal e mais estrelinhas de 4 pontas — reflexo de taça, não neve.
function brilhosHtml(tema, largura, altura, semente, qtd = 40) {
  const rng = T.criarRng(`brilho-an-${semente}`);
  const cor = tema === 'champanhe' ? '#C9A35A' : '#F3DDA8';
  const p = [];
  for (let i = 0; i < qtd; i += 1) {
    p.push(`<circle cx="${(rng() * largura).toFixed(0)}" cy="${(rng() * altura).toFixed(0)}" r="${(0.8 + rng() * 2).toFixed(1)}" fill="${cor}" opacity="${(0.2 + rng() * 0.5).toFixed(2)}"/>`);
  }
  for (let i = 0; i < Math.round(qtd / 7); i += 1) p.push(cintilaSvg(rng() * largura, rng() * altura, 6 + rng() * 10, cor, 0.45 + rng() * 0.4));
  return `<svg style="position:absolute; left:0; top:0; pointer-events:none; z-index:6;" width="${largura}" height="${altura}">${defsAn()}${p.join('')}</svg>`;
}

// ---------------------------------------------------------------
// CANTO ART DÉCO — leque de arcos concêntricos + raios, em ouro.
// Desenhado no canto (cx,cy) abrindo pra dentro da moldura (sx,sy=±1).
// ---------------------------------------------------------------
function cantoDecoSvg(cx, cy, sx, sy, t) {
  const p = [];
  for (const r of [26, 40, 54]) {
    p.push(`<path d="M${cx + sx * r},${cy} A${r},${r} 0 0 ${sx * sy > 0 ? 1 : 0} ${cx},${cy + sy * r}" stroke="url(#anOuroTraco)" stroke-width="${r === 54 ? 3 : 2}" fill="none"/>`);
  }
  for (let i = 1; i < 5; i += 1) {
    const a = (i / 5) * (Math.PI / 2);
    p.push(`<line x1="${cx + sx * Math.cos(a) * 26}" y1="${cy + sy * Math.sin(a) * 26}" x2="${cx + sx * Math.cos(a) * 54}" y2="${cy + sy * Math.sin(a) * 54}" stroke="url(#anOuroTraco)" stroke-width="1.6"/>`);
  }
  p.push(`<circle cx="${cx}" cy="${cy}" r="9" fill="url(#anOuroTraco)" stroke="${t.claro ? '#8C6A32' : '#3A2516'}" stroke-width="1.5"/>`);
  return p.join('');
}

function cssQuadroAn() {
  return `
    .an-moldura { position:absolute; box-sizing:border-box; border-radius:16px;
      background:
        linear-gradient(135deg, rgba(255,255,255,0) 38%, rgba(255,252,240,0.55) 50%, rgba(255,255,255,0) 62%),
        linear-gradient(90deg, #8C6A32 0%, #D9B872 10%, #F6E3B4 22%, #C9A35A 38%, #FFF1CC 52%, #B8924A 68%, #EFD59A 84%, #8C6A32 100%);
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.65), inset 0 -3px 6px rgba(80,50,10,0.45), 0 34px 60px rgba(0,0,0,0.42), 0 10px 18px rgba(0,0,0,0.28); }
    .an-moldura--raku { box-shadow: inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -3px 6px rgba(60,30,5,0.6), 0 0 80px rgba(231,180,110,0.18), 0 34px 60px rgba(0,0,0,0.6), 0 10px 18px rgba(0,0,0,0.45); }
    .an-filete { position:absolute; box-sizing:border-box; border-radius:6px; border:2px solid rgba(90,60,20,0.55);
      box-shadow: 0 0 0 4px rgba(255,244,214,0.55), 0 0 0 6px rgba(120,84,30,0.45); }
    .an-foto { position:absolute; overflow:hidden; border-radius:4px; background:#1A120C; }
    .an-foto img { width:100%; height:100%; object-fit:cover; display:block; }
    .an-foto::after { content:''; position:absolute; inset:0; box-shadow: inset 0 12px 24px rgba(0,0,0,0.35), inset 0 -6px 14px rgba(0,0,0,0.18); pointer-events:none; }
    .an-enfeites { position:absolute; left:0; top:0; pointer-events:none; overflow:visible; }
  `;
}

// q = { x, y, w, h, fotoUri, posicao, zoom, borda, semente, tema,
//       confete: 'cantos'|'topo'|false, fogos: bool }
function quadroAnoNovoHtml(q, largura, altura) {
  const rng = T.criarRng(q.semente || `an-${q.x}-${q.y}`);
  const t = TEMAS_AN[q.tema];
  const borda = q.borda || 34;
  const zoom = q.zoom || 1;
  const pos = q.posicao || '50% 50%';
  const atras = [];
  const frente = [];
  // fogos ATRÁS da moldura (saem de trás, como se estourassem no céu
  // atrás do quadro) — só nos cantos de cima, pra não brigar com a peça.
  if (q.fogos !== false) {
    const cor = t.claro ? '#C9A35A' : '#F3DDA8';
    atras.push(fogosSvg(q.x + 30, q.y + 20, 120 * (q.escala || 1), rng, cor, t.claro ? 0.75 : 0.85));
    atras.push(fogosSvg(q.x + q.w - 20, q.y + 60, 90 * (q.escala || 1), rng, cor, t.claro ? 0.6 : 0.75));
  }
  // cantos art déco na própria moldura
  const ins = borda * 0.5;
  frente.push(cantoDecoSvg(q.x + ins, q.y + ins, 1, 1, t));
  frente.push(cantoDecoSvg(q.x + q.w - ins, q.y + ins, -1, 1, t));
  frente.push(cantoDecoSvg(q.x + ins, q.y + q.h - ins, 1, -1, t));
  frente.push(cantoDecoSvg(q.x + q.w - ins, q.y + q.h - ins, -1, -1, t));
  if (q.confete !== false) {
    // confete caindo por cima do canto superior esquerdo e inferior
    // direito (diagonal — mesmo equilíbrio do laço × pinhas do Natal)
    frente.push(confeteSvg(q.x - 50, q.y - 50, q.x + 170, q.y + 110, rng, 16));
    frente.push(confeteSvg(q.x + q.w - 170, q.y + q.h - 90, q.x + q.w + 40, q.y + q.h + 50, rng, 16));
    frente.push(serpentinaSvg(q.x + q.w - 230, q.y + q.h + 6, 0.8, -8, 'ouro'));
    frente.push(serpentinaSvg(q.x - 40, q.y + 70, 0.62, 74, 'terracota'));
  }
  frente.push(cintilaSvg(q.x + q.w - 40, q.y + 30, 16));
  frente.push(cintilaSvg(q.x + 44, q.y + q.h - 36, 11));
  const html = `
    <svg class="an-enfeites" width="${largura}" height="${altura}" style="z-index:1;">${defsAn()}${atras.join('')}</svg>
    <div class="an-moldura ${t.claro ? '' : 'an-moldura--raku'}" style="left:${q.x}px; top:${q.y}px; width:${q.w}px; height:${q.h}px; z-index:2;"></div>
    <div class="an-filete" style="left:${q.x + borda - 7}px; top:${q.y + borda - 7}px; width:${q.w - 2 * (borda - 7)}px; height:${q.h - 2 * (borda - 7)}px; z-index:2;"></div>
    ${/* revisão 18/12: foto já encaixada pela caixa da peça (encaixe-foto.js) */ q.janelaHtml || `<div class="an-foto foto-peca" style="left:${q.x + borda}px; top:${q.y + borda}px; width:${q.w - 2 * borda}px; height:${q.h - 2 * borda}px; z-index:3;"><img src="${q.fotoUri}" alt="" style="object-position:${pos}; transform:scale(${zoom}); transform-origin:${pos};"></div>`}
    <svg class="an-enfeites" width="${largura}" height="${altura}" style="z-index:4;">${defsAn()}${frente.join('')}</svg>`;
  return { html };
}

// Faixa de enfeite solta (slides sem quadro grande: CTA, mensagem):
// fogos no alto + confete e serpentina nas bordas de cima.
function topoFestaSvg(largura, rng, tema) {
  const t = TEMAS_AN[tema];
  const cor = t.claro ? '#C9A35A' : '#F3DDA8';
  return `${defsAn()}
    ${fogosSvg(150, 150, 120, rng, cor, 0.8)}${fogosSvg(largura - 140, 120, 100, rng, cor, 0.7)}${fogosSvg(largura / 2 + 230, 250, 60, rng, cor, 0.55)}
    ${confeteSvg(20, 0, largura - 20, 230, rng, 34)}
    ${serpentinaSvg(60, 40, 0.9, 12, 'ouro')}${serpentinaSvg(largura - 330, 60, 0.85, -10, 'terracota')}`;
}

module.exports = {
  TEMAS_AN, fundoAnoNovoHtml, quadroAnoNovoHtml, cssQuadroAn, brilhosHtml, fogosSvg, confeteSvg, serpentinaSvg, cintilaSvg, defsAn, topoFestaSvg,
};
