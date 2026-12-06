#!/usr/bin/env node
// ============================================================
// Carrossel "Queima Raku" — rodada 2026-12-01 (pedido explícito do
// Fabrício, modo autônomo). Cobre os 3 Vasos Raku (ids 56-58) + o Kit
// dos 3 (id 59) — ver js/produtos.js, subcategoria "Vasos Raku". Os 3
// vasos JÁ TÊM nomes criativos no catálogo (Terra Firme, Bruma
// Esmeralda, Noite Lavrada — escolhidos numa rodada anterior), então
// este script só os usa, sem inventar nomes novos (ver relatório final).
//
// Visual DIFERENCIADO do resto do catálogo (pedido explícito: "raku é
// especial — tons escuros, fumaça, brilho metálico"), por isso este
// script NÃO reaproveita o motor claro de gerar-posts.js (P.baseHtml):
// escreve sua própria paleta escura ("fumaça e cobre"), mas reaproveita
// os UTILITÁRIOS de dados/fotos/render de P (carregarProdutos, dataUri,
// removerFundoLogo, rostoAnasorHtml, svgCoracao, renderizar) — mesma
// estratégia de gerar-carrossel-historia.js (Anjos de Luz), só que em
// páginas separadas (1 slide = 1 render), não 1 canvas contínuo: a
// queima Raku não tem uma "linha" visual óbvia pra atravessar os slides
// como o fio dourado do terço dos anjos.
//
// Explicação da queima (slides 2-4): só o que é FATO confirmável (sai do
// forno em brasa -> balde com serragem/papel -> fumaça e redução de
// oxigênio craquelam o esmalte) — SEM inventar tempo nem temperatura
// (pedido explícito: "não invente").
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-carrossel-raku.js
//
// Saída: E:\projetos\site-mae\instagram-posts\rodada-2026-12-01\
//        03-vasos-raku\ (1.png..9.png, legenda.txt, alt-text.txt,
//        _preview.png). Sincroniza sozinha pro Drive.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const { formatarLegenda } = require('./formatar-legenda.js');
// Etiqueta de chamada 3D compartilhada (nome + frase curta) — ver
// tema-escuro-dezembro.js; substituiu a pílula + texto solto (2026-12-06).
const T = require('./tema-escuro-dezembro.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'instagram-posts', 'rodada-2026-12-01', '03-vasos-raku');
const IDS_VASOS = [56, 57, 58];
const ID_KIT = 59;

// ---- Paleta "fumaça e cobre" (diferente da "noite dourada" dos Anjos de
// Luz — pedido explícito: visual PRÓPRIO do Raku, mesmo princípio de
// "dentro da marca" via Fraunces+Jost+cantos redondos+medalhão 3D). ----
const BG_1 = '#17140F'; // quase preto, com um fundo de calor (não cinza puro)
const BG_2 = '#332318'; // marrom-fumaça
const COBRE = '#C97A4A'; // cobre queimado — o "brilho metálico" do pedido
const COBRE_CLARO = '#E3A572';
const CREME = '#F3ECE3';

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

// Monograma "AS" e grão de ruído, MESMA técnica do resto do projeto
// (--marca-monograma / --textura-grao de css/style.css), só recoloridos
// pro tom escuro — não reaproveita os do site porque lá são pensados pro
// fundo creme (traço marrom), aqui precisam ler sobre fundo quase preto.
const MONOGRAMA_ESCURO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='380'%3E%3Ctext x='190' y='245' text-anchor='middle' font-family='Fraunces, Georgia, serif' font-style='italic' font-size='170' fill='none' stroke='%23C97A4A' stroke-width='2' opacity='0.06'%3EAS%3C/text%3E%3C/svg%3E")`;
const GRAO_ESCURO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)' opacity='0.07'/%3E%3C/svg%3E")`;

