#!/usr/bin/env node
// ============================================================
// PACOTE NATALINO "Natal feito à mão" — 30 STORIES (6 sequências de 5)
// Pedido do Fabrício, 2026-12-06 (modo autônomo).
//
// Conceito: cada peça dentro de um "QUADRO DE NATAL" (natal-quadro.js:
// moldura dourada/creme com guirlanda de pinheiro, bolas, laço de
// cetim, pisca-pisca, pinhas e azevinho), girando entre 3 estilos pra
// não cansar: noite (escuro dourado) → oliva → creme → noite → oliva →
// creme.
//
// Estrutura de cada sequência (pedida): gancho → 2 detalhes → interação
// (espaço marcado pro sticker) → chamada final (espaço pro sticker de
// LINK). Incluídos os 4 formatos especiais pedidos: guia de presentes
// por pessoa (S4), contagem regressiva, embalado pra presente e
// encomende com antecedência (S6).
//
// Regras: sem preço (R$) em nenhum lugar; CTA "Valores e compra no link
// da bio"; sem foto real do rosto da Anasor (só a ilustração
// quem-somos.jpg); Anjos de Luz NÃO são "peça única" (são feitos em
// quantidade — CLAUDE.md), então nunca recebem essa frase.
//
// Área segura do Story: 250px topo / 300px base (mesma das rodadas
// anteriores). Cada arte passa pelo verificador logo×texto.
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-stories-natal.js
//
// Saída: E:\projetos\site-mae\INSTAGRAM\STORIES\036.png ... 065.png
// (+ _preview-natal-stories.png) e a seção NATAL do _CONTROLE.txt.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const N = require('./natal-quadro.js');
const { removerFundoBranco } = require('./gerar-carrossel-historia.js');
const { renderizarVerificado } = require('./verificar-logo-texto.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'STORIES');
const CONTROLE = path.join(SAIDA, '_CONTROLE.txt');
const FOTOS_NOVAS = path.resolve(P.RAIZ, '..', 'site-mae', 'fotos-2026-11-24');

const W = 1080;
const H = 1920;
const TOPO = 250;
const BASE = 300;
const PRIMEIRO_NUMERO = 36; // 001-035 já existem (ver _CONTROLE.txt)

// ---- Fotos: catálogo (img/produtos) ou fotos novas (fotos-2026-11-24)
const cat = (arquivo) => path.join(P.RAIZ, 'img', 'produtos', arquivo);
const ext = (arquivo) => path.join(P.RAIZ, 'img', 'produtos', 'angulos-extras', arquivo);
const nova = (sub) => path.join(FOTOS_NOVAS, sub);
const cacheUri = new Map();
function uri(arquivo) {
  if (!cacheUri.has(arquivo)) {
    if (!fs.existsSync(arquivo)) throw new Error(`foto não encontrada: ${arquivo}`);
    cacheUri.set(arquivo, P.dataUri(arquivo));
  }
  return cacheUri.get(arquivo);
}

// ============================================================
// CSS comum (tema-aware): tipografia, chip, etiqueta, placeholder de
// sticker, botão gummy, medalhões 3D (logo e rosto).
// ============================================================
function css(temaId) {
  const t = N.TEMAS[temaId];
  const claro = temaId === 'creme';
  return `
    * { box-sizing: border-box; margin: 0; }
    html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
    body { position: relative; font-family: 'Jost', sans-serif; color: ${t.texto}; }
    ${N.cssQuadro()}
    .titulo { font-family: 'Fraunces', serif; font-style: italic; font-weight: 600; text-align: center; color: ${t.texto};
      text-shadow: ${claro ? '0 2px 0 rgba(255,255,255,0.6)' : '0 0 34px rgba(232,194,122,0.35), 0 3px 10px rgba(0,0,0,0.5)'}; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 26px; letter-spacing: 0.16em; text-transform: uppercase; color: ${t.acento}; text-align: center; }
    .sub { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 32px; line-height: 1.35; color: ${t.sub}; text-align: center; }
    .chip-natal { position: absolute; left: 72px; top: ${TOPO + 34}px; z-index: 8; display: inline-flex; align-items: center; gap: 12px;
      font-family: 'Jost', sans-serif; font-weight: 600; font-size: 26px; letter-spacing: 0.06em; color: ${claro ? '#FFF8EE' : '#2A1A0C'};
      padding: 16px 28px 16px 22px; border-radius: 999px;
      background: ${claro ? 'linear-gradient(180deg, #C25A3C, #A8402A)' : 'linear-gradient(180deg, #F4DDA6, #D4A547 60%, #B8873E)'};
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -3px 6px rgba(0,0,0,0.2), 0 5px 0 ${claro ? '#7A2C1C' : '#7A5A2A'}, 0 14px 26px rgba(0,0,0,0.35); }
    .etiqueta { display: inline-flex; flex-direction: column; align-items: center; gap: 10px; min-width: 600px; max-width: 900px;
      padding: 28px 56px 26px; border-radius: 34px; text-align: center; position: relative;
      background: ${claro ? 'linear-gradient(180deg, #FFFDF8, #F3E9DA)' : 'linear-gradient(180deg, rgba(64,40,24,0.97), rgba(30,20,12,0.98))'};
      border: 1.5px solid #D9B26F;
      box-shadow: inset 0 1.5px 0 ${claro ? '#FFFFFF' : 'rgba(255,236,200,0.28)'}, inset 0 -6px 12px ${claro ? 'rgba(140,100,60,0.12)' : 'rgba(0,0,0,0.35)'},
        0 8px 0 ${claro ? '#CDB89A' : '#2A190E'}, 0 22px 40px rgba(0,0,0,${claro ? 0.22 : 0.5}); }
    .etiqueta::before { content: ''; position: absolute; left: 50%; top: -8px; width: 90px; height: 14px; transform: translateX(-50%); border-radius: 999px;
      background: linear-gradient(90deg, #8A6A36, #D9B26F, #F4DDA6, #D9B26F, #8A6A36); box-shadow: 0 3px 6px rgba(0,0,0,0.35); }
    .etiqueta .titulo { font-size: 50px; line-height: 1.1; text-shadow: none; }
    .etiqueta .rotulo-frase { display: inline-flex; align-items: center; gap: 12px; font-weight: 600; font-size: 25px; letter-spacing: 0.12em; text-transform: uppercase; color: ${claro ? '#9C6A2A' : '#D9B26F'}; }
    .sticker { border: 3.5px dashed ${t.acento}; border-radius: 34px; background: ${claro ? 'rgba(168,64,42,0.06)' : 'rgba(232,194,122,0.08)'};
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
    .sticker .rotulo { font-weight: 600; font-size: 24px; letter-spacing: 0.14em; text-transform: uppercase; color: ${t.acento}; text-align: center; }
    .sticker .pergunta { font-family: 'Fraunces', serif; font-style: italic; font-weight: 500; font-size: 38px; line-height: 1.2; color: ${t.texto}; text-align: center; padding: 0 40px; }
    .botao { display: inline-flex; align-items: center; justify-content: center; gap: 16px; padding: 26px 70px; border-radius: 999px;
      font-family: 'Jost', sans-serif; font-weight: 600; font-size: 36px; color: #FFF;
      background: linear-gradient(180deg, #D0704F, #A8402A 60%, #8E3522);
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -4px 8px rgba(0,0,0,0.25), 0 8px 0 #6A2414, 0 20px 34px rgba(0,0,0,0.35); }
    .fita { display: inline-flex; align-items: center; gap: 12px; font-weight: 600; font-size: 28px; color: #3E2E22; padding: 14px 34px; border-radius: 10px;
      background: linear-gradient(180deg, #F4DDA6, #D4A547); box-shadow: inset 0 2px 0 rgba(255,255,255,0.5), 0 5px 0 #8A6A2A, 0 12px 22px rgba(0,0,0,0.3); }
    .chip-logo { position: absolute; z-index: 9; border-radius: 50%; display: flex; align-items: center; justify-content: center;
      background: conic-gradient(from 210deg, #8A6A36, #F4DDA6, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #8A6A36);
      box-shadow: 0 14px 28px rgba(0,0,0,0.45), 0 5px 0 #5E4220, inset 0 2px 3px rgba(255,255,255,0.7); }
    .chip-logo .miolo { width: 84%; height: 84%; border-radius: 50%; display: flex; align-items: center; justify-content: center; padding: 14%;
      background: ${claro ? 'radial-gradient(circle at 35% 30%, #FFFFFF, #F3E9DA 75%)' : 'radial-gradient(circle at 35% 30%, #3A2516, #17110C 78%)'};
      box-shadow: inset 0 4px 10px rgba(0,0,0,0.35); }
    .chip-logo img { width: 100%; height: 100%; object-fit: contain; }
    .rosto-anasor { position: relative; border-radius: 50%; display: flex; align-items: center; justify-content: center;
      background: conic-gradient(from 200deg, #8A6A36, #F4DDA6, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #8A6A36);
      box-shadow: 0 0 60px rgba(255,214,140,0.35), 0 24px 46px rgba(0,0,0,0.45), 0 7px 0 #5E4220, inset 0 2px 3px rgba(255,255,255,0.7); }
    .rosto-anasor .miolo { width: 90%; height: 90%; border-radius: 50%; overflow: hidden; background: #FBF6EF; box-shadow: inset 0 6px 14px rgba(0,0,0,0.45); position: relative; }
    .rosto-anasor img { width: 100%; height: 100%; object-fit: cover; }
    .rosto-anasor .miolo::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(ellipse 70% 45% at 32% 18%, rgba(255,255,255,0.35), rgba(255,255,255,0) 70%); }
  `;
}

const ICONE_ESTRELA = (cor) => `<svg width="26" height="26" viewBox="0 0 24 24"><path d="M12 1.5l2.2 7.1H21l-5.6 4.2 2.1 7-5.5-4.3-5.5 4.3 2.1-7L3 8.6h6.8z" fill="${cor}"/></svg>`;
const ICONE_SETA = (cor) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`;

function pagina(temaId, semente, corpo, glitter = 70) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,400..700;9..144,1,400..700&family=Jost:wght@400;500;600&display=block" rel="stylesheet">
<style>${css(temaId)}</style></head><body>${N.fundoTemaHtml(temaId, W, H, semente)}${corpo}${N.glitterHtml(temaId, W, H, semente, glitter)}</body></html>`;
}

