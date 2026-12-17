#!/usr/bin/env node
// ============================================================
// PACOTE NATALINO "Natal feito à mão" — 8 CARROSSÉIS DE FEED
// Pedido do Fabrício, 2026-12-06 (modo autônomo). Mesmo "Quadro de
// Natal" dos stories (natal-quadro.js), na geometria de feed 1080x1350,
// girando entre os 3 estilos (noite / creme / oliva).
//
// Regras: sem preço (R$); CTA "Valores e compra no link da bio";
// legenda.txt + alt-text.txt em cada pasta; hashtags SEM acento; sem
// foto real do rosto da Anasor (só a ilustração quem-somos.jpg); Anjos
// de Luz não são "peça única" (feitos em quantidade — CLAUDE.md).
// Só peças com disponivel !== false em js/produtos.js (o script confere
// e para se alguma tiver sido vendida desde que este roteiro foi escrito).
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-posts-natal.js            (os 8)
//   SO=011,014 node gerar-posts-natal.js (só alguns)
//
// Saída: E:\projetos\site-mae\INSTAGRAM\POSTS\011-... a 018-...
// (1.png..., _preview.png, legenda.txt, alt-text.txt) + seção NATAL do
// _CONTROLE.txt.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const N = require('./natal-quadro.js');
const S = require('./gerar-stories-natal.js');
const { removerFundoBranco } = require('./gerar-carrossel-historia.js');
const { renderizarVerificado } = require('./verificar-logo-texto.js');
const { formatarLegenda } = require('./formatar-legenda.js');

const SAIDA_RAIZ = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'POSTS');
const CONTROLE = path.join(SAIDA_RAIZ, '_CONTROLE.txt');
const W = 1080;
const H = 1350;
const M = 72; // margem segura do feed (mesma do resto do projeto)
const { cat, ext, nova, uri } = S;

const ESTRELA = (cor) => `<svg width="26" height="26" viewBox="0 0 24 24"><path d="M12 1.5l2.2 7.1H21l-5.6 4.2 2.1 7-5.5-4.3-5.5 4.3 2.1-7L3 8.6h6.8z" fill="${cor}"/></svg>`;