// ---- Ícones próprios (chama/fumaça não existem no kit Lucide já usado
// em gerar-posts.js — svgIcone de lá fica restrito aos ícones que já
// tem) — mesmo traço (stroke, 2px, round) pra combinar. ----
const ICONES_RAKU = {
  chama: '<path d="M12 23c4 0 7-3 7-7 0-3-2-5-3-8-1 2-2 3-2 5a3 3 0 0 1-6 0c0-3 2-5 2-8-3 2-5 6-5 11 0 4 3 7 7 7z"/>',
  fumaca: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 16h15a3 3 0 1 1-3 3"/><path d="M3 12h18"/>',
  // 'sparkles': MESMO path de ICONES.sparkles em gerar-posts.js (não dá
  // pra reaproveitar P.svgIcone direto: ele já devolve o <svg> inteiro
  // com a paleta clara embutida só na chamada — copiado aqui porque o
  // 3º passo da queima ("brilho metálico") pedia o mesmo ícone, e
  // ICONES_RAKU não tinha essa chave (bug real da 1ª geração: svg saía
  // vazio, <svg>undefined</svg>).
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
};
function iconeRaku(nome, tamanho, cor) {
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES_RAKU[nome]}</svg>`;
}

// ---- Bokeh de fundo (brilho metálico desfocado, mesma técnica do tema
// "noite dourada" dos Anjos de Luz, recolorido em cobre). ----
function bokehHtml(largura, altura, semente) {
  const rng = criarRng(semente);
  const qtd = Math.round((largura / 1080) * 14);
  const pontos = Array.from({ length: qtd }, () => ({
    x: rng() * largura, y: rng() * altura, d: 50 + rng() * 200, op: 0.04 + rng() * 0.13,
  }));
  return `<div class="bokeh-camada">${pontos.map((p) => `<div class="bokeh" style="left:${p.x.toFixed(0)}px;top:${p.y.toFixed(0)}px;width:${p.d.toFixed(0)}px;height:${p.d.toFixed(0)}px;opacity:${p.op.toFixed(2)};"></div>`).join('')}</div>`;
}

function cssBase(altura) {
  return `
    * { box-sizing: border-box; margin: 0; }
    html, body { width: ${P.LARGURA}px; height: ${altura}px; overflow: hidden; }
    body {
      /* 3 camadas numa ÚNICA declaração (não "background:" seguido de
         "background-image:" — a 2ª sobrescreve a 1ª inteira, era o bug
         real da 1ª geração: o degradê escuro sumia e sobrava só o
         creme "de baixo" do body, invisível por trás das 3 camadas). */
      position: relative; font-family: 'Jost', sans-serif; color: ${CREME};
      background-color: ${BG_1};
      background-image: linear-gradient(135deg, ${BG_1} 0%, ${BG_2} 55%, ${BG_1} 100%), ${MONOGRAMA_ESCURO}, ${GRAO_ESCURO};
      background-size: 100% 100%, 380px, 140px;
      background-repeat: no-repeat, repeat, repeat;
    }
    .bokeh-camada { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
    .bokeh { position: absolute; border-radius: 50%; background: radial-gradient(circle, ${COBRE} 0%, transparent 70%); filter: blur(4px); transform: translate(-50%, -50%); }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 26px; letter-spacing: 0.14em; text-transform: uppercase; color: ${COBRE_CLARO}; text-align: center; margin-bottom: 10px; }
    /* .titulo (não "h1.titulo"): usado em <h1> (capa/chamada) E <h2>
       (explicação/kit) — qualificar só por h1 deixava os <h2> caindo no
       estilo padrão do navegador (bold sans, sem Fraunces nem itálico). */
    .titulo { font-family: 'Fraunces', serif; font-style: italic; font-weight: 600; color: ${CREME}; text-align: center; }
    .cartao-foto { position: absolute; border-radius: 26px; overflow: hidden; box-shadow: 0 0 0 2.5px rgba(201,122,74,0.85), 0 22px 44px rgba(10,6,3,0.55), 0 2px 0 rgba(255,255,255,0.06) inset; }
    .cartao-foto img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .badge-numero { width: 108px; height: 108px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background-image: linear-gradient(135deg, ${COBRE_CLARO}, ${COBRE} 55%, #7A4322); box-shadow: inset 2px 2px 4px rgba(255,255,255,0.4), inset -3px -4px 7px rgba(30,16,6,0.45), 0 6px 0 #5C331A, 0 16px 26px rgba(10,6,3,0.5); }
    .badge-numero span { font-family: 'Fraunces', serif; font-weight: 700; font-size: 46px; color: #1A0F08; }
    .medalhao-assinatura { border-radius: 50%; padding: 13%; background: radial-gradient(circle at 34% 28%, ${BG_2}, ${BG_1} 78%); box-shadow: inset 0 2px 5px rgba(255,255,255,0.08), inset 0 -4px 8px rgba(0,0,0,0.6), 0 0 0 4px ${COBRE}, 0 3px 0 #5C331A, 0 14px 30px rgba(0,0,0,0.55); }
    .medalhao-assinatura img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .botao-gummy { display: inline-flex; align-items: center; justify-content: center; padding: 24px 64px; border-radius: 999px; background-image: linear-gradient(135deg, ${COBRE_CLARO}, ${COBRE} 60%, #7A4322); box-shadow: inset 2px 2px 4px rgba(255,255,255,0.45), inset -3px -4px 7px rgba(30,16,6,0.4), 0 7px 0 #5C331A, 0 18px 32px rgba(10,6,3,0.5); }
    .botao-gummy span { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 32px; color: #1A0F08; letter-spacing: 0.01em; }
    .legenda-gummy { display: inline-block; max-width: 760px; text-align: center; background: ${COBRE}; color: #1A0F08; font-family: 'Fraunces', serif; font-style: italic; font-weight: 600; font-size: 32px; line-height: 1.25; padding: 18px 40px; border-radius: 999px; box-shadow: 0 6px 0 #7A4322, 0 16px 28px rgba(10,6,3,0.4), inset 0 2px 0 rgba(255,255,255,0.3); }
    .rosto-raku { position: relative; border-radius: 50%; overflow: hidden; flex-shrink: 0; display: inline-block; box-shadow: 0 0 0 8px ${BG_1}, 0 0 0 14px ${COBRE}, 0 18px 38px rgba(0,0,0,0.5); }
    .rosto-raku img { position: absolute; display: block; }
    .confianca-raku { display: flex; justify-content: center; gap: 40px; }
    .confianca-raku__item { display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 260px; text-align: center; }
    .confianca-raku__medalhao { width: 84px; height: 84px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background-image: linear-gradient(135deg, ${COBRE}, ${COBRE_CLARO}); box-shadow: inset 2px 2px 4px rgba(255,255,255,0.35), inset -3px -3px 6px rgba(30,16,6,0.4), 0 5px 0 #7A4322, 0 12px 22px rgba(0,0,0,0.4); }
    .confianca-raku__texto { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 26px; color: ${CREME}; line-height: 1.3; }
  `;
}

function baseEscuro(corpo, cssExtra, altura = P.ALTURA) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,400..700;9..144,1,400..700&family=Jost:wght@400;500;600&display=block" rel="stylesheet">
<style>${cssBase(altura)}${cssExtra}</style></head><body>${bokehHtml(P.LARGURA, altura, 'raku-bokeh')}${corpo}</body></html>`;
}

function medalhaoLogo(medalhaoUri, tamanho) {
  return `<div class="medalhao-assinatura" style="width:${tamanho}px;height:${tamanho}px;"><img src="${medalhaoUri}" alt="Assinatura Anasor Sobreira"></div>`;
}

// ---- Slide 1: CAPA ----
function slideCapa(fotoUri, medalhaoUri) {
  return baseEscuro(`
    <div class="cartao-foto" style="left:0;top:0;width:${P.LARGURA}px;height:${P.ALTURA}px;border-radius:0;box-shadow:none;">
      <img src="${fotoUri}" alt="" style="object-position:50% 38%;">
    </div>
    <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(12,8,5,0.95) 0%, rgba(12,8,5,0.6) 36%, rgba(12,8,5,0.05) 58%, transparent 72%), linear-gradient(to bottom, rgba(10,5,2,0.5) 0%, transparent 260px);"></div>
    <div style="position:absolute; left:${P.MARGEM_SEGURA}px; right:${P.MARGEM_SEGURA}px; bottom:110px; text-align:center;">
      <p class="eyebrow">Vasos Raku</p>
      <h1 class="titulo" style="font-size:92px; line-height:1.04; text-shadow:0 0 30px rgba(201,122,74,0.4);">Fogo, fumaça<br>e um brilho só seu</h1>
      <p style="margin-top:20px; font-size:28px; color:${COBRE_CLARO};">3 vasos, cada queima diferente da outra</p>
    </div>
    <div style="position:absolute; left:${P.LARGURA - P.MARGEM_SEGURA - 116}px; top:${P.ALTURA - P.MARGEM_SEGURA - 116}px; z-index:4;">${medalhaoLogo(medalhaoUri, 116)}</div>`, '');
}

// ---- Slides 2-4: explicação da queima (badge numerado + ícone + texto) ----
function slideExplicacao(numero, icone, titulo, texto, medalhaoUri) {
  return baseEscuro(`
    <div style="position:absolute; left:50%; top:${P.MARGEM_SEGURA + 40}px; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; gap:30px;">
      <div class="badge-numero"><span>${numero}</span></div>
      <div style="width:120px;height:120px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(201,122,74,0.12);border:2px solid ${COBRE};">${iconeRaku(icone, 56, COBRE_CLARO)}</div>
    </div>
    <div style="position:absolute; left:${P.MARGEM_SEGURA + 60}px; right:${P.MARGEM_SEGURA + 60}px; top:560px; text-align:center;">
      <h2 class="titulo" style="font-size:56px; line-height:1.14; margin-bottom:28px;">${P.escaparHtml(titulo)}</h2>
      <p style="font-family:'Jost', sans-serif; font-size:32px; line-height:1.5; color:${CREME}; opacity:0.92;">${P.escaparHtml(texto)}</p>
    </div>
    <div style="position:absolute; left:${P.LARGURA - P.MARGEM_SEGURA - 116}px; top:${P.ALTURA - P.MARGEM_SEGURA - 116}px; z-index:4;">${medalhaoLogo(medalhaoUri, 116)}</div>`, '');
}

// ---- Slides 5-7: 1 por vaso (foto grande + etiqueta de chamada 3D) ----
// Antes: pílula com o nome + uma linha de descrição SOLTA embaixo (o
// Fabrício pediu pra acabar com texto solto sob as fotos, 2026-12-06).
// A descrição técnica de cada queima continua na legenda do post.
function slideVaso(fotoUri, nome, frase, medalhaoUri) {
  return baseEscuro(`
    <div class="cartao-foto" style="position:absolute; left:${P.MARGEM_SEGURA}px; top:${P.MARGEM_SEGURA}px; width:${P.LARGURA - 2 * P.MARGEM_SEGURA}px; height:${P.ALTURA - P.MARGEM_SEGURA - 210}px;"><img src="${fotoUri}" alt="" style="object-position:50% 38%;"></div>
    <div style="position:absolute; left:0; right:0; top:${P.ALTURA - 210 - 44}px; display:flex; justify-content:center; z-index:3;">${T.etiquetaChamadaHtml(nome, frase)}</div>
    <div style="position:absolute; left:${P.LARGURA - P.MARGEM_SEGURA - 116 - 24}px; top:${P.MARGEM_SEGURA + 24}px; z-index:4;">${medalhaoLogo(medalhaoUri, 116)}</div>`, T.cssEtiquetaChamada());
}

// ---- Slide 8: KIT dos 3 ----
function slideKit(fotoKit, medalhaoUri) {
  return baseEscuro(`
    <div style="position:absolute; left:${P.MARGEM_SEGURA}px; right:${P.MARGEM_SEGURA}px; top:${P.MARGEM_SEGURA + 10}px; text-align:center;">
      <p class="eyebrow">Os 3 juntos</p>
      <h2 class="titulo" style="font-size:58px;">Kit dos 3 Vasos Raku</h2>
    </div>
    <div class="cartao-foto" style="left:${(P.LARGURA - 780) / 2}px; top:440px; width:780px; height:760px;"><img src="${fotoKit}" alt="" style="object-position:50% 40%;"></div>
    <div style="position:absolute; left:${P.LARGURA - P.MARGEM_SEGURA - 116}px; top:${P.ALTURA - P.MARGEM_SEGURA - 116}px; z-index:4;">${medalhaoLogo(medalhaoUri, 116)}</div>`, '');
}

// ---- Slide 9: CHAMADA FINAL ----
// v2 (achado na conferência visual): a 1ª versão empilhava cada bloco
// com "bottom:Npx" calculado à mão — o arroba e a faixa de confiança
// colidiam (contas de margem erradas). Trocado pra 1 contêiner flex só
// (mesma técnica de slideVaso, que já funcionava bem) — o navegador
// distribui o espaço sozinho, sem risco de sobrepor.
function slideChamada(rostoUri, medalhaoUri) {
  return baseEscuro(`
    <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:40px; padding:160px ${P.MARGEM_SEGURA}px; text-align:center;">
      <div>
        <p class="eyebrow">Peça única, nascida do fogo</p>
        <h1 class="titulo" style="font-size:76px; line-height:1.1; text-shadow:0 0 30px rgba(201,122,74,0.4);">Leve um pouco<br>de fogo pra casa</h1>
        <p style="margin-top:16px; font-size:30px; color:${COBRE_CLARO};">Nenhuma queima Raku se repete</p>
      </div>
      <div class="rosto-raku" style="width:160px;height:160px;"><img src="${rostoUri}" alt="Anasor Sobreira" style="width:${160 / 560 * 1195}px;height:${160 / 560 * 896}px;left:${-280 * (160 / 560)}px;top:${-290 * (160 / 560)}px;"></div>
      <div class="botao-gummy"><span>Link na bio</span></div>
      <p style="font-family:'Jost', sans-serif; font-weight:500; font-size:28px; color:${COBRE_CLARO}; display:flex; align-items:center; gap:10px;">${P.svgCoracao(22, COBRE_CLARO)} @anasor.ceramica</p>
      <div class="confianca-raku">
        <div class="confianca-raku__item"><span class="confianca-raku__medalhao">${P.svgIcone('truck', 34, '#1A0F08')}</span><span class="confianca-raku__texto">Frete grátis</span></div>
        <div class="confianca-raku__item"><span class="confianca-raku__medalhao">${P.svgIcone('gem', 34, '#1A0F08')}</span><span class="confianca-raku__texto">Peça única</span></div>
        <div class="confianca-raku__item"><span class="confianca-raku__medalhao">${P.svgIcone('shield-check', 34, '#1A0F08')}</span><span class="confianca-raku__texto">Compra segura</span></div>
      </div>
    </div>
    <div style="position:absolute; left:${P.LARGURA - P.MARGEM_SEGURA - 116}px; top:${P.ALTURA - P.MARGEM_SEGURA - 116}px; z-index:4; opacity:0;">${medalhaoLogo(medalhaoUri, 116)}</div>`, '');
  // medalhão da logo fica invisível (opacity:0) neste slide só — o rosto da
  // Anasor já assina a chamada final (mesmo critério do tema "noite
  // dourada": 1 medalhão GRANDE central substitui o pequeno de canto).
}

const DESCRICOES = {
  56: 'Tons de terra queimada e preto fosco — cada mancha nasceu do próprio fogo.',
  57: 'Brilho metálico esverdeado em nuvens — efeito que nunca sai igual duas vezes.',
  58: 'Preto fosco profundo, com a superfície lavrada pela própria queima.',
};

const LEGENDA_TEXTO = `🔥 **Queima Raku** 🖤
_Fogo, fumaça e um brilho que nenhuma peça repete._

A queima Raku é diferente de qualquer outra do ateliê: a peça sai do forno ainda em brasa, incandescente, e vai direto pra um recipiente com serragem ou papel — que pega fogo com o calor dela mesma. A fumaça e a redução de oxigênio ali dentro são o que craquelam o esmalte e criam aqueles reflexos metálicos. Por isso cada vaso Raku nasce diferente do outro: ninguém controla exatamente onde a fumaça vai pegar.

São 3 vasos nesta fornada:
🔥 **Vaso Raku Terra Firme** — tons de terra queimada e preto fosco
🔥 **Vaso Raku Bruma Esmeralda** — brilho metálico esverdeado em nuvens
🔥 **Vaso Raku Noite Lavrada** — preto fosco profundo, superfície lavrada pela queima

Também dá pra levar os 3 juntos no **Kit dos 3 Vasos Raku**, mais em conta do que comprar separado.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🖤 Valores e compra no **link da bio**

📩 Dúvida sobre a técnica ou quer saber mais? Chama no direct.`;
const LEGENDA_HASHTAGS = '#queimaraku #raku #ceramicaartesanal #vasodecorativo #pecaunica #artesanatobrasileiro #ceramicaraku #feitoamao #decoracaodesala #vasoceramico';

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });

  const produtos = P.carregarProdutos();
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));

  const vasos = IDS_VASOS.map((id) => produtos.find((p) => p.id === id));
  const kit = produtos.find((p) => p.id === ID_KIT);
  const faltando = [...IDS_VASOS, ID_KIT].filter((id) => !produtos.find((p) => p.id === id));
  if (faltando.length) throw new Error(`id(s) de Raku não encontrados em produtos.js: ${faltando.join(',')}`);

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    // Assinatura sem fundo branco: mesma técnica de corte por luminância
    // usada no tema "noite dourada" dos Anjos de Luz (reaproveitada aqui
    // via gerar-carrossel-historia.js, que já exporta a função pronta).
    const { removerFundoBranco } = require('./gerar-carrossel-historia.js');
    const assinaturaJpgUri = P.dataUri(path.resolve(P.RAIZ, '..', 'site-mae', 'Marca Anasor Sobreira.jpeg'));
    const medalhaoUri = await removerFundoBranco(pagina, assinaturaJpgUri);

    const slides = [];
    const salvar = async (html, descricao, alt) => {
      const arquivo = `${slides.length + 1}.png`;
      await P.renderizar(pagina, html, path.join(SAIDA, arquivo));
      slides.push({ arquivo, descricao, alt });
    };

    const fotoCapa = P.dataUri(path.join(P.RAIZ, vasos[2].imagem)); // Noite Lavrada: mais dramático em close
    await salvar(slideCapa(fotoCapa, medalhaoUri), 'capa: Vaso Raku Noite Lavrada em close, tema escuro "fumaça e cobre"', 'Fogo, fumaça e um brilho só seu — Vasos Raku da Anasor Sobreira');

    await salvar(
      slideExplicacao(1, 'chama', 'Sai do forno em brasa', 'A peça sai do forno de cerâmica ainda incandescente, em brasa viva.', medalhaoUri),
      'explicação 1/3: a peça sai do forno em brasa', 'Etapa 1 da queima Raku: a peça sai do forno ainda em brasa'
    );
    await salvar(
      slideExplicacao(2, 'fumaca', 'Vai pro balde de fumaça', 'Ainda quente, a peça vai pra um recipiente com serragem ou papel — que pega fogo com o calor dela mesma.', medalhaoUri),
      'explicação 2/3: vai pro balde com serragem/papel', 'Etapa 2 da queima Raku: a peça quente vai para um recipiente com serragem ou papel'
    );
    await salvar(
      slideExplicacao(3, 'sparkles', 'Nasce o efeito único', 'A fumaça e a falta de oxigênio craquelam o esmalte e criam reflexos metálicos — por isso nenhum vaso Raku sai igual ao outro.', medalhaoUri),
      'explicação 3/3: a fumaça craquela o esmalte e cria o brilho metálico', 'Etapa 3 da queima Raku: a fumaça cria o craquelado e o brilho metálico'
    );

    for (const [i, vaso] of vasos.entries()) {
      const foto = P.dataUri(path.join(P.RAIZ, vaso.imagem));
      // total = vasos + 1: o slide do kit vem depois, então nenhum vaso
      // recebe o "Garanta a sua" (ele fica pra chamada final).
      await salvar(
        slideVaso(foto, P.nomeCurto(vaso.nome), T.fraseEtiqueta(i, vasos.length + 1), medalhaoUri),
        `foto do ${vaso.nome}`,
        `${vaso.nome}, vaso de cerâmica queimado pela técnica Raku, peça única da Anasor Sobreira`
      );
    }

    const fotoKit = P.dataUri(path.join(P.RAIZ, kit.imagem));
    await salvar(slideKit(fotoKit, medalhaoUri), 'foto do Kit dos 3 Vasos Raku', 'Kit dos 3 Vasos Raku — Terra Firme, Bruma Esmeralda e Noite Lavrada juntos, Anasor Sobreira');

    await salvar(slideChamada(rostoUri, medalhaoUri), '"Leve um pouco de fogo pra casa" / Link na bio', 'Leve um pouco de fogo pra casa — @anasor.ceramica, link na bio');

    const corpoFormatado = formatarLegenda(LEGENDA_TEXTO);
    fs.writeFileSync(path.join(SAIDA, 'legenda.txt'), `${corpoFormatado}\n\n${LEGENDA_HASHTAGS}`, 'utf8');
    fs.writeFileSync(path.join(SAIDA, 'alt-text.txt'), slides.map((s, i) => `Slide ${i + 1} (${s.arquivo}): ${s.alt}`).join('\n'), 'utf8');

    const previewUris = slides.map((s) => P.dataUri(path.join(SAIDA, s.arquivo)));
    const ESCALA = 240;
    const alturaPreview = Math.round(ESCALA * P.ALTURA / P.LARGURA);
    const htmlPreview = `<!doctype html><html><head><style>*{margin:0;box-sizing:border-box;}body{width:${ESCALA * slides.length}px;height:${alturaPreview}px;display:flex;background:#111;}img{width:${ESCALA}px;height:${alturaPreview}px;object-fit:cover;border-right:2px solid #000;}</style></head><body>${previewUris.map((u) => `<img src="${u}">`).join('')}</body></html>`;
    await pagina.setViewportSize({ width: ESCALA * slides.length, height: alturaPreview });
    await pagina.setContent(htmlPreview, { waitUntil: 'networkidle' });
    await pagina.screenshot({ path: path.join(SAIDA, '_preview.png') });

    // Cópia pra pasta fixa de postagem (mesmo motivo de gerar-carrossel-pizza.js).
    const SAIDA_FIXA = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'POSTS', '003-vasos-raku');
    if (fs.existsSync(SAIDA_FIXA)) {
      for (const sl of slides) fs.copyFileSync(path.join(SAIDA, sl.arquivo), path.join(SAIDA_FIXA, sl.arquivo));
      for (const extra of ['legenda.txt', 'alt-text.txt', '_preview.png']) fs.copyFileSync(path.join(SAIDA, extra), path.join(SAIDA_FIXA, extra));
    }
    console.log(`OK: ${slides.length} slides em ${SAIDA}`);
  } finally {
    await navegador.close();
  }
}

main().catch((erro) => { console.error(erro); process.exit(1); });