// Medalhão 3D da logo — SEMPRE no mesmo canto da tela (topo direito,
// dentro da área segura), irmão solto do <body> (lição de 2026-12-04:
// aninhado em outra div posicionada ele "escorregava" pra cima do texto).
function logo(ctx, tamanho = 128) {
  const src = ctx.tema === 'creme' ? ctx.logoUri : ctx.medalhaoUri;
  return `<div class="chip-logo" style="left:${W - 72 - tamanho}px; top:${TOPO + 16}px; width:${tamanho}px; height:${tamanho}px;"><div class="miolo"><img src="${src}" alt="Anasor Sobreira"></div></div>`;
}
function chip(ctx, texto) {
  const cor = ctx.tema === 'creme' ? '#FFF8EE' : '#2A1A0C';
  return `<div class="chip-natal">${ICONE_ESTRELA(cor)}<span>${P.escaparHtml(texto)}</span></div>`;
}
function rosto(ctx, tamanho) {
  return `<div class="rosto-anasor" style="width:${tamanho}px; height:${tamanho}px;"><div class="miolo"><img src="${ctx.rostoUri}" alt="Ilustração da Anasor Sobreira"></div></div>`;
}
function quadro(ctx, q) {
  return N.quadroHtml({ tema: ctx.tema, semente: `${ctx.semente}-${q.x}-${q.y}`, ...q }, W, H).html;
}