function pagina(ctx, corpo, glitter = 55) {
  // css() dos stories é reaproveitado inteiro (mesmos componentes); só a
  // geometria da página muda pro feed.
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,400..700;9..144,1,400..700&family=Jost:wght@400;500;600&display=block" rel="stylesheet">
<style>${S.css(ctx.tema)} html, body { width: ${W}px; height: ${H}px; } .chip-natal { top: ${M}px; }</style></head>
<body>${N.fundoTemaHtml(ctx.tema, W, H, ctx.semente)}${corpo}${N.glitterHtml(ctx.tema, W, H, ctx.semente, glitter)}</body></html>`;
}
function logo(ctx, tamanho = 116, x = W - M - 116, y = M) {
  const src = ctx.tema === 'creme' ? ctx.logoUri : ctx.medalhaoUri;
  return `<div class="chip-logo" style="left:${x}px; top:${y}px; width:${tamanho}px; height:${tamanho}px;"><div class="miolo"><img src="${src}" alt="Anasor Sobreira"></div></div>`;
}
function chip(ctx, texto) {
  const cor = ctx.tema === 'creme' ? '#FFF8EE' : '#2A1A0C';
  return `<div class="chip-natal">${ESTRELA(cor)}<span>${P.escaparHtml(texto)}</span></div>`;
}
function quadro(ctx, q) {
  return N.quadroHtml({ tema: ctx.tema, semente: `${ctx.semente}-${q.x}-${q.y}`, ...q }, W, H).html;
}
function etiqueta(nome, frase) {
  return `<div class="etiqueta"><h2 class="titulo">${P.escaparHtml(nome)}</h2><p class="rotulo-frase">${ESTRELA('#D9B26F')}<span>${P.escaparHtml(frase)}</span></p></div>`;
}

// ============================================================
// SLIDES
// ============================================================
function slideCapa(ctx, s) {
  const qy = 210;
  const qh = s.alturaQuadro || 760;
  return pagina(ctx, `
    ${chip(ctx, s.chip || 'Natal feito à mão')}
    ${quadro(ctx, { x: 110, y: qy, w: 860, h: qh, fotoUri: uri(s.foto), posicao: s.posicao, escala: 0.95, borda: 42 })}
    <div style="position:absolute; left:${M}px; right:${M}px; top:${qy + qh + 44}px; bottom:${M}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; z-index:7;">
      <h1 class="titulo" style="font-size:78px; line-height:1.03;">${s.titulo}</h1>
      ${s.sub ? `<p class="sub" style="font-size:30px;">${P.escaparHtml(s.sub)}</p>` : ''}
    </div>
    ${logo(ctx)}`);
}

function slideFoto(ctx, s) {
  const qy = 196;
  const qh = 830;
  return pagina(ctx, `
    ${chip(ctx, s.chip || 'Natal feito à mão')}
    ${quadro(ctx, { x: 110, y: qy, w: 860, h: qh, fotoUri: uri(s.foto), posicao: s.posicao, escala: 0.95, borda: 42, cantoEsquerdo: !!s.cantoEsquerdo })}
    <div style="position:absolute; left:0; right:0; top:${qy + qh + 52}px; display:flex; justify-content:center; z-index:7;">${etiqueta(s.nome, s.frase)}</div>
    ${logo(ctx)}`);
}

// Duas peças lado a lado, cada uma com "pra quem" + nome + porquê.
function slideDuo(ctx, s) {
  const t = N.TEMAS[ctx.tema];
  // quadros altos (retrato): na 1ª leva (quadrados de 430) sobrava uma
  // faixa vazia embaixo do texto
  const tam = 440;
  const alt = 770;
  const y = 230;
  const blocos = s.itens.map((it, i) => {
    const x = i === 0 ? 85 : W - 85 - tam;
    return `${quadro(ctx, { x, y, w: tam, h: alt, fotoUri: uri(it.foto), posicao: it.posicao, escala: 0.5, borda: 24, semCanto: true, posBolas: [0.15, 0.85] })}
      <div style="position:absolute; left:${x + 10}px; width:${tam - 20}px; top:${y + alt + 40}px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px; z-index:7;">
        <span style="font-weight:600; font-size:28px; letter-spacing:0.14em; text-transform:uppercase; color:${t.acento};">${P.escaparHtml(it.para)}</span>
        <span style="font-family:'Fraunces'; font-style:italic; font-weight:600; font-size:42px; line-height:1.06; color:${t.texto};">${P.escaparHtml(it.nome)}</span>
        <span style="font-weight:500; font-size:27px; line-height:1.3; color:${t.sub};">${P.escaparHtml(it.porque)}</span>
      </div>`;
  }).join('');
  return pagina(ctx, `${chip(ctx, s.chip)}${blocos}${logo(ctx)}`, 40);
}

// Processo (post "Por trás de cada presente"): foto num quadro menor +
// número da etapa + texto curto.
function slideEtapa(ctx, s) {
  const t = N.TEMAS[ctx.tema];
  return pagina(ctx, `
    ${chip(ctx, s.chip || 'Por trás do presente')}
    ${quadro(ctx, { x: 150, y: 210, w: 780, h: 700, fotoUri: uri(s.foto), posicao: s.posicao, escala: 0.85, borda: 38, semCanto: true })}
    <div style="position:absolute; left:${M + 20}px; right:${M + 20}px; top:960px; bottom:${M}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; text-align:center; z-index:7;">
      <span style="display:inline-flex; width:74px; height:74px; border-radius:50%; align-items:center; justify-content:center; font-family:'Fraunces'; font-weight:700; font-size:38px; color:#2A1A0C;
        background:conic-gradient(from 210deg, #8A6A36, #F4DDA6, #D4A547, #7A5A2A, #F4DDA6, #8A6A36); box-shadow:0 5px 0 #5E4220, 0 12px 20px rgba(0,0,0,0.3);">${s.numero}</span>
      <h2 class="titulo" style="font-size:58px; line-height:1.05;">${P.escaparHtml(s.titulo)}</h2>
      <p class="sub" style="font-size:30px; color:${t.sub};">${P.escaparHtml(s.texto)}</p>
    </div>
    ${logo(ctx)}`, 40);
}

// Ilustração da Anasor + parágrafo (sem foto real do rosto).
function slideRosto(ctx, s) {
  return pagina(ctx, `
    <div style="position:absolute; left:${M + 10}px; right:${M + 10}px; top:${M + 60}px; bottom:${M + 40}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:30px; text-align:center; z-index:7;">
      <div class="rosto-anasor" style="width:330px; height:330px;"><div class="miolo"><img src="${ctx.rostoUri}" alt="Ilustração da Anasor Sobreira"></div></div>
      <p class="eyebrow">${P.escaparHtml(s.eyebrow)}</p>
      <h2 class="titulo" style="font-size:66px; line-height:1.06;">${s.titulo}</h2>
      <p class="sub" style="font-size:32px; max-width:860px;">${P.escaparHtml(s.texto)}</p>
    </div>
    ${logo(ctx)}`, 45);
}

// Chamada final: guirlanda solta no topo + rosto + CTA + botão gummy.
function slideChamada(ctx, s) {
  const rng = require('./tema-escuro-dezembro.js').criarRng(`cta-post-${ctx.semente}`);
  const guir = N.guirlandaTopo(30, W - 30, 70, rng, ctx.tema, { escala: 0.9, caimento: 220, posBolas: [0.1, 0.24, 0.76, 0.9] });
  const canto = N.cantoBaixo(W - 120, H - 90, rng, false, 0.9);
  const t = N.TEMAS[ctx.tema];
  return pagina(ctx, `
    <svg class="qn-enfeites" width="${W}" height="${H}" style="z-index:5;">${N.defsGlobais()}${guir.svg}${canto}</svg>
    <div style="position:absolute; left:${M}px; right:${M}px; top:270px; bottom:${M + 20}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:24px; text-align:center; z-index:7;">
      <div class="rosto-anasor" style="width:230px; height:230px;"><div class="miolo"><img src="${ctx.rostoUri}" alt="Ilustração da Anasor Sobreira"></div></div>
      <h1 class="titulo" style="font-size:74px; line-height:1.04;">${s.titulo}</h1>
      <p class="sub" style="color:${t.texto}; font-size:34px;">Valores e compra no <b style="color:${t.acento};">link da bio</b></p>
      <div class="botao">${ESTRELA('#FFF')}<span>Link na bio</span></div>
      <span class="fita">Frete grátis · Pix ou cartão</span>
    </div>`, 40);
}

const SLIDES = { capa: slideCapa, foto: slideFoto, duo: slideDuo, etapa: slideEtapa, rosto: slideRosto, chamada: slideChamada };

// ============================================================
// OS 8 POSTS
// ============================================================
const RODAPE = `🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**`;

const POSTS = [
  {
    numero: '011', slug: 'natal-guia-de-presentes', tema: 'noite', titulo: 'Guia de presentes de Natal feitos à mão',
    ids: [32, 44, 57, 42, 43, 9],
    slides: [
      { tipo: 'capa', chip: 'Guia de presentes', foto: nova('anjos/5-embalagem/embalagem-3.jpg'), posicao: '50% 35%', titulo: 'Guia de presentes<br>de Natal feitos à mão', sub: 'Arraste e ache o presente de cada um' },
      { tipo: 'duo', chip: 'Pra quem ama café', itens: [
        { para: 'Pra quem ama café', nome: 'Xícaras Terra Escura', porque: '3 xícaras com pires, queimadas juntas', foto: cat('kit-3-xicaras-de-cafe-com-pires-chocolate.jpg'), posicao: '50% 50%' },
        { para: 'Pro café coado', nome: 'Coador de Cerâmica', porque: 'O ritual do café, feito à mão', foto: cat('coador-de-cafe-de-ceramica.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'duo', chip: 'Pra quem tem fé', itens: [
        { para: 'Pra quem tem fé', nome: 'Terço de Mesa', porque: 'Contas moldadas uma a uma', foto: cat('terco-de-mesa-graos-de-oracao.jpg'), posicao: '50% 60%' },
        { para: 'Pra proteger a casa', nome: 'Anjo Guardião', porque: 'Porta-incenso esculpido à mão', foto: cat('anjo-guardiao-porta-incenso.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'duo', chip: 'Pra quem ama decorar', itens: [
        { para: 'Pra quem ama decorar', nome: 'Raku Bruma Esmeralda', porque: 'Brilho que nenhuma queima repete', foto: cat('vaso-raku-bruma-esmeralda.webp'), posicao: '50% 45%' },
        { para: 'Pra quem ama flores', nome: 'Flor de Pessegueiro', porque: 'Prato pintado à mão, pra parede', foto: cat('prato-flor-de-pessegueiro.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'chamada', titulo: 'Presente que<br>ninguém mais vai ter' },
    ],
    legenda: `🎁 **Guia de presentes de Natal feitos à mão** 🎄
_Um presente com a cara de cada pessoa — e que ninguém mais vai ter._

Separamos ideias do ateliê pra facilitar a sua lista de Natal:

☕ **Pra quem ama café:** o Kit 3 Xícaras Terra Escura ou o Coador de Cerâmica — o ritual do café ganha outra graça.
🙏 **Pra quem tem fé:** o Terço de Mesa Grãos de Oração ou o Anjo Guardião Porta-Incenso.
🌿 **Pra quem ama decorar:** um Vaso Raku — cada queima cria um brilho que nunca se repete.
🌸 **Pra quem ama flores:** o Prato Flor de Pessegueiro, pintado à mão pra enfeitar a parede.

Cada peça é feita à mão, uma de cada vez — presente de verdade, com história.

${RODAPE}

📩 Ficou em dúvida sobre qual escolher? Chama no direct que a gente ajuda.`,
    hashtags: '#presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #guiadepresentes #presentecriativo #pecaunica #natal2026 #artesanatobrasileiro',
  },
  {
    numero: '012', slug: 'natal-anjos-de-luz', tema: 'creme', titulo: 'Anjos de Luz para o seu Natal',
    ids: [53, 54, 55],
    slides: [
      { tipo: 'capa', foto: cat('anjo-de-luz-grande.webp'), posicao: '50% 55%', titulo: 'Um anjo para<br>quem você ama', sub: 'Anjos de Luz · Natal, Batizado e 1ª Eucaristia' },
      { tipo: 'foto', foto: nova('anjos/4-esmaltados/tres-modelos-1.jpg'), posicao: '50% 45%', nome: 'Anjos de Luz', frase: '3 modelos, feitos um a um' },
      { tipo: 'foto', foto: nova('anjos/4-esmaltados/anjo-cone-5.jpg'), posicao: '50% 40%', nome: 'Anjo de Luz', frase: 'Uma velinha acesa no Natal', cantoEsquerdo: true },
      { tipo: 'foto', foto: nova('anjos/4-esmaltados/anjo-plaquinha-2.jpg'), posicao: '50% 45%', nome: 'Anjo de Luz Silhueta', frase: 'Lembrança que fica' },
      { tipo: 'foto', foto: nova('anjos/5-embalagem/embalagem-2.jpg'), posicao: '50% 40%', nome: 'Pronto pra presentear', frase: 'Caixinha, laço e cartão', cantoEsquerdo: true },
      { tipo: 'chamada', titulo: 'Um anjo pra<br>iluminar o Natal' },
    ],
    legenda: `👼 **Anjos de Luz para o seu Natal** ✨
_Um anjo para quem você ama._

Os Anjos de Luz nascem do barro, moldados um a um no ateliê, e ganham uma abertura pra guardar uma velinha — quando ela acende, a luz escapa pelos furinhos e o anjo brilha.

São 3 modelos (Grande, Médio e Silhueta), lindos pra mesa de Natal, pro presépio ou pra presentear quem cuida de você. Também viram lembrancinha de Batizado e de Primeira Eucaristia.

🎁 Vão embalados pra presente: caixinha, laço e o cartão do ateliê.

${RODAPE}

📩 Precisa de vários pra lembrancinha? Chama no direct.`,
    hashtags: '#anjodeluz #presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #lembrancinhadebatizado #primeiraeucaristia #decoracaodenatal #artesanatobrasileiro',
  },
  {
    numero: '013', slug: 'natal-luz-de-fada-casinhas', tema: 'noite', titulo: 'Luz de fada: casinhas para noites de dezembro',
    ids: [36],
    slides: [
      { tipo: 'capa', foto: ext('kit-4-casinhas-de-fada-luminaria-3.jpg'), posicao: '40% 70%', alturaQuadro: 720, titulo: 'Luz de fada para<br>noites de dezembro', sub: 'Kit com 4 casinhas luminárias' },
      { tipo: 'foto', foto: ext('kit-4-casinhas-de-fada-luminaria-2.jpg'), posicao: '38% 70%', nome: 'Casinhas de Fada', frase: 'A luz escapa pelas janelinhas' },
      { tipo: 'foto', foto: ext('kit-4-casinhas-de-fada-luminaria-4.jpg'), posicao: '40% 70%', nome: '4 telhados diferentes', frase: 'Peça única, feita à mão', cantoEsquerdo: true },
      { tipo: 'chamada', titulo: 'Leve encantamento<br>pro seu Natal' },
    ],
    legenda: `🏡 **Luz de fada: casinhas para noites de dezembro** ✨
_Acenda uma velinha e deixe a magia escapar pelas janelinhas._

Quatro casinhas de fada em cerâmica, cada uma com um telhado esculpido num formato diferente e furinhos que deixam a luz da vela sair — de noite, a mesa vira uma vilazinha encantada.

Um presente lindo pra quem ama Natal, pra decorar a ceia ou o quarto das crianças.

✨ Kit de 4 peças únicas, decoradas com flores aplicadas e detalhes pintados à mão.

${RODAPE}

📩 Quer um conjunto parecido? Chama no direct.`,
    hashtags: '#casinhadefada #presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #decoracaodenatal #luminaria #pecaunica #artesanatobrasileiro',
  },
  {
    numero: '014', slug: 'natal-mesa-de-natal', tema: 'creme', titulo: 'Mesa de Natal',
    ids: [14, 16, 17, 32, 13],
    slides: [
      { tipo: 'capa', foto: cat('travessa-bruma-azul.jpg'), posicao: '50% 50%', titulo: 'Mesa de Natal<br>feita à mão', sub: 'Travessas, pratos e xícaras pra ceia' },
      { tipo: 'foto', foto: ext('travessa-bruma-azul-2.jpg'), posicao: '50% 50%', nome: 'Travessa Bruma Azul', frase: 'Pra servir a ceia com arte' },
      { tipo: 'foto', foto: cat('prato-renda-portuguesa.jpg'), posicao: '50% 50%', nome: 'Prato Renda Portuguesa', frase: 'Peça única, feita à mão', cantoEsquerdo: true },
      { tipo: 'foto', foto: cat('travessa-asas-do-paraiso.jpg'), posicao: '50% 50%', nome: 'Travessa Asas do Paraíso', frase: 'Pintada à mão' },
      { tipo: 'foto', foto: cat('kit-jogo-de-cha-bule-leiteira-xicaras-petala.jpg'), posicao: '50% 50%', nome: 'Jogo de Chá Pétala', frase: 'Bule, leiteira e 3 xícaras', cantoEsquerdo: true },
      { tipo: 'foto', foto: cat('kit-3-xicaras-de-cafe-com-pires-chocolate.jpg'), posicao: '50% 50%', nome: 'Xícaras Terra Escura', frase: 'Pro cafezinho depois da ceia' },
      { tipo: 'chamada', titulo: 'Luz para<br>a sua ceia' },
    ],
    legenda: `🍽️ **Mesa de Natal feita à mão** 🎄
_Luz para a sua ceia._

A ceia de Natal fica ainda mais especial quando cada peça da mesa tem história. Pra servir com arte:

🩵 **Travessa Bruma Azul** — flores em azul sobre o creme
🤍 **Prato Renda Portuguesa** — o azulejo virou prato
🕊️ **Travessa Asas do Paraíso** — pintada à mão
🫖 **Jogo de Chá Pétala** — bule, leiteira e 3 xícaras
☕ **Xícaras Terra Escura** — pro cafezinho depois da ceia

Peças feitas à mão, uma de cada vez — a sua mesa não vai ser igual a nenhuma outra.

${RODAPE}

📩 Quer montar a mesa toda? Chama no direct.`,
    hashtags: '#mesadenatal #mesaposta #presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #ceiadenatal #pecaunica #artesanatobrasileiro',
  },
  {
    numero: '015', slug: 'natal-presentes-para-a-familia', tema: 'oliva', titulo: 'Presentes para cada pessoa da família',
    ids: [60, 32, 42, 44, 26, 20],
    slides: [
      { tipo: 'capa', chip: 'Presentes pra família', foto: cat('vaso-vestido-rendado.webp'), posicao: '50% 50%', titulo: 'Um presente pra<br>cada pessoa da família', sub: 'Arraste: mãe, pai, avós, tia e os pequenos' },
      { tipo: 'duo', chip: 'Pra mãe e pro pai', itens: [
        { para: 'Pra mãe', nome: 'Vaso Vestido Rendado', porque: 'Romântico, com renda no barro', foto: cat('vaso-vestido-rendado.webp'), posicao: '50% 50%' },
        { para: 'Pro pai', nome: 'Xícaras Terra Escura', porque: 'Café com personalidade', foto: cat('kit-3-xicaras-de-cafe-com-pires-chocolate.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'duo', chip: 'Pros avós', itens: [
        { para: 'Pra avó', nome: 'Terço de Mesa', porque: 'Fé por perto, conta a conta', foto: cat('terco-de-mesa-graos-de-oracao.jpg'), posicao: '50% 60%' },
        { para: 'Pro avô', nome: 'Coador de Cerâmica', porque: 'O café coado de sempre', foto: cat('coador-de-cafe-de-ceramica.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'duo', chip: 'Pra tia e pros pequenos', itens: [
        { para: 'Pra tia', nome: 'Caneca Passarinhos do Amor', porque: 'Delicada, pra todo dia', foto: cat('caneca-passarinhos-do-amor.jpg'), posicao: '50% 25%' },
        { para: 'Pros pequenos', nome: 'Caneca Surpresa Gatinho', porque: 'Tem um gatinho escondido!', foto: cat('caneca-surpresa-gatinho.jpg'), posicao: '50% 50%' },
      ] },
      { tipo: 'chamada', titulo: 'Feito à mão pra<br>quem você ama' },
    ],
    legenda: `👨‍👩‍👧‍👦 **Presentes para cada pessoa da família** 🎁
_Feito à mão pra quem você ama._

👩 **Pra mãe:** Vaso Vestido Rendado — romântico, com textura de renda no barro
👨 **Pro pai:** Kit 3 Xícaras Terra Escura — café com personalidade
👵 **Pra avó:** Terço de Mesa Grãos de Oração
👴 **Pro avô:** Coador de Café de Cerâmica
💐 **Pra tia:** Caneca Passarinhos do Amor
🐱 **Pros pequenos:** Caneca Surpresa Gatinho (tem um gatinho escondido lá dentro!)

Presente feito à mão é carinho que dura — e cada peça é única.

${RODAPE}

📩 Quer ajuda pra escolher? Chama no direct.`,
    hashtags: '#presentedenatal #presenteparafamilia #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #presenteparamae #presentecriativo #pecaunica #artesanatobrasileiro',
  },
  {
    numero: '016', slug: 'natal-amigo-secreto', tema: 'noite', titulo: 'Amigo secreto feito à mão',
    ids: [61, 37, 35, 39, 31],
    slides: [
      { tipo: 'capa', chip: 'Amigo secreto', foto: cat('potinho-manto-azul.webp'), posicao: '50% 50%', titulo: 'Amigo secreto<br>feito à mão', sub: 'Pequenos presentes que ninguém mais vai ter' },
      { tipo: 'foto', chip: 'Amigo secreto', foto: cat('caneca-rosas-douradas-champagne.jpg'), posicao: '50% 50%', nome: 'Caneca Rosas Champagne', frase: 'Peça única, feita à mão' },
      { tipo: 'foto', chip: 'Amigo secreto', foto: cat('saboneteira-redonda-passaro-azul.jpg'), posicao: '50% 50%', nome: 'Saboneteira Pássaro Azul', frase: 'Arte até no banheiro', cantoEsquerdo: true },
      { tipo: 'foto', chip: 'Amigo secreto', foto: cat('kit-2-tigelinhas-jardim-encantado.jpg'), posicao: '50% 50%', nome: 'Tigelinhas Jardim Encantado', frase: 'Pra doces, temperos ou mimos' },
      { tipo: 'foto', chip: 'Amigo secreto', foto: cat('porta-joias-jacare-azul-marmorizado.jpg'), posicao: '50% 50%', nome: 'Porta-Joias Jacaré', frase: 'Garanta o seu · link na bio', cantoEsquerdo: true },
      { tipo: 'chamada', titulo: 'Tire o amigo secreto<br>e deixe com a gente' },
    ],
    legenda: `🤫 **Amigo secreto feito à mão** 🎁
_Pequenos presentes que ninguém mais vai ter._

Sorteou o amigo secreto e não sabe o que dar? Um presente feito à mão sai do óbvio e mostra carinho de verdade:

💙 **Potinho Manto Azul-Marinho** — pra guardar pequenos tesouros
🌹 **Caneca Artística Rosas Champagne** — charme no café de todo dia
🐦 **Saboneteira Pássaro Azul-Noite** — arte até no banheiro
🌼 **Kit 2 Tigelinhas Jardim Encantado** — doces, temperos ou mimos
🐊 **Porta-Joias Jacaré das Águas Azuis** — pra quem ama peças diferentes

Cada uma é única, feita no ateliê — o seu amigo secreto não vai ganhar nada igual.

${RODAPE}

📩 Quer uma sugestão pro seu amigo secreto? Chama no direct.`,
    hashtags: '#amigosecreto #presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #presentecriativo #pecaunica #lembrancinha #artesanatobrasileiro',
  },
  {
    numero: '017', slug: 'natal-decoracao-de-fim-de-ano', tema: 'oliva', titulo: 'Decoração de fim de ano',
    ids: [59, 58, 57, 60, 46],
    slides: [
      { tipo: 'capa', foto: cat('kit-3-vasos-raku.webp'), posicao: '50% 55%', titulo: 'Decoração de<br>fim de ano', sub: 'Vasos Raku, Vaso Vestido e Pote Âmbar' },
      { tipo: 'foto', foto: cat('vaso-raku-noite-lavrada.webp'), posicao: '50% 45%', nome: 'Raku Noite Lavrada', frase: 'Peça única, feita à mão' },
      { tipo: 'foto', foto: cat('vaso-raku-bruma-esmeralda.webp'), posicao: '50% 45%', nome: 'Raku Bruma Esmeralda', frase: 'Brilho que não se repete', cantoEsquerdo: true },
      { tipo: 'foto', foto: cat('vaso-vestido-rendado.webp'), posicao: '50% 50%', nome: 'Vaso Vestido Rendado', frase: 'Arraste para ver mais' },
      { tipo: 'foto', foto: cat('pote-ambar-e-meia-noite.webp'), posicao: '50% 50%', nome: 'Pote Âmbar e Meia-Noite', frase: 'Dourado por fora, azul por dentro', cantoEsquerdo: true },
      { tipo: 'chamada', titulo: 'Feito à mão para<br>o seu Natal' },
    ],
    legenda: `🌿 **Decoração de fim de ano** ✨
_Peças pra deixar a casa pronta pras festas — e pra ficar o ano inteiro._

🔥 **Vasos Raku** (Terra Firme, Bruma Esmeralda e Noite Lavrada, ou o kit com os 3): saem do forno em brasa e ganham reflexos metálicos na fumaça — nenhum é igual ao outro.
🤍 **Vaso Vestido Rendado:** textura de renda no barro, romântico pra mesa da ceia.
🌙 **Pote Âmbar e Meia-Noite:** dourado por fora, azul-marinho por dentro.

Decoração com alma, feita à mão no ateliê.

${RODAPE}

📩 Quer combinar peças pra sua sala? Chama no direct.`,
    hashtags: '#decoracaodenatal #decoracaodefimdeano #presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #ceramicaraku #pecaunica #artesanatobrasileiro',
  },
  {
    numero: '018', slug: 'natal-por-tras-de-cada-presente', tema: 'creme', titulo: 'Por trás de cada presente',
    ids: [53, 54, 55],
    slides: [
      // Capa trocada em 2026-12-17 (pedido do Fabrício): a foto antiga
      // (estante-anjos-crus-3.jpg) mostrava a Anasor de avental segurando
      // um anjo — ela é tímida e nenhuma foto real dela vai pro feed. Agora
      // é só peça: os Anjos de Luz acesos.
      { tipo: 'capa', chip: 'Bastidores do ateliê', foto: cat('anjo-de-luz-medio.webp'), posicao: '50% 55%', titulo: 'Por trás de<br>cada presente', sub: 'Do barro à caixinha de presente' },
      { tipo: 'etapa', numero: 1, foto: nova('anjos/3-biscoito/anjos-biscoito-mesa-2.jpg'), posicao: '50% 50%', titulo: 'Modelado à mão', texto: 'Cada peça começa como um pedacinho de barro, moldado sem pressa.' },
      { tipo: 'etapa', numero: 2, foto: nova('anjos/3-biscoito/forno-biscoito-vista-cima-1.jpg'), posicao: '50% 50%', titulo: 'Vai ao forno', texto: 'A primeira queima transforma o barro em cerâmica de verdade.' },
      { tipo: 'etapa', numero: 3, foto: nova('anjos/4-esmaltados/tres-modelos-1.jpg'), posicao: '50% 45%', titulo: 'Esmaltado e queimado de novo', texto: 'O esmalte e a segunda queima dão o acabamento final.' },
      { tipo: 'etapa', numero: 4, foto: nova('anjos/5-embalagem/embalagem-3.jpg'), posicao: '50% 35%', titulo: 'Embalado com carinho', texto: 'Caixinha, laço e o cartão do ateliê — pronto pra presentear.' },
      { tipo: 'rosto', eyebrow: 'Feito à mão pela Anasor', titulo: 'Cada presente passa<br>pelas mãos dela', texto: 'Do primeiro toque no barro até o laço da caixinha, cada peça é feita uma de cada vez, com o tempo que o barro pede.' },
      { tipo: 'chamada', titulo: 'Presente feito à mão<br>tem outra história' },
    ],
    legenda: `🤎 **Por trás de cada presente** 🎁
_Do barro à caixinha de presente._

Quando você presenteia com uma peça do ateliê, está dando muito mais que um objeto:

1️⃣ **Modelado à mão** — tudo começa num pedacinho de barro, moldado sem pressa
2️⃣ **Vai ao forno** — a primeira queima transforma o barro em cerâmica
3️⃣ **Esmaltado e queimado de novo** — o acabamento final
4️⃣ **Embalado com carinho** — caixinha, laço e o cartão do ateliê

Nas fotos, os Anjos de Luz pelo caminho todo. Cada peça passa pelas mãos da Anasor do começo ao fim — por isso nenhuma é igual à outra.

${RODAPE}

📩 Quer encomendar pro Natal? Chama no direct e combine o prazo com antecedência.`,
    hashtags: '#bastidoresdoatelie #feitoamao #presentedenatal #natalartesanal #presenteartesanal #ceramicaartesanal #processocriativo #anjodeluz #artesanatobrasileiro #slowmade',
  },
];

async function gerarPost(pg, post, ctxBase) {
  const SAIDA = path.join(SAIDA_RAIZ, `${post.numero}-${post.slug}`);
  fs.mkdirSync(SAIDA, { recursive: true });
  const slides = [];
  const relatorio = [];
  for (const [i, s] of post.slides.entries()) {
    const ctx = { ...ctxBase, tema: post.tema, semente: `natal-post-${post.numero}-${i}` };
    const arquivo = `${i + 1}.png`;
    const med = await renderizarVerificado(pg, SLIDES[s.tipo](ctx, s), path.join(SAIDA, arquivo), W, H);
    relatorio.push({ arquivo: `${post.numero}-${post.slug}/${arquivo}`, ok: med.colisoes.length === 0 && med.desalinhados.length === 0, med });
    slides.push({ arquivo, alt: altDoSlide(post, s) });
  }
  // limpa N.png antigos que sobrariam se o post encolher
  for (const arq of fs.readdirSync(SAIDA)) {
    const m = arq.match(/^(\d+)\.png$/);
    if (m && Number(m[1]) > slides.length) fs.unlinkSync(path.join(SAIDA, arq));
  }
  fs.writeFileSync(path.join(SAIDA, 'legenda.txt'), `${formatarLegenda(post.legenda)}\n\n${post.hashtags}`, 'utf8');
  fs.writeFileSync(path.join(SAIDA, 'alt-text.txt'), slides.map((s, i) => `Slide ${i + 1} (${s.arquivo}): ${s.alt}`).join('\n'), 'utf8');
  // _preview.png (tira dos slides, conferência pelo celular)
  const ESC = 220;
  const hp = Math.round(ESC * H / W);
  await pg.setViewportSize({ width: ESC * slides.length, height: hp });
  await pg.setContent(`<!doctype html><html><head><style>*{margin:0}body{display:flex;background:#111}img{width:${ESC}px;height:${hp}px;border-right:2px solid #000}</style></head><body>${slides.map((s) => `<img src="${P.dataUri(path.join(SAIDA, s.arquivo))}">`).join('')}</body></html>`);
  await pg.screenshot({ path: path.join(SAIDA, '_preview.png') });
  return relatorio;
}

function altDoSlide(post, s) {
  const moldura = 'numa moldura natalina com guirlanda de pinheiro, laço e bolas de Natal';
  if (s.tipo === 'capa') return `${s.titulo.replace(/<br>/g, ' ')} — peça de cerâmica artesanal da Anasor Sobreira ${moldura}`;
  if (s.tipo === 'foto') return `${s.nome}, cerâmica artesanal feita à mão, ${moldura}`;
  if (s.tipo === 'duo') return s.itens.map((it) => `${it.para}: ${it.nome}`).join('; ') + `, ${moldura}`;
  if (s.tipo === 'etapa') return `Etapa ${s.numero}: ${s.titulo} — ${s.texto}`;
  if (s.tipo === 'rosto') return `Ilustração da Anasor Sobreira — ${s.titulo.replace(/<br>/g, ' ')}`;
  return `${s.titulo.replace(/<br>/g, ' ')} — valores e compra no link da bio, @anasor.ceramica`;
}

async function main() {
  // Trava de segurança: nenhuma peça vendida pode aparecer como à venda.
  const produtos = P.carregarProdutos();
  for (const post of POSTS) {
    for (const id of post.ids) {
      const p = produtos.find((x) => x.id === id);
      if (!p) throw new Error(`post ${post.numero}: id ${id} não existe em produtos.js`);
      if (p.disponivel === false) throw new Error(`post ${post.numero}: "${p.nome}" (id ${id}) está VENDIDA — tire do roteiro antes de gerar`);
    }
  }

  const so = (process.env.SO || '').split(',').filter(Boolean);
  const navegador = await chromium.launch();
  const relatorio = [];
  try {
    const pg = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pg, P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg')));
    const medalhaoUri = await removerFundoBranco(pg, P.dataUri(path.resolve(P.RAIZ, '..', 'site-mae', 'Marca Anasor Sobreira.jpeg')));
    const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));
    for (const post of POSTS) {
      if (so.length && !so.includes(post.numero)) continue;
      const r = await gerarPost(pg, post, { logoUri, medalhaoUri, rostoUri });
      relatorio.push(...r);
      console.log(`${post.numero}-${post.slug}: ${post.slides.length} slides (${post.tema}) ${r.every((x) => x.ok) ? 'OK' : 'ATENÇÃO (ver relatório)'}`);
    }
    fs.writeFileSync(path.join(SAIDA_RAIZ, '_relatorio-colisoes-natal.json'), JSON.stringify(relatorio, null, 2), 'utf8');

    const marcador = '--- NATAL 2026 · "Natal feito à mão" (8 carrosséis) ---';
    const atual = fs.existsSync(CONTROLE) ? fs.readFileSync(CONTROLE, 'utf8') : '';
    const idx = atual.indexOf(marcador);
    const base = (idx === -1 ? atual : atual.slice(0, idx)).replace(/\n+$/, '\n');
    const linhas = POSTS.map((p) => `${p.numero}-${p.slug} — NATAL — ${p.titulo} (ids ${p.ids.join(',')}) — ${N.TEMAS[p.tema].nome} — ${p.slides.length} slides — A POSTAR`);
    fs.writeFileSync(CONTROLE, `${base}\n${marcador}\n${linhas.join('\n')}\n  018: menciona encomenda pro Natal — confirmar o PRAZO REAL com a Anasor antes de postar\n`, 'utf8');
    console.log('\nOK: posts natalinos gerados');
  } finally {
    await navegador.close();
  }
}

// gerarPost exportado (2026-12-17): o gerar-posts-fim-de-ano.js refaz o
// 018 no mesmo lote, sem rodar o main() daqui — que reescreveria a seção
// NATAL do _CONTROLE.txt e apagaria os status de agendamento.
module.exports = { POSTS, SLIDES, pagina, gerarPost };

if (require.main === module) {
  main().catch((erro) => { console.error(erro); process.exit(1); });
}
