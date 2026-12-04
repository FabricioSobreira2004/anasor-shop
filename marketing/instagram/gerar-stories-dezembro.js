#!/usr/bin/env node
// ============================================================
// 30 Stories de dezembro/2026 (pedido explícito do Fabrício, modo
// autônomo) — 6 sequências de 5 stories, cada uma sobre 1-2 peças,
// alternando tema claro ("Hora da Pizza", creme/terracota) e escuro
// ("fumaça e cobre", o favorito do Fabrício — ver tema-escuro-
// dezembro.js). Nenhuma peça se repete entre sequências diferentes
// (regra pedida) e nenhuma destas 6 peças/duplas já tem post dedicado
// (ver POSTS\_CONTROLE.txt) nem aparece nos 6 posts novos desta mesma
// rodada (gerar-posts-dezembro.js) — maximiza peças diferentes
// mostradas no mês.
//
// Estrutura de cada sequência (pedida): 1 gancho, 2-3 detalhe/ângulo,
// 4 interação (espaço reservado + rótulo do sticker a colar: enquete/
// caixinha/quiz, girando nessa ordem a cada sequência), 5 chamada final
// (espaço reservado pro sticker de LINK). Área seminal 250px topo /
// 300px base (mesma da rodada da pizza).
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-stories-dezembro.js
//
// Saída: E:\projetos\site-mae\INSTAGRAM\STORIES\, continuando a
// numeração a partir de 006 (001-005 já são os stories da pizza, ver
// organizar-pastas-dezembro.js). Acrescenta ao _CONTROLE.txt existente.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const T = require('./tema-escuro-dezembro.js');
const { removerFundoBranco } = require('./gerar-carrossel-historia.js');
const { renderizarVerificado } = require('./verificar-logo-texto.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'STORIES');
const CONTROLE = path.join(SAIDA, '_CONTROLE.txt');
const FOTOS = path.resolve(P.RAIZ, '..', 'site-mae', 'fotos-2026-11-24');

const LARGURA = 1080;
const ALTURA = 1920;
const TOPO = 250;
const BASE = 300;
const PRIMEIRO_NUMERO = 6; // 001-005 já existem (stories da pizza)

// ============================================================
// ZONA DA LOGO (correção 2026-12-04, pedido explícito do Fabrício):
// achado real da leva anterior — o badge da logo era inserido (via
// P.marcaDaguaHtml(...,true) ou embutido no fim de um flex) DENTRO de
// outra <div> já position:absolute (o bloco de texto do gancho, o
// "chip-topo" da interação). CSS ancora um elemento position:absolute
// no ANCESTRAL POSICIONADO mais próximo — não necessariamente a tela
// inteira — então o badge "right:72/bottom:72" acabava relativo ao
// BLOCO DE TEXTO, caindo em cima das últimas linhas (gancho) ou fora de
// enquadramento (interação, bloco de 0x0). Ver stories 011 e 014 da
// leva anterior, 1080×1920, onde isso é visível.
//
// Correção: 1 zona FIXA, em pixels da TELA INTEIRA (nunca aninhada
// dentro de outra div posicionada), igual nos 5 formatos de story da
// mesma sequência — mesmo canto já usado (e já correto) no detalhe/
// na pizza: superior direito, a 28px da margem seguro de 64px, logo
// abaixo da área segura de topo (250px). Nenhum texto pode entrar
// nela (verificado por verificar-logo-texto.js).
const LOGO_TAM = 110;
const LOGO_MARGEM = 28;
const LOGO_X = LARGURA - 64 - LOGO_MARGEM - LOGO_TAM; // 878
const LOGO_Y = TOPO + LOGO_MARGEM; // 278

function badgeLogoClaro(logoUri) {
  return `<div class="badge-logo-claro" style="position:absolute; left:${LOGO_X}px; top:${LOGO_Y}px; width:${LOGO_TAM}px; height:${LOGO_TAM}px; z-index:5; border-radius:50%; background:rgba(251,246,239,0.97); display:flex; align-items:center; justify-content:center; padding:15px; box-shadow:0 2px 0 rgba(255,255,255,0.5) inset, 0 8px 20px rgba(62,46,34,0.3);">
    <img src="${logoUri}" alt="Anasor Sobreira" style="width:100%; height:100%; object-fit:contain;"></div>`;
}
function badgeLogoEscuro(medalhaoUri) {
  return `<div class="badge-logo-escuro" style="position:absolute; left:${LOGO_X}px; top:${LOGO_Y}px; z-index:5;">${T.medalhaoLogoEscuro(medalhaoUri, LOGO_TAM)}</div>`;
}

// ============================================================
// Templates CLAROS (creme/terracota, estilo "Hora da Pizza") — reaproveita
// P.baseHtml/P.marcaDaguaHtml/P.rostoAnasorHtml, só com corpo/CSS próprios
// de cada formato de story (gancho, colagem, detalhe, interação, chamada).
// ============================================================
function storyGanchoClaro(v, fotoUri, posicao, eyebrow, titulo, sub, logoUri) {
  return P.baseHtml(v, `
    <img class="foto" src="${fotoUri}" alt="" style="object-position:${posicao};">
    <div class="véu"></div>
    <div class="bloco">
      <p class="eyebrow">${P.escaparHtml(eyebrow)}</p>
      <h1 id="titulo">${titulo}</h1>
      <p class="sub">${P.escaparHtml(sub)}</p>
    </div>
    ${badgeLogoClaro(logoUri)}`, `
    .foto { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .véu { position: absolute; inset: 0; background: linear-gradient(to top, rgba(62,46,34,0.88) 0%, rgba(62,46,34,0.32) 45%, transparent 70%); }
    .bloco { position: absolute; left: 0; right: 0; bottom: ${BASE}px; padding: 0 64px; text-align: center; color: #FFF8EE; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 30px; letter-spacing: 0.08em; text-transform: uppercase; color: #F2D9B8; margin-bottom: 10px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 88px; line-height: 1.06; text-shadow: 0 4px 20px rgba(0,0,0,0.4); }
    .sub { margin-top: 20px; font-size: 32px; }`, ALTURA);
}

function storyColagemClaro(v, foto1Uri, foto2Uri, titulo, legenda, logoUri) {
  return P.baseHtml(v, `
    <main class="colagem">
      <h1 id="titulo">${titulo}</h1>
      <div class="par">
        <div class="moldura"><img src="${foto1Uri}" alt=""></div>
        <div class="moldura moldura--b"><img src="${foto2Uri}" alt=""></div>
      </div>
      <p class="legenda">${P.escaparHtml(legenda)}</p>
    </main>
    ${badgeLogoClaro(logoUri)}`, `
    body { background-image: ${v.monograma}, ${v.grao}; background-size: 220px, 140px; }
    .colagem { position: absolute; top: ${TOPO}px; bottom: ${BASE}px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 36px; padding: 0 56px; text-align: center; }
    .colagem h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 58px; color: ${v.texto}; line-height: 1.12; }
    .par { display: flex; gap: 26px; }
    .moldura { width: 440px; height: 440px; border-radius: 30px; overflow: hidden; box-shadow: 0 0 0 7px ${v.fundo}, 0 0 0 10px ${v.destaque}, 0 20px 40px rgba(62,46,34,0.3); }
    .moldura--b { transform: translateY(26px); }
    .moldura img { width: 100%; height: 100%; object-fit: cover; }
    .legenda { font-family: 'Jost', sans-serif; font-size: 30px; color: ${v.destaque}; max-width: 760px; }`, ALTURA);
}

function storyDetalheClaro(v, fotoUri, posicao, titulo, legenda, logoUri) {
  return P.baseHtml(v, `
    <main class="detalhe">
      <div class="moldura"><img src="${fotoUri}" alt="" style="object-position:${posicao};"></div>
      <div class="texto">
        <h1 id="titulo">${P.escaparHtml(titulo)}</h1>
        <p>${P.escaparHtml(legenda)}</p>
      </div>
    </main>
    ${badgeLogoClaro(logoUri)}`, `
    .detalhe { position: absolute; top: ${TOPO}px; bottom: ${BASE}px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; padding: 0 64px; }
    .moldura { position: relative; width: 100%; max-width: 860px; flex: 1 1 auto; min-height: 0; border-radius: 32px; overflow: hidden; box-shadow: 0 0 0 10px ${v.fundo}, 0 0 0 14px ${v.destaque}, 0 36px 70px rgba(62,46,34,0.32); }
    .moldura img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .texto { flex: 0 0 auto; text-align: center; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 62px; color: ${v.texto}; line-height: 1.1; }
    .texto p { margin-top: 16px; font-size: 30px; color: ${v.destaque}; }`, ALTURA);
}

function storyInteracaoClaro(v, fotoUri, posicao, rotulo, pergunta, logoUri) {
  return P.baseHtml(v, `
    <img class="foto" src="${fotoUri}" alt="" style="object-position:${posicao};">
    <div class="véu"></div>
    <div class="placeholder">
      <p class="rotulo">${P.escaparHtml(rotulo)}</p>
      <p class="pergunta">${P.escaparHtml(pergunta)}</p>
    </div>
    ${badgeLogoClaro(logoUri)}`, `
    .foto { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .véu { position: absolute; inset: 0; background: rgba(62,46,34,0.6); }
    .placeholder { position: absolute; left: 100px; right: 100px; top: 50%; transform: translateY(-50%); border: 3px dashed #FFF4E4; border-radius: 28px; background: rgba(255,255,255,0.1); padding: 60px 40px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .rotulo { font-family: 'Jost', sans-serif; font-weight: 600; font-size: 26px; letter-spacing: 0.12em; text-transform: uppercase; color: #FFE7C2; }
    .pergunta { font-family: 'Fraunces', serif; font-style: italic; font-size: 38px; color: #FFF8EE; text-align: center; line-height: 1.25; }`, ALTURA);
}

function storyChamadaClaro(v, rostoUri, titulo, sub, logoUri) {
  return P.baseHtml(v, `
    <main class="final">
      ${P.rostoAnasorHtml(rostoUri, 150, '')}
      <h1 id="titulo">${titulo}</h1>
      <p class="sub">${P.escaparHtml(sub)}</p>
      <div class="link-placeholder"><span>↑ Cole aqui o sticker de LINK</span></div>
    </main>
    ${badgeLogoClaro(logoUri)}`, `
    body { background-image: ${v.monograma}, ${v.grao}; background-size: 220px, 140px; }
    .final { position: absolute; top: ${TOPO}px; bottom: ${BASE}px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 64px; gap: 14px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 66px; color: ${v.texto}; line-height: 1.14; margin-top: 24px; }
    .sub { font-size: 32px; color: ${v.destaque}; }
    .link-placeholder { margin-top: 44px; border: 3px dashed ${v.destaque}; border-radius: 999px; padding: 22px 44px; }
    .link-placeholder span { font-family: 'Jost', sans-serif; font-size: 26px; color: ${v.destaque}; }`, ALTURA);
}

// ============================================================
// Templates ESCUROS ("fumaça e cobre") — reaproveita T.baseEscuro /
// T.medalhaoLogoEscuro (tema-escuro-dezembro.js).
// ============================================================
function storyGanchoEscuro(fotoUri, posicao, eyebrow, titulo, sub, medalhaoUri) {
  return T.baseEscuro(LARGURA, ALTURA, `
    <div class="cartao-foto" style="left:0;top:0;width:${LARGURA}px;height:${ALTURA}px;border-radius:0;box-shadow:none;">
      <img src="${fotoUri}" alt="" style="object-position:${posicao};">
    </div>
    <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(12,8,5,0.92) 0%, rgba(12,8,5,0.45) 45%, transparent 70%);"></div>
    <div style="position:absolute; left:64px; right:64px; bottom:${BASE}px; text-align:center;">
      <p class="eyebrow">${P.escaparHtml(eyebrow)}</p>
      <h1 id="titulo" class="titulo" style="font-size:84px; line-height:1.06; text-shadow:0 0 30px rgba(201,122,74,0.4);">${titulo}</h1>
      <p style="margin-top:18px; font-size:32px; color:${T.COBRE_CLARO};">${P.escaparHtml(sub)}</p>
    </div>
    ${badgeLogoEscuro(medalhaoUri)}`, '');
}

function storyColagemEscuro(foto1Uri, foto2Uri, titulo, legenda, medalhaoUri) {
  return T.baseEscuro(LARGURA, ALTURA, `
    <div style="position:absolute; top:${TOPO}px; bottom:${BASE}px; left:0; right:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:36px; padding:0 56px; text-align:center;">
      <h2 id="titulo" class="titulo" style="font-size:54px; line-height:1.12;">${titulo}</h2>
      <div style="display:flex; gap:26px;">
        <div class="cartao-foto" style="position:relative; width:440px; height:440px;"><img src="${foto1Uri}" alt=""></div>
        <div class="cartao-foto" style="position:relative; width:440px; height:440px; transform:translateY(26px);"><img src="${foto2Uri}" alt=""></div>
      </div>
      <p style="font-family:'Jost', sans-serif; font-size:30px; color:${T.COBRE_CLARO}; max-width:760px;">${P.escaparHtml(legenda)}</p>
    </div>
    ${badgeLogoEscuro(medalhaoUri)}`, '');
}

function storyDetalheEscuro(fotoUri, posicao, titulo, legenda, medalhaoUri) {
  return T.baseEscuro(LARGURA, ALTURA, `
    <div style="position:absolute; top:${TOPO}px; bottom:${BASE}px; left:0; right:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:40px; padding:0 64px;">
      <div class="cartao-foto" style="position:relative; width:100%; max-width:860px; flex:1 1 auto; min-height:0;">
        <img src="${fotoUri}" alt="" style="object-position:${posicao};">
      </div>
      <div style="flex:0 0 auto; text-align:center;">
        <h2 id="titulo" class="titulo" style="font-size:58px; line-height:1.1;">${P.escaparHtml(titulo)}</h2>
        <p style="margin-top:16px; font-size:30px; color:${T.COBRE_CLARO};">${P.escaparHtml(legenda)}</p>
      </div>
    </div>
    ${badgeLogoEscuro(medalhaoUri)}`, '');
}

function storyInteracaoEscuro(fotoUri, posicao, rotulo, pergunta, medalhaoUri) {
  return T.baseEscuro(LARGURA, ALTURA, `
    <div class="cartao-foto" style="left:0;top:0;width:${LARGURA}px;height:${ALTURA}px;border-radius:0;box-shadow:none;"><img src="${fotoUri}" alt="" style="object-position:${posicao};"></div>
    <div style="position:absolute; inset:0; background:rgba(12,8,5,0.68);"></div>
    <div class="placeholder-sticker" style="position:absolute; left:100px; right:100px; top:50%; transform:translateY(-50%); padding:60px 40px;">
      <p class="rotulo">${P.escaparHtml(rotulo)}</p>
      <p class="pergunta">${P.escaparHtml(pergunta)}</p>
    </div>
    ${badgeLogoEscuro(medalhaoUri)}`, '');
}

function storyChamadaEscuro(rostoUri, titulo, sub, medalhaoUri) {
  return T.baseEscuro(LARGURA, ALTURA, `
    <div style="position:absolute; top:${TOPO}px; bottom:${BASE}px; left:0; right:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:0 64px; gap:16px;">
      <div class="rosto-escuro" style="width:150px;height:150px;"><img src="${rostoUri}" alt="Anasor Sobreira" style="width:${150 / 560 * 1195}px;height:${150 / 560 * 896}px;left:${-280 * (150 / 560)}px;top:${-290 * (150 / 560)}px;"></div>
      <h1 id="titulo" class="titulo" style="font-size:66px; line-height:1.14; margin-top:20px; text-shadow:0 0 24px rgba(201,122,74,0.35);">${titulo}</h1>
      <p style="font-size:32px; color:${T.COBRE_CLARO};">${P.escaparHtml(sub)}</p>
      <div class="placeholder-sticker" style="margin-top:36px; padding:22px 44px; border-radius:999px;">
        <p class="rotulo" style="margin:0;">↑ Cole aqui o sticker de LINK</p>
      </div>
    </div>
    ${badgeLogoEscuro(medalhaoUri)}`, '');
}

// ============================================================
// As 6 sequências (ids e fotos de js/produtos.js + fotos-2026-11-24)
// ============================================================
const SEQUENCIAS = [
  {
    dia: 1, tema: 'escuro', titulo: 'Vasos Raku', ids: [57],
    sticker: { tipo: 'ENQUETE', pergunta: 'Qual brilho você prefere?' },
    fotos: {
      gancho: path.join(FOTOS, 'vasos-raku', 'raku-verde-1.jpg'),
      colagem1: 'produto:57:0', colagem2: path.join(FOTOS, 'vasos-raku', 'raku-verde-3.jpg'),
      detalhe: path.join(FOTOS, 'vasos-raku', 'trio-raku-1.jpg'),
      interacao: path.join(FOTOS, 'vasos-raku', 'raku-verde-5.jpg'),
    },
    textos: {
      eyebrowGancho: 'Vasos Raku', tituloGancho: 'Nenhum brilho<br>se repete 🔥', subGancho: 'Fogo, fumaça e um efeito que é só seu',
      tituloColagem: 'Metálico, em nuvens de fumaça', legendaColagem: 'A queima Raku craquela o esmalte e cria reflexos que nunca saem iguais',
      tituloDetalhe: 'Cada peça, uma queima só sua', legendaDetalhe: 'Os 3 vasos saem do mesmo forno — nenhum repete o desenho do outro',
      tituloChamada: 'Leve um pouco<br>de fogo pra casa', subChamada: 'Vasos Raku · peça única',
    },
  },
  {
    dia: 1, tema: 'claro', titulo: 'Canecas Artísticas', ids: [31, 30],
    sticker: { tipo: 'CAIXINHA DE PERGUNTAS', pergunta: 'Que frase iria na SUA caneca?' },
    fotos: {
      gancho: 'produto:31:0', colagem1: 'produto:31:0', colagem2: 'produto:30:0',
      detalhe: 'produto:30:1', interacao: 'produto:31:2',
    },
    textos: {
      eyebrow: 'Canecas Artísticas', tituloGancho: 'Pra começar o dia<br>com charme ☕', subGancho: 'Cada caneca, um jardim esculpido à mão',
      tituloColagem: 'Dois jardins diferentes', legendaColagem: 'Rosas champagne de um lado, um passarinho no galho do outro',
      tituloDetalhe: 'Um passarinho na própria alça', legendaDetalhe: 'A alça vira galho — a peça inteira é uma pequena cena de jardim',
      tituloChamada: 'Sua próxima xícara<br>favorita', subChamada: 'Canecas Artísticas · peça única',
    },
  },
  {
    dia: 2, tema: 'escuro', titulo: 'Anjos de Luz', ids: [53, 54],
    sticker: { tipo: 'QUIZ', pergunta: 'Pra qual ocasião: Batizado 👼 ou Primeira Eucaristia 🤍?' },
    fotos: {
      gancho: path.join(FOTOS, 'anjos', '4-esmaltados', 'tres-modelos-1.jpg'),
      colagem1: 'produto:53:0', colagem2: 'produto:54:0',
      detalhe: path.join(FOTOS, 'anjos', '5-embalagem', 'embalagem-2.jpg'),
      interacao: path.join(FOTOS, 'anjos', '4-esmaltados', 'anjo-cone-4.jpg'),
    },
    textos: {
      eyebrowGancho: 'Anjos de Luz', tituloGancho: 'Uma luz<br>pra guardar', subGancho: 'Modelados à mão, um a um',
      tituloColagem: '2 tamanhos, o mesmo cuidado', legendaColagem: 'Grande ou médio — o mesmo anjo modelado à mão',
      tituloDetalhe: 'Prontinho pra virar lembrancinha', legendaDetalhe: 'Batizado, Primeira Eucaristia ou aquele presente de Natal',
      tituloChamada: 'Uma lembrança<br>que vira presente', subChamada: 'Anjos de Luz · Batizado, Eucaristia e Natal',
    },
  },
  {
    dia: 2, tema: 'claro', titulo: 'Mesa Posta', ids: [13, 3],
    sticker: { tipo: 'ENQUETE', pergunta: 'Qual te conquistou: Asas do Paraíso ou Cerejeira Coral?' },
    fotos: {
      gancho: 'produto:13:0', colagem1: 'produto:13:0', colagem2: 'produto:3:0',
      detalhe: 'produto:3:2', interacao: 'produto:13:3',
    },
    textos: {
      eyebrow: 'Mesa Posta', tituloGancho: 'A mesa fica bonita<br>antes mesmo da comida', subGancho: 'Travessa e prato, pintados à mão',
      tituloColagem: 'Lado a lado na mesa', legendaColagem: 'Aves-do-paraíso numa travessa, flor de cerejeira num prato',
      tituloDetalhe: 'Traço fino, tudo à mão', legendaDetalhe: 'Pintura em estilo aquarela sobre esmalte creme',
      tituloChamada: 'Monte a sua<br>mesa posta', subChamada: 'Travessas e Pratos Artísticos · peça única',
    },
  },
  {
    dia: 3, tema: 'escuro', titulo: 'Vasos Escultóricos', ids: [60, 45],
    sticker: { tipo: 'CAIXINHA DE PERGUNTAS', pergunta: 'Me conta: pra que canto da casa iria esse vaso?' },
    fotos: {
      gancho: path.join(FOTOS, 'vaso-vestido', 'vaso-vestido-5.jpg'),
      colagem1: path.join(FOTOS, 'vaso-vestido', 'vaso-vestido-2.jpg'), colagem2: path.join(FOTOS, 'vaso-vestido', 'vaso-vestido-8.jpg'),
      detalhe: 'produto:45:0',
      interacao: path.join(FOTOS, 'vaso-vestido', 'vaso-vestido-10.jpg'),
    },
    textos: {
      eyebrowGancho: 'Vasos Escultóricos', tituloGancho: 'Um vestido que<br>nunca sai de moda', subGancho: 'Renda impressa à mão, na argila ainda mole',
      tituloColagem: 'Cada prega, modelada à mão', legendaColagem: 'A silhueta evasê de uma saia rodada, virou vaso',
      tituloDetalhe: 'E pro lado mais ousado', legendaDetalhe: 'Alças em elo esculpidas à mão, esmalte preto brilhante',
      tituloChamada: 'Peça única,<br>assinada', subChamada: 'Vasos Escultóricos · peça única',
    },
  },
  {
    dia: 3, tema: 'claro', titulo: 'Potinho e Kit', ids: [61, 34],
    sticker: { tipo: 'QUIZ', pergunta: 'Doces, temperos ou bijuteria — pra que você usaria?' },
    fotos: {
      gancho: path.join(FOTOS, 'potinho-azul', 'potinho-azul-1.jpg'),
      colagem1: 'produto:61:0', colagem2: 'produto:34:0',
      detalhe: 'produto:34:1', interacao: 'produto:61:0',
    },
    textos: {
      eyebrow: 'Potinho e Kit', tituloGancho: 'Pequeno, mas com<br>personalidade', subGancho: 'Esmalte reativo — cada potinho sai de um jeito',
      tituloColagem: 'Pra guardar os miminhos da casa', legendaColagem: 'Um potinho azul-marinho, um kit de 3 maçãs vermelhas',
      tituloDetalhe: 'Cabinho verde, muito charme', legendaDetalhe: 'Pra guardar doces, temperos ou bijuteria',
      tituloChamada: 'Combine os dois<br>na sua cozinha', subChamada: 'Potinhos e Kits · peça única',
    },
  },
];

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });

  const produtos = P.carregarProdutos();
  const v = P.lerVariaveisCss();
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));
  const assinaturaJpgUri = P.dataUri(path.resolve(P.RAIZ, '..', 'site-mae', 'Marca Anasor Sobreira.jpeg'));

  const resolverFoto = (ref) => {
    if (ref.startsWith('produto:')) {
      const [, idStr, indiceStr] = ref.split(':');
      const id = Number(idStr);
      const indice = Number(indiceStr);
      const produto = produtos.find((p) => p.id === id);
      if (!produto) throw new Error(`produto id ${id} não encontrado`);
      const arquivo = indice === 0 ? produto.imagem : (produto.imagensExtras || [])[indice - 1];
      if (!arquivo) throw new Error(`produto ${id} não tem imagem no índice ${indice}`);
      return P.dataUri(path.join(P.RAIZ, arquivo));
    }
    return P.dataUri(ref);
  };

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pagina, logoJpgUri);
    const medalhaoUri = await removerFundoBranco(pagina, assinaturaJpgUri);

    let numero = PRIMEIRO_NUMERO;
    const linhasControle = [];
    const relatorio = [];
    const salvar = async (html) => {
      const nome = String(numero).padStart(3, '0') + '.png';
      const medicao = await renderizarVerificado(pagina, html, path.join(SAIDA, nome), LARGURA, ALTURA);
      relatorio.push({ arquivo: nome, ok: medicao.colisoes.length === 0 && medicao.desalinhados.length === 0, medicao });
      numero += 1;
      return nome;
    };

    for (const [i, seq] of SEQUENCIAS.entries()) {
      const primeiro = numero;
      const t = seq.textos;

      if (seq.tema === 'escuro') {
        await salvar(storyGanchoEscuro(resolverFoto(seq.fotos.gancho), '50% 45%', t.eyebrowGancho, t.tituloGancho, t.subGancho, medalhaoUri));
        await salvar(storyColagemEscuro(resolverFoto(seq.fotos.colagem1), resolverFoto(seq.fotos.colagem2), t.tituloColagem, t.legendaColagem, medalhaoUri));
        await salvar(storyDetalheEscuro(resolverFoto(seq.fotos.detalhe), '50% 42%', t.tituloDetalhe, t.legendaDetalhe, medalhaoUri));
        await salvar(storyInteracaoEscuro(resolverFoto(seq.fotos.interacao), '50% 42%', seq.sticker.tipo, seq.sticker.pergunta, medalhaoUri));
        await salvar(storyChamadaEscuro(rostoUri, t.tituloChamada, t.subChamada, medalhaoUri));
      } else {
        await salvar(storyGanchoClaro(v, resolverFoto(seq.fotos.gancho), '50% 45%', t.eyebrow, t.tituloGancho, t.subGancho, logoUri));
        await salvar(storyColagemClaro(v, resolverFoto(seq.fotos.colagem1), resolverFoto(seq.fotos.colagem2), t.tituloColagem, t.legendaColagem, logoUri));
        await salvar(storyDetalheClaro(v, resolverFoto(seq.fotos.detalhe), '50% 42%', t.tituloDetalhe, t.legendaDetalhe, logoUri));
        await salvar(storyInteracaoClaro(v, resolverFoto(seq.fotos.interacao), '50% 42%', seq.sticker.tipo, seq.sticker.pergunta, logoUri));
        await salvar(storyChamadaClaro(v, rostoUri, t.tituloChamada, t.subChamada, logoUri));
      }

      const ultimo = numero - 1;
      linhasControle.push(
        `Dia ${seq.dia}: ${String(primeiro).padStart(3, '0')}–${String(ultimo).padStart(3, '0')} — ${seq.titulo} (${seq.tema}) — A POSTAR`,
        `  story ${String(primeiro + 3).padStart(3, '0')}: colar sticker de ${seq.sticker.tipo} — "${seq.sticker.pergunta}"`,
        `  story ${String(ultimo).padStart(3, '0')}: colar sticker de LINK (bio)`
      );
      console.log(`Dia ${seq.dia} (${seq.tema}): ${seq.titulo} -> ${String(primeiro).padStart(3, '0')}-${String(ultimo).padStart(3, '0')}`);
    }

    // ---- Contact sheet único (6 sequências x 5 = 30 imagens, em grade,
    // pra conferir estilo/legibilidade sem abrir cada PNG) ----
    const todos = [];
    for (let n = PRIMEIRO_NUMERO; n < numero; n += 1) todos.push(path.join(SAIDA, String(n).padStart(3, '0') + '.png'));
    const ESCALA = 150;
    const alturaMini = Math.round(ESCALA * ALTURA / LARGURA);
    const porLinha = 5;
    const linhas = Math.ceil(todos.length / porLinha);
    const htmlPreview = `<!doctype html><html><head><style>*{margin:0;box-sizing:border-box;}body{width:${ESCALA * porLinha}px;background:#111;display:grid;grid-template-columns:repeat(${porLinha},${ESCALA}px);}img{width:${ESCALA}px;height:${alturaMini}px;object-fit:cover;border:1px solid #000;}</style></head><body>${todos.map((f) => `<img src="${P.dataUri(f)}">`).join('')}</body></html>`;
    await pagina.setViewportSize({ width: ESCALA * porLinha, height: alturaMini * linhas });
    await pagina.setContent(htmlPreview, { waitUntil: 'networkidle' });
    await pagina.screenshot({ path: path.join(SAIDA, '_preview-dezembro.png') });

    // ---- Relatório de colisões (obrigatório, Parte 1) ----
    const falhas = relatorio.filter((r) => !r.ok);
    for (const r of relatorio) {
      console.log(`${r.arquivo}: ${r.ok ? 'OK' : `FALHOU (colisões: ${r.medicao.colisoes.length}, desalinhados: ${r.medicao.desalinhados.length})`}`);
    }
    fs.writeFileSync(path.join(SAIDA, '_relatorio-colisoes-dezembro.json'), JSON.stringify(relatorio, null, 2), 'utf8');
    if (falhas.length) {
      console.error(`\nATENÇÃO: ${falhas.length} story(ies) com colisão/desalinhamento — ver _relatorio-colisoes-dezembro.json`);
    }

    // ---- Atualiza o _CONTROLE.txt (substitui a seção desta rodada, em
    // vez de acrescentar de novo — este script pode rodar mais de uma
    // vez pra corrigir e regerar os MESMOS números). ----
    const controleAtual = fs.existsSync(CONTROLE) ? fs.readFileSync(CONTROLE, 'utf8') : '';
    const marcador = '--- Rodada dezembro/2026 (6 sequências, 30 stories) ---';
    const indiceMarcador = controleAtual.indexOf(marcador);
    const controleBase = (indiceMarcador === -1 ? controleAtual : controleAtual.slice(0, indiceMarcador)).replace(/\n+$/, '\n');
    const novaSecao = `\n${marcador}\n${linhasControle.join('\n')}\n`;
    fs.writeFileSync(CONTROLE, controleBase + novaSecao, 'utf8');

    console.log(`\nOK: ${numero - PRIMEIRO_NUMERO} stories novos (${String(PRIMEIRO_NUMERO).padStart(3, '0')}-${String(numero - 1).padStart(3, '0')}) em ${SAIDA}`);
  } finally {
    await navegador.close();
  }
}

main().catch((erro) => { console.error(erro); process.exit(1); });