// ============================================================
// TEMPLATES
// ============================================================
// Gancho: quadro grande + título forte embaixo.
function storyGancho(ctx, s) {
  const qy = TOPO + 200;
  const qh = s.alturaQuadro || 930;
  return pagina(ctx.tema, ctx.semente, `
    ${chip(ctx, s.chip || 'Natal feito à mão')}
    ${quadro(ctx, { x: 100, y: qy, w: 880, h: qh, fotoUri: uri(s.foto), posicao: s.posicao })}
    <div style="position:absolute; left:64px; right:64px; top:${qy + qh + 70}px; bottom:${BASE}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; z-index:7;">
      <h1 class="titulo" style="font-size:84px; line-height:1.04;">${s.titulo}</h1>
      <p class="sub">${P.escaparHtml(s.sub)}</p>
    </div>
    ${logo(ctx)}`);
}

// Detalhe: quadro + etiqueta de chamada (nome + frase curta).
function storyDetalhe(ctx, s) {
  const qy = TOPO + 200;
  const qh = s.alturaQuadro || 1000;
  return pagina(ctx.tema, ctx.semente, `
    ${chip(ctx, s.chip || 'Natal feito à mão')}
    ${quadro(ctx, { x: 100, y: qy, w: 880, h: qh, fotoUri: uri(s.foto), posicao: s.posicao, cantoEsquerdo: !!s.cantoEsquerdo })}
    <div style="position:absolute; left:0; right:0; top:${qy + qh + 60}px; display:flex; justify-content:center; z-index:7;">
      <div class="etiqueta"><h2 class="titulo">${P.escaparHtml(s.nome)}</h2><p class="rotulo-frase">${ICONE_ESTRELA('#D9B26F')}<span>${P.escaparHtml(s.frase)}</span></p></div>
    </div>
    ${logo(ctx)}`);
}

// Interação: quadro menor + espaço tracejado do sticker.
function storyInteracao(ctx, s) {
  const qy = TOPO + 200;
  return pagina(ctx.tema, ctx.semente, `
    ${chip(ctx, s.chip || 'Responde aqui')}
    ${quadro(ctx, { x: 150, y: qy, w: 780, h: 700, fotoUri: uri(s.foto), posicao: s.posicao, escala: 0.85, borda: 38, semCanto: true })}
    <div style="position:absolute; left:90px; right:90px; top:${qy + 780}px; bottom:${BASE + 20}px; z-index:7;" class="sticker">
      <p class="rotulo">Cole aqui o sticker de ${P.escaparHtml(s.sticker)}</p>
      <p class="pergunta">${P.escaparHtml(s.pergunta)}</p>
    </div>
    ${logo(ctx)}`);
}

// Chamada final: rosto em desenho + título + link na bio + espaço do
// sticker de LINK + fita de confiança. Guirlanda solta no topo (sem
// moldura) pra amarrar com o resto da sequência.
function storyChamada(ctx, s) {
  const rng = require('./tema-escuro-dezembro.js').criarRng(`cta-${ctx.semente}`);
  const guir = N.guirlandaTopo(40, W - 40, TOPO + 40, rng, ctx.tema, { escala: 0.95, caimento: 200, posBolas: [0.1, 0.24, 0.76, 0.9] });
  const canto = N.cantoBaixo(W - 130, H - BASE - 30, rng, false, 1);
  const t = N.TEMAS[ctx.tema];
  return pagina(ctx.tema, ctx.semente, `
    <svg class="qn-enfeites" width="${W}" height="${H}" style="z-index:5;">${N.defsGlobais()}${guir.svg}${canto}</svg>
    <div style="position:absolute; left:72px; right:72px; top:${TOPO + 230}px; bottom:${BASE + 20}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:30px; text-align:center; z-index:7;">
      ${rosto(ctx, 320)}
      <p class="eyebrow">${P.escaparHtml(s.eyebrow || 'Feito à mão pelo ateliê Anasor')}</p>
      <h1 class="titulo" style="font-size:86px; line-height:1.04;">${s.titulo}</h1>
      <p class="sub" style="color:${t.texto}; font-size:36px;">Valores e compra no <b style="color:${t.acento};">link da bio</b></p>
      <div class="sticker" style="width:700px; height:190px;"><p class="rotulo">Cole aqui o sticker de LINK</p></div>
      <span class="fita">${ICONE_ESTRELA('#7A5A2A')}<span>Frete grátis · Pix ou cartão</span></span>
    </div>`, 50);
}

// Guia de presentes por pessoa: 2 ou 3 mini-quadros com "Pra quem".
function storyGuia(ctx, s) {
  const itens = s.itens;
  const t = N.TEMAS[ctx.tema];
  const blocos = [];
  const topoLista = TOPO + 210;
  const altura = H - BASE - topoLista - 20;
  const passo = altura / itens.length;
  const tamQ = itens.length === 3 ? 450 : 540;
  itens.forEach((it, i) => {
    const y = Math.round(topoLista + i * passo + (passo - tamQ) / 2);
    const esquerda = i % 2 === 0;
    const qx = esquerda ? 70 : W - 70 - tamQ;
    blocos.push(quadro(ctx, { x: qx, y, w: tamQ, h: tamQ, fotoUri: uri(it.foto), posicao: it.posicao, escala: tamQ / 900, borda: 24, semCanto: true, semLaco: false, posBolas: [0.18, 0.82] }));
    const tx = esquerda ? qx + tamQ + 44 : 70;
    const tw = W - 70 - 44 - tamQ - 70;
    blocos.push(`<div style="position:absolute; left:${tx}px; width:${tw}px; top:${y}px; height:${tamQ}px; display:flex; flex-direction:column; justify-content:center; align-items:${esquerda ? 'flex-start' : 'flex-end'}; text-align:${esquerda ? 'left' : 'right'}; gap:10px; z-index:7;">
      <span style="font-family:'Jost'; font-weight:600; font-size:30px; letter-spacing:0.14em; text-transform:uppercase; color:${t.acento};">${P.escaparHtml(it.para)}</span>
      <span style="font-family:'Fraunces'; font-style:italic; font-weight:600; font-size:${itens.length === 3 ? 54 : 60}px; line-height:1.08; color:${t.texto};">${P.escaparHtml(it.nome)}</span>
      <span style="font-family:'Jost'; font-weight:500; font-size:30px; line-height:1.3; color:${t.sub};">${P.escaparHtml(it.porque)}</span>
    </div>`);
  });
  return pagina(ctx.tema, ctx.semente, `
    ${chip(ctx, s.eyebrow || 'Guia de presentes')}
    ${blocos.join('')}
    ${logo(ctx)}`, 40);
}

// Contagem regressiva / embalagem / encomende: quadro médio + texto +
// (opcional) espaço de sticker.
function storyInfo(ctx, s) {
  const qy = TOPO + 200;
  const qh = s.alturaQuadro || 760;
  return pagina(ctx.tema, ctx.semente, `
    ${chip(ctx, s.chip || 'Natal feito à mão')}
    ${quadro(ctx, { x: 120, y: qy, w: 840, h: qh, fotoUri: uri(s.foto), posicao: s.posicao, escala: 0.92, borda: 40 })}
    <div style="position:absolute; left:72px; right:72px; top:${qy + qh + 60}px; bottom:${BASE + 10}px; display:flex; flex-direction:column; align-items:center; justify-content:flex-start; gap:18px; z-index:7;">
      <h1 class="titulo" style="font-size:70px; line-height:1.06;">${s.titulo}</h1>
      ${s.texto ? `<p class="sub">${P.escaparHtml(s.texto)}</p>` : ''}
      ${s.sticker ? `<div class="sticker" style="width:760px; height:${s.alturaSticker || 200}px;"><p class="rotulo">Cole aqui o sticker de ${P.escaparHtml(s.sticker)}</p>${s.pergunta ? `<p class="pergunta">${P.escaparHtml(s.pergunta)}</p>` : ''}</div>` : ''}
    </div>
    ${logo(ctx)}`);
}

const TEMPLATES = { gancho: storyGancho, detalhe: storyDetalhe, interacao: storyInteracao, chamada: storyChamada, guia: storyGuia, info: storyInfo };

// ============================================================
// AS 6 SEQUÊNCIAS
// ============================================================
const SEQUENCIAS = [
  {
    tema: 'noite', titulo: 'Anjos de Luz para o seu Natal', pecas: 'Anjos de Luz (ids 53-55)',
    stories: [
      { tipo: 'gancho', foto: cat('anjo-de-luz-grande.webp'), posicao: '50% 55%', titulo: 'Um anjo para<br>quem você ama', sub: 'Anjos de Luz · cerâmica que guarda uma velinha' },
      { tipo: 'detalhe', foto: nova('anjos/4-esmaltados/tres-modelos-1.jpg'), posicao: '50% 45%', nome: 'Anjos de Luz', frase: '3 modelos, feitos um a um' },
      { tipo: 'detalhe', foto: nova('anjos/4-esmaltados/anjo-plaquinha-1.jpg'), posicao: '50% 40%', nome: 'Anjo de Luz Silhueta', frase: 'Lembrança de Natal e Batizado', cantoEsquerdo: true },
      { tipo: 'interacao', foto: nova('anjos/4-esmaltados/anjo-cone-3.jpg'), posicao: '50% 45%', sticker: 'QUIZ', pergunta: 'Pra quem você daria um Anjo de Luz?' },
      { tipo: 'chamada', titulo: 'Um anjo pra<br>iluminar o Natal' },
    ],
    notas: ['040: colar sticker de QUIZ no 039 — "Pra quem você daria um Anjo de Luz?" (ex.: Madrinha · Mãe · Afilhado)', '040: colar sticker de LINK (bio)'],
  },
  {
    tema: 'oliva', titulo: 'Luz de fada: casinhas para noites de dezembro', pecas: 'Kit 4 Casinhas de Fada Luminária (id 36)',
    stories: [
      { tipo: 'gancho', foto: ext('kit-4-casinhas-de-fada-luminaria-3.jpg'), posicao: '40% 70%', alturaQuadro: 860, titulo: 'Luz de fada pra<br>noites de dezembro', sub: '4 casinhas luminárias, 4 telhados diferentes' },
      { tipo: 'detalhe', foto: ext('kit-4-casinhas-de-fada-luminaria-2.jpg'), posicao: '38% 70%', nome: 'Casinhas de Fada', frase: 'A luz escapa pelas janelinhas' },
      { tipo: 'detalhe', foto: ext('kit-4-casinhas-de-fada-luminaria-4.jpg'), posicao: '40% 70%', nome: 'Kit 4 Casinhas', frase: 'Peça única, feita à mão', cantoEsquerdo: true },
      { tipo: 'interacao', foto: ext('kit-4-casinhas-de-fada-luminaria-3.jpg'), posicao: '42% 70%', sticker: 'ENQUETE', pergunta: 'Casinhas acesas: na ceia ou no quarto das crianças?' },
      { tipo: 'chamada', titulo: 'Leve encantamento<br>pro seu Natal' },
    ],
    notas: ['044: colar sticker de ENQUETE — "Na ceia 🕯️ ou no quarto das crianças 🧸?"', '045: colar sticker de LINK (bio)'],
  },
  {
    tema: 'creme', titulo: 'Mesa de Natal', pecas: 'Travessa Bruma Azul (14), Kit Jogo de Chá Pétala (17), Prato Renda Portuguesa (16)',
    stories: [
      { tipo: 'gancho', foto: cat('travessa-bruma-azul.jpg'), posicao: '50% 50%', titulo: 'Mesa de Natal<br>feita à mão', sub: 'Travessas, pratos e xícaras pra ceia' },
      { tipo: 'detalhe', foto: ext('travessa-bruma-azul-2.jpg'), posicao: '50% 50%', nome: 'Travessa Bruma Azul', frase: 'Pra servir a ceia com arte' },
      { tipo: 'detalhe', foto: cat('kit-jogo-de-cha-bule-leiteira-xicaras-petala.jpg'), posicao: '50% 50%', nome: 'Jogo de Chá Pétala', frase: 'Bule, leiteira e 3 xícaras', cantoEsquerdo: true },
      { tipo: 'interacao', foto: cat('prato-renda-portuguesa.jpg'), posicao: '50% 50%', sticker: 'ENQUETE', pergunta: 'Mesa de Natal: clássica ou rústica?' },
      { tipo: 'chamada', titulo: 'Luz para<br>a sua ceia' },
    ],
    notas: ['049: colar sticker de ENQUETE — "Clássica ✨ ou rústica 🌿?"', '050: colar sticker de LINK (bio)'],
  },
  {
    tema: 'noite', titulo: 'Guia de presentes por pessoa', pecas: 'Vaso Vestido (60), Terço de Mesa (42), Anjo de Luz Médio (54), Caneca Rosas Champagne (31), Potinho Manto Azul (61), Xícaras Terra Escura (32)',
    stories: [
      { tipo: 'gancho', chip: 'Guia de presentes', foto: nova('anjos/5-embalagem/embalagem-1.jpg'), posicao: '50% 40%', titulo: 'Um presente feito<br>à mão pra cada um', sub: 'Arraste: o guia de Natal do ateliê' },
      { tipo: 'guia', eyebrow: 'Guia de presentes · 1/2', itens: [
        { para: 'Pra mãe', nome: 'Vaso Vestido Rendado', porque: 'Romântico, com renda no barro', foto: cat('vaso-vestido-rendado.webp'), posicao: '50% 50%' },
        { para: 'Pra avó', nome: 'Terço de Mesa', porque: 'Fé por perto, conta a conta', foto: cat('terco-de-mesa-graos-de-oracao.jpg'), posicao: '50% 60%' },
        { para: 'Pra madrinha', nome: 'Anjo de Luz', porque: 'Uma luz pra quem cuida de você', foto: cat('anjo-de-luz-medio.webp'), posicao: '50% 50%' },
      ] },
      { tipo: 'guia', eyebrow: 'Guia de presentes · 2/2', itens: [
        { para: 'Pra amiga', nome: 'Caneca Rosas Champagne', porque: 'Charme no café de todo dia', foto: cat('caneca-rosas-douradas-champagne.jpg'), posicao: '50% 50%' },
        { para: 'Pro amigo secreto', nome: 'Potinho Manto Azul', porque: 'Pequeno, único, inesquecível', foto: cat('potinho-manto-azul.webp'), posicao: '50% 50%' },
        { para: 'Pra quem ama café', nome: 'Xícaras Terra Escura', porque: 'Kit de 3 xícaras com pires', foto: cat('kit-3-xicaras-de-cafe-com-pires-chocolate.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'interacao', foto: cat('caneca-rosas-douradas-champagne.jpg'), posicao: '50% 50%', sticker: 'ENQUETE', pergunta: 'Qual presente você daria?' },
      { tipo: 'chamada', titulo: 'Presente que<br>ninguém mais vai ter' },
    ],
    notas: ['054: colar sticker de ENQUETE — "Qual presente você daria?" (ex.: Vaso Vestido · Caneca · Anjo de Luz · Potinho)', '055: colar sticker de LINK (bio)'],
  },
  {
    tema: 'oliva', titulo: 'Decoração de fim de ano', pecas: 'Kit 3 Vasos Raku (59), Raku Bruma Esmeralda (57), Pote Âmbar e Meia-Noite (46), Raku Noite Lavrada (58)',
    stories: [
      { tipo: 'gancho', foto: cat('kit-3-vasos-raku.webp'), posicao: '50% 55%', titulo: 'Decoração de<br>fim de ano', sub: 'Vasos Raku: cada queima, um brilho que não se repete' },
      { tipo: 'detalhe', foto: cat('vaso-raku-bruma-esmeralda.webp'), posicao: '50% 45%', nome: 'Raku Bruma Esmeralda', frase: 'Peça única, feita à mão' },
      { tipo: 'detalhe', foto: cat('pote-ambar-e-meia-noite.webp'), posicao: '50% 50%', nome: 'Pote Âmbar e Meia-Noite', frase: 'Dourado por fora, azul por dentro', cantoEsquerdo: true },
      { tipo: 'interacao', foto: cat('vaso-raku-noite-lavrada.webp'), posicao: '50% 45%', sticker: 'QUIZ', pergunta: 'Na sua sala: Raku verde ou Raku escuro?' },
      { tipo: 'chamada', titulo: 'Feito à mão para<br>o seu Natal' },
    ],
    notas: ['059: colar sticker de QUIZ — "Raku verde ou Raku escuro?"', '060: colar sticker de LINK (bio)'],
  },
  {
    tema: 'creme', titulo: 'Contagem regressiva, embalagem e encomenda', pecas: 'Embalagem de presente (fotos dos Anjos de Luz) + bastidores',
    stories: [
      { tipo: 'info', chip: 'Falta pouco!', foto: nova('anjos/5-embalagem/embalagem-4.jpg'), posicao: '50% 40%', alturaQuadro: 700, titulo: 'Contagem regressiva<br>pro Natal', sticker: 'CONTAGEM REGRESSIVA', alturaSticker: 220 },
      { tipo: 'info', chip: 'Pronto pra presentear', foto: nova('anjos/5-embalagem/embalagem-2.jpg'), posicao: '50% 40%', alturaQuadro: 860, titulo: 'Embalado pra presente,<br>com cartão', texto: 'Caixinha, laço e o cartão do ateliê. (Na foto: a embalagem dos Anjos de Luz.)' },
      { tipo: 'info', chip: 'Encomendas de Natal', foto: nova('anjos/1-barro/estante-anjos-crus-1.jpg'), posicao: '50% 45%', alturaQuadro: 820, titulo: 'Encomende com<br>antecedência', texto: 'Cada peça é feita à mão, no tempo do barro. Chama no direct pra combinar o prazo do seu presente.' },
      { tipo: 'interacao', foto: nova('anjos/5-embalagem/embalagem-5.jpg'), posicao: '50% 40%', sticker: 'CAIXINHA DE PERGUNTAS', pergunta: 'Pra quem é o seu presente de Natal?' },
      { tipo: 'chamada', titulo: 'Garanta o seu<br>presente feito à mão' },
    ],
    notas: [
      '061: colar sticker de CONTAGEM REGRESSIVA (data: 25/12)',
      '062: a foto é da embalagem dos ANJOS DE LUZ — CONFIRMAR com a Anasor se toda peça vai embalada assim antes de postar',
      '063: ⚠ LEMBRETE — confirmar com a Anasor o PRAZO REAL de encomenda pra chegar antes do Natal (o story não cita data de propósito)',
      '064: colar sticker de CAIXINHA DE PERGUNTAS — "Pra quem é o seu presente de Natal?"',
      '065: colar sticker de LINK (bio)',
    ],
  },
];

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));
  const assinaturaJpgUri = P.dataUri(path.resolve(P.RAIZ, '..', 'site-mae', 'Marca Anasor Sobreira.jpeg'));

  const navegador = await chromium.launch();
  const relatorio = [];
  const gerados = [];
  try {
    const pg = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pg, logoJpgUri);
    const medalhaoUri = await removerFundoBranco(pg, assinaturaJpgUri);
    // SO=041,042 regera só esses números (ajuste pontual)
    const so = (process.env.SO || '').split(',').filter(Boolean);
    let numero = PRIMEIRO_NUMERO;
    for (const [iSeq, seq] of SEQUENCIAS.entries()) {
      for (const [iSt, st] of seq.stories.entries()) {
        const nome = String(numero).padStart(3, '0');
        numero += 1;
        gerados.push(nome);
        if (so.length && !so.includes(nome)) continue;
        const ctx = { tema: seq.tema, semente: `natal-${nome}`, logoUri, medalhaoUri, rostoUri };
        const html = TEMPLATES[st.tipo](ctx, st);
        const med = await renderizarVerificado(pg, html, path.join(SAIDA, `${nome}.png`), W, H);
        const ok = med.colisoes.length === 0 && med.desalinhados.length === 0;
        relatorio.push({ arquivo: `${nome}.png`, seq: iSeq + 1, story: iSt + 1, tipo: st.tipo, ok, med });
        console.log(`${nome}.png  S${iSeq + 1}.${iSt + 1} ${st.tipo.padEnd(9)} ${seq.tema.padEnd(6)} ${ok ? 'OK' : `ATENÇÃO colisões=${med.colisoes.length} desalinhados=${med.desalinhados.length}`}`);
      }
    }
    fs.writeFileSync(path.join(SAIDA, '_relatorio-colisoes-natal.json'), JSON.stringify(relatorio, null, 2), 'utf8');

    // ---- _CONTROLE.txt: seção NATAL (substitui se já existir) ----
    const linhas = [];
    let n = PRIMEIRO_NUMERO;
    for (const [i, seq] of SEQUENCIAS.entries()) {
      const de = String(n).padStart(3, '0');
      const ate = String(n + seq.stories.length - 1).padStart(3, '0');
      linhas.push(`NATAL S${i + 1}: ${de}–${ate} — ${seq.titulo} — ${N.TEMAS[seq.tema].nome} — ${seq.pecas} — A POSTAR`);
      for (const nota of seq.notas) linhas.push(`  ${nota}`);
      n += seq.stories.length;
    }
    const marcador = '--- NATAL 2026 · "Natal feito à mão" (30 stories) ---';
    const atual = fs.existsSync(CONTROLE) ? fs.readFileSync(CONTROLE, 'utf8') : '';
    const idx = atual.indexOf(marcador);
    let base = idx === -1 ? atual : atual.slice(0, idx);
    // a seção NATAL é sempre a última do arquivo; se houver algo depois
    // dela (outra rodada futura), preserva
    const resto = idx === -1 ? '' : (atual.slice(idx).split('\n--- ').slice(1).map((b) => `--- ${b}`).join('\n'));
    base = base.replace(/\n+$/, '\n');
    fs.writeFileSync(CONTROLE, `${base}\n${marcador}\nAtualizado em 2026-12-06. Quadro de Natal (moldura com guirlanda) em 3 estilos alternados.\n${linhas.join('\n')}\n${resto ? `\n${resto}` : ''}`, 'utf8');

    const falhas = relatorio.filter((r) => !r.ok);
    console.log(`\nOK: ${relatorio.length} stories natalinos em ${SAIDA} (${gerados[0]}–${gerados[gerados.length - 1]})${falhas.length ? ` — ${falhas.length} com aviso, ver _relatorio-colisoes-natal.json` : ''}`);
  } finally {
    await navegador.close();
  }
}

module.exports = { SEQUENCIAS, PRIMEIRO_NUMERO, css, pagina, logo, rosto, quadro, uri, cat, ext, nova, W, H, TOPO, BASE };

if (require.main === module) {
  main().catch((erro) => { console.error(erro); process.exit(1); });
}
