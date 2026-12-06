#!/usr/bin/env node
// ============================================================
// Carrossel + Stories "Hora da Pizza" — rodada 2026-12-01 (pedido
// explícito do Fabrício, modo autônomo). Reúne os 3 PRATOS DE PIZZA
// com desenho próprio e disponíveis hoje (ids 47, 48, 50 — ver
// js/produtos.js, subcategoria "Pratos de Pizza"). Os ids 49 e 51 ficam
// de fora DE PROPÓSITO: são o mesmo desenho de 48 e 50 (par
// "oculto:true", regra do CLAUDE.md "um anúncio visível por desenho") —
// dar post a eles duplicaria a arte sem nenhum sabor novo.
//
// Conceito: as peças já SÃO fatias de pizza em formato (não pratos
// redondos pintados com pizza) — por isso o carrossel usa a metáfora
// de cardápio ("escolha o seu sabor") em vez de forçar uma montagem
// literal de "pizza inteira" com fotos tiradas em ângulo (ficaria
// artificial — ver decisão no relatório final). Reaproveita o motor v4
// de gerar-posts.js (P.*: selo, medalhão de confiança, molduras de foto,
// rosto da Anasor) e só escreve 3 slides realmente novos (capa, cardápio,
// chamada final) — o resto é P.slideFotoPorVariante/P.slideConfianca,
// como gerar-posts-tematicos.js já faz.
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-carrossel-pizza.js
//
// Saída: E:\projetos\site-mae\instagram-posts\rodada-2026-12-01\01-pizza\
// (1.png...7.png, legenda.txt, alt-text.txt, _preview.png) e
// ...\01-pizza\stories\ (5 stories 1080x1920, área segura 250/300 —
// pedido explícito desta rodada, não os 280/340 de gerar-posts-
// catalogo.js). Sincroniza sozinha pro Google Drive do Fabrício.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const { formatarLegenda } = require('./formatar-legenda.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'instagram-posts', 'rodada-2026-12-01', '01-pizza');
const SAIDA_STORIES = path.join(SAIDA, 'stories');
// Pasta fixa de postagem (organização 2026-12-04): depois de gerar na
// pasta da rodada, os slides de feed são copiados pra cá, sobrescrevendo
// — assim a correção feita no gerador chega direto onde o Fabrício posta.
const SAIDA_FIXA = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'POSTS', '001-pizza');

// Área segura do Story PEDIDA explicitamente nesta rodada: 250px topo /
// 300px base (onde o Instagram desenha nome do perfil/sticker de link).
const STORY_TOPO = 250;
const STORY_BASE = 300;

// ---- As 3 peças, na ordem do "cardápio" (capa primeiro) ----
const IDS_PIZZA = [47, 48, 50];
const TAGLINES = {
  47: 'Para quem declara o amor à pizza sem papas na língua',
  48: 'A clássica calabresa e cebola, do jeito de toda noite de pizza em casa',
  50: 'Tomate maduro e manjericão — a margherita como ela tem que ser',
};

function slug(nome) {
  return nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ============================================================
// Slide 1 — CAPA (refeita em 2026-12-06, pedido do Fabrício): na versão
// anterior a foto era "cheia" e a faixa creme de baixo cobria o prato —
// só a ponta do "Eu ❤ Pizza" aparecia. Agora o prato é o protagonista:
// a foto vai num CARTÃO grande (quase quadrado) com o recorte calculado
// pra pegar o prato inteiro (na foto 900x1600 ele ocupa y≈760-1500, então
// o cartão mostra a faixa y≈660-1560 da origem), e o texto fica ABAIXO do
// cartão, nunca por cima. As 2 outras fatias continuam, mas como
// medalhões flutuando nos cantos de baixo do cartão — lá a foto só tem a
// mesa/base azul, então nada do prato é coberto.
function slideCapaPizza(v, fotoHeroUri, outras, logoUri) {
  const nomeSemPrato = (nome) => nome.replace(/^Prato\s+/i, '');
  return P.baseHtml(v, `
    <div class="cartao-hero"><img class="hero-fundo" src="${fotoHeroUri}" alt=""><img class="hero-nitida" src="${fotoHeroUri}" alt=""></div>
    <div class="tag-capa">${P.svgIcone('sparkles', 26, '#FFF')}<span>Pratos de Pizza</span></div>
    ${P.marcaDaguaHtml(logoUri, 'marca-dagua--hero', true)}
    ${outras.map((o, i) => `<div class="mini-flutuante mini-flutuante--${i === 0 ? 'esq' : 'dir'}">
      <div class="mini-circulo"><img src="${o.uri}" alt=""></div>
      <span class="mini-nome">${P.escaparHtml(nomeSemPrato(o.nome))}</span>
    </div>`).join('')}
    <div class="texto-capa">
      <p class="eyebrow">Peças assinadas, uma fatia de cada vez</p>
      <h1>Hora da Pizza</h1>
    </div>`, `
    .cartao-hero {
      position: absolute; left: 60px; top: 56px; width: 960px; height: 1000px; border-radius: 44px; overflow: hidden;
      /* moldura em camadas: aro creme + fio terracota + sombra longa —
         o cartão "descola" do fundo como uma foto impressa sobre a mesa */
      box-shadow: 0 0 0 10px ${v.fundo}, 0 0 0 12px ${v.destaque}, 0 30px 60px rgba(62,46,34,0.28), 0 6px 14px rgba(62,46,34,0.18);
    }
    /* Duas camadas da MESMA foto: a nítida encolhida pra 90% da largura
       (o prato toca as bordas laterais da foto original — sem isso a
       ponta direita sairia cortada) e, atrás, a mesma foto desfocada
       cobrindo o cartão inteiro. A nítida tem as bordas laterais
       esfumadas (mask-image), então a transição pro desfoque não tem
       emenda — erro exato que o Fabrício apontou no post 007. */
    .cartao-hero img { position: absolute; display: block; }
    .hero-fundo { inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px); object-fit: cover; object-position: 50% 94%; filter: blur(22px) saturate(1.05); }
    .hero-nitida { left: 5%; top: 0; width: 90%; height: 100%; object-fit: cover; object-position: 50% 93%;
      -webkit-mask-image: linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%);
              mask-image: linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%); }
    .tag-capa {
      position: absolute; top: ${P.MARGEM_SEGURA + 8}px; left: ${P.MARGEM_SEGURA + 16}px; z-index: 3;
      display: inline-flex; align-items: center; gap: 14px;
      font-family: 'Jost', sans-serif; font-weight: 600; font-size: 28px; color: #FFF;
      padding: 20px 36px; border-radius: 999px; background: ${v.destaque};
      box-shadow: inset 2px 2px 3px rgba(255,255,255,0.35), inset -2px -3px 5px rgba(62,46,34,0.3), 0 4px 0 ${v.destaqueEscuro}, 0 12px 22px rgba(62,46,34,0.3);
    }
    .marca-dagua--hero { top: ${P.MARGEM_SEGURA + 8}px; bottom: auto; right: ${P.MARGEM_SEGURA + 16}px; width: 150px; height: 150px; padding: 18px; }
    .mini-flutuante { position: absolute; top: 760px; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 12px; width: 230px; }
    .mini-flutuante--esq { left: 70px; }
    .mini-flutuante--dir { left: ${1080 - 70 - 230}px; }
    .mini-circulo { width: 168px; height: 168px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 7px ${v.fundo}, 0 0 0 9px ${v.destaque}, 0 16px 30px rgba(62,46,34,0.35); }
    .mini-circulo img { width: 100%; height: 100%; object-fit: cover; }
    .mini-nome {
      font-family: 'Jost', sans-serif; font-weight: 600; font-size: 22px; color: ${v.texto}; text-align: center; line-height: 1.2;
      background: rgba(251,246,239,0.97); padding: 10px 20px; border-radius: 999px; border: 1.5px solid ${P.DOURADO};
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.8), 0 4px 0 rgba(62,46,34,0.12), 0 10px 18px rgba(62,46,34,0.22);
    }
    .texto-capa { position: absolute; left: 72px; right: 72px; top: 1092px; text-align: center; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 28px; letter-spacing: 0.04em; color: ${v.destaque}; margin-bottom: 6px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 104px; line-height: 1.05; color: ${v.texto}; }`);
}

// Slide 2 — "CARDÁPIO": lista das 3 fatias, estilo menu — miniatura
// circular + nome em caixa gummy + 1 linha de "sabor" (nunca preço: fica
// só na legenda de texto, regra do catálogo).
function slideCardapio(v, pecas, logoUri) {
  return P.baseHtml(v, `
    <div class="vaso"></div>
    ${P.marcaDaguaHtml(logoUri, '', true)}
    <main class="cardapio">
      <p class="eyebrow">Hora da Pizza</p>
      <h1>Escolha o seu sabor</h1>
      <div class="cardapio__lista">
        ${pecas.map((p) => `<div class="cardapio__item">
          <div class="cardapio__foto"><img src="${p.uri}" alt=""></div>
          <div class="cardapio__texto">
            <div class="legenda-gummy" style="font-size:28px; padding:14px 30px;">${P.escaparHtml(p.nome)}</div>
            <p>${P.escaparHtml(p.tagline)}</p>
          </div>
        </div>`).join('')}
      </div>
    </main>`, `
    body { background-image: ${v.monograma}, ${v.grao}; background-size: 220px, 140px; }
    .vaso { position: absolute; top: -70px; right: -110px; width: 380px; height: 380px; background-repeat: no-repeat; background-size: contain; transform: rotate(10deg); background-image: ${v.vaso}; }
    .cardapio { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 120px ${P.MARGEM_SEGURA}px 0; text-align: center; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 26px; letter-spacing: 0.06em; text-transform: uppercase; color: ${v.destaque}; margin-bottom: 8px; }
    .cardapio h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 60px; margin-bottom: 56px; }
    .cardapio__lista { display: flex; flex-direction: column; gap: 46px; width: 100%; max-width: 860px; }
    .cardapio__item { display: flex; align-items: center; gap: 32px; text-align: left; }
    .cardapio__foto { flex-shrink: 0; width: 150px; height: 150px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 5px ${v.fundo}, 0 0 0 7px ${v.destaque}, 0 12px 24px rgba(62,46,34,0.28); }
    .cardapio__foto img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 42%; }
    .cardapio__texto p { font-family: 'Jost', sans-serif; font-size: 26px; line-height: 1.35; color: ${v.texto}; margin-top: 14px; max-width: 560px; }
    ${P.cssComum ? '' : ''}
    .legenda-gummy {
      display: inline-block; background: ${v.destaque}; color: #FFF8EE;
      font-family: 'Fraunces', serif; font-style: italic; font-weight: 600;
      border-radius: 999px; box-shadow: 0 6px 0 ${v.destaqueEscuro}, 0 16px 28px rgba(62,46,34,0.32), inset 0 2px 0 rgba(255,255,255,0.28);
      background-image: linear-gradient(to bottom, rgba(255,255,255,0.16), rgba(255,255,255,0) 55%);
    }`);
}

// Slide final — chamada própria (texto diferente de P.slideChamada, que
// é "Peça única" genérico): "Monte sua mesa de pizza".
function slideChamadaPizza(v, logoUri, rostoUri) {
  return P.baseHtml(v, `
    <div class="flor"></div><div class="vaso"></div>
    ${P.marcaDaguaHtml(logoUri)}
    <main>
      ${P.rostoAnasorHtml(rostoUri, 150, 'chamada__rosto')}
      <h1>Monte sua mesa<br>de pizza ${P.svgCoracao(58, v.destaque)}</h1>
      <p class="sub">3 fatias, modeladas e pintadas à mão</p>
      <div class="botao">Link na bio</div>
      <p class="arroba">@anasor.ceramica</p>
      <div class="divisor"></div>
      ${P.faixaConfiancaHtml()}
    </main>`, `
    body { background-image: ${v.monograma}, ${v.grao}; background-size: 220px, 140px; }
    .flor, .vaso { position: absolute; background-repeat: no-repeat; background-size: contain; }
    .flor { width: 560px; height: 560px; top: -60px; right: -150px; transform: rotate(-14deg); background-image: ${v.flor}; }
    .vaso { width: 360px; height: 360px; bottom: -30px; left: -70px; background-image: ${v.vaso}; }
    main { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 ${P.MARGEM_SEGURA - 12}px; }
    .chamada__rosto { margin-bottom: 44px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-size: 72px; line-height: 1.12; display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .sub { margin-top: 20px; font-size: 32px; color: ${v.destaque}; }
    .botao {
      margin-top: 48px; padding: 28px 88px; border-radius: 999px;
      background: ${v.destaque}; color: #FFF; font-size: 44px; font-weight: 500;
      background-image: linear-gradient(to bottom, rgba(255,255,255,0.13), rgba(255,255,255,0) 55%);
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.28), 0 12px 0 ${v.destaqueEscuro};
    }
    .arroba { margin-top: 32px; font-size: 30px; color: ${v.secundaria}; }
    .divisor { width: 120px; height: 1px; background: rgba(62, 46, 34, 0.18); margin: 36px 0 40px; }`);
}

// ============================================================
// Stories (1080x1920) — área segura 250/300 pedida nesta rodada.
// ============================================================
// Zona fixa da logo nos stories, MESMA receita/coordenadas de
// gerar-stories-dezembro.js (correção 2026-12-04, achado real: o selo
// aqui ficava em cima do título "Hora da Pizza" porque
// P.marcaDaguaHtml(...,true) embute position:absolute;right:72;bottom:72
// e, aninhado dentro de ".bloco" — já position:absolute — ancorava no
// CANTO DO BLOCO DE TEXTO, não no canto da tela). Canto superior
// direito, fora de qualquer outro contêiner posicionado.
const LOGO_TAM_STORY = 110;
const LOGO_X_STORY = P.LARGURA - 64 - 28 - LOGO_TAM_STORY; // 878
const LOGO_Y_STORY = STORY_TOPO + 28; // 278
function badgeLogoStory(logoUri) {
  return `<div style="position:absolute; left:${LOGO_X_STORY}px; top:${LOGO_Y_STORY}px; width:${LOGO_TAM_STORY}px; height:${LOGO_TAM_STORY}px; z-index:5; border-radius:50%; background:rgba(251,246,239,0.97); display:flex; align-items:center; justify-content:center; padding:15px; box-shadow:0 2px 0 rgba(255,255,255,0.5) inset, 0 8px 20px rgba(62,46,34,0.3);">
    <img src="${logoUri}" alt="Anasor Sobreira" style="width:100%; height:100%; object-fit:contain;"></div>`;
}

function storyAbertura(v, fotoUri, logoUri) {
  return P.baseHtml(v, `
    <img class="foto" src="${fotoUri}" alt="" style="object-position:50% 55%;">
    <div class="véu"></div>
    <div class="bloco">
      <p class="eyebrow">Pratos de Pizza</p>
      <h1 id="titulo">Hora da Pizza</h1>
      <p class="sub">3 sabores, arraste pro lado ${P.svgCoracao(30, '#FFF')}</p>
    </div>
    ${badgeLogoStory(logoUri)}`, `
    .foto { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .véu { position: absolute; inset: 0; background: linear-gradient(to top, rgba(18,10,5,0.85) 0%, rgba(18,10,5,0.35) 45%, transparent 70%); }
    .bloco { position: absolute; left: 0; right: 0; bottom: ${STORY_BASE}px; padding: 0 64px; text-align: center; color: #FFF; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 30px; letter-spacing: 0.08em; text-transform: uppercase; color: ${v.destaqueClaro || '#F2C879'}; margin-bottom: 10px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 96px; line-height: 1.04; text-shadow: 0 4px 20px rgba(0,0,0,0.4); }
    .sub { margin-top: 22px; font-size: 34px; display: flex; align-items: center; justify-content: center; gap: 12px; }`, P.ALTURA_STORY);
}

function storyFatia(v, fotoUri, nome, logoUri) {
  const { tipo, poetico } = P.dividirNome(nome);
  return P.baseHtml(v, `
    <main class="story-foto">
      <div class="moldura">
        <img src="${fotoUri}" alt="" style="object-position:50% 48%;">
        <div class="chip">${P.marcaDaguaHtml(logoUri, '', false)}</div>
      </div>
      <div class="legenda">
        ${tipo ? `<p class="tipo">${P.escaparHtml(tipo)}</p>` : ''}
        <h1 id="titulo">${P.escaparHtml(poetico)}</h1>
        <p class="tagline">Peça assinada, pintada à mão ${P.svgCoracao(30, v.destaque)}</p>
      </div>
    </main>`, `
    .story-foto { position: absolute; top: ${STORY_TOPO}px; bottom: ${STORY_BASE}px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; padding: 0 64px; }
    .moldura { position: relative; width: 100%; max-width: 860px; flex: 1 1 auto; min-height: 0; border-radius: 32px; overflow: hidden; box-shadow: 0 0 0 10px ${v.fundo}, 0 0 0 14px ${v.destaque}, 0 36px 70px rgba(62,46,34,0.32); }
    .moldura img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .chip { position: absolute; top: 28px; right: 28px; width: 110px; height: 110px; border-radius: 50%; background: rgba(251,246,239,0.97); display: flex; align-items: center; justify-content: center; padding: 15px; box-shadow: 0 2px 0 rgba(255,255,255,0.5) inset, 0 8px 20px rgba(0,0,0,0.3); }
    .chip .marca-dagua { position: static; width: 100%; height: auto; opacity: 1; filter: none; }
    .legenda { flex: 0 0 auto; text-align: center; }
    .tipo { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 28px; letter-spacing: 0.06em; text-transform: uppercase; color: ${v.destaque}; margin-bottom: 8px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 70px; line-height: 1.1; }
    .tagline { margin-top: 18px; font-size: 32px; color: ${v.destaque}; display: flex; align-items: center; justify-content: center; gap: 12px; }`, P.ALTURA_STORY);
}

// Tudo (rosto, título, selo da logo) fica DENTRO da área segura
// (top:STORY_TOPO, bottom:STORY_BASE, mesmo contêiner de storyFatia) —
// nada de marca d'água solta no bottom:72 padrão do feed, que cairia
// bem dentro da faixa reservada pro sticker de link nos Stories.
function storyEncerramento(v, logoUri, rostoUri) {
  return P.baseHtml(v, `
    <main class="story-final">
      ${P.rostoAnasorHtml(rostoUri, 150, '')}
      <h1 id="titulo">Monte sua mesa<br>de pizza</h1>
      <p class="sub">Arraste pra cima e veja o cardápio completo</p>
      <div class="chip-logo">${P.marcaDaguaHtml(logoUri, '', false)}</div>
    </main>`, `
    .story-final { position: absolute; top: ${STORY_TOPO}px; bottom: ${STORY_BASE}px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 64px; gap: 14px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 72px; line-height: 1.12; margin-top: 24px; }
    .sub { font-size: 32px; color: ${v.destaque}; }
    .chip-logo { margin-top: 36px; width: 128px; height: 128px; border-radius: 50%; background: rgba(251,246,239,0.97); display: flex; align-items: center; justify-content: center; padding: 16px; box-shadow: 0 2px 0 rgba(255,255,255,0.5) inset, 0 8px 20px rgba(62,46,34,0.3); }
    .chip-logo .marca-dagua { position: static; width: 100%; height: auto; opacity: 1; filter: none; }`, P.ALTURA_STORY);
}

// ============================================================
// Legenda e alt-text do POST (feed)
// ============================================================
const LEGENDA_TEXTO = `🍕 **Hora da Pizza** 🤎
_3 fatias de cerâmica, modeladas e pintadas à mão — uma por sabor._

Essas peças não são pratos redondos com pizza desenhada: são fatias DE VERDADE em formato de prato, modeladas uma a uma e pintadas à mão — a massa, a borda da crosta, cada rodela de recheio. Saíram de uma casa que leva pizza a sério (tem até forno a lenha) e podem ir à mesa pra servir e comer pizza de verdade, ou virar peça de decoração na parede entre uma fatia e outra.

🍕 **Eu Amo Pizza** — a declaração em tons terrosos, com um coraçãozinho
🍕 **Noite de Pizza** — calabresa e cebola, o clássico de toda sexta-feira
🍕 **Margherita ao Sol** — tomate maduro e manjericão fresco

Cada fatia é **assinada pela artesã** e única: nenhuma sai exatamente igual à outra.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Toque no **link da bio** e escolha o seu sabor

📩 Quer uma fatia com outro recheio? Chama no direct que a gente conversa sobre encomenda.`;
const LEGENDA_HASHTAGS = '#pratodepizza #ceramicaartesanal #pintadoamao #amopizza #decoracaodecozinha #feitoamao #artesanatobrasileiro #pecaassinada #pizzalover #presentecriativo';

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });
  fs.mkdirSync(SAIDA_STORIES, { recursive: true });

  const produtos = P.carregarProdutos();
  const v = P.lerVariaveisCss();
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));

  const pecas = IDS_PIZZA.map((id) => produtos.find((p) => p.id === id));
  const faltando = IDS_PIZZA.filter((id) => !produtos.find((p) => p.id === id));
  if (faltando.length) throw new Error(`id(s) de pizza não encontrados em produtos.js: ${faltando.join(',')}`);

  const fotosPrincipais = pecas.map((p) => P.dataUri(path.join(P.RAIZ, p.imagem)));

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pagina, logoJpgUri);

    const slides = [];
    const salvar = async (html, descricao, alt, largura = P.LARGURA, altura = P.ALTURA) => {
      const arquivo = `${slides.length + 1}.png`;
      await P.renderizar(pagina, html, path.join(SAIDA, arquivo), largura, altura);
      slides.push({ arquivo, descricao, alt });
    };

    // Slide 1: capa (hero = Eu Amo Pizza, outras 2 em medalhão)
    const outras = [
      { uri: fotosPrincipais[1], nome: P.nomeCurto(pecas[1].nome) },
      { uri: fotosPrincipais[2], nome: P.nomeCurto(pecas[2].nome) },
    ];
    await salvar(
      slideCapaPizza(v, fotosPrincipais[0], outras, logoUri),
      'capa: fatia "Eu Amo Pizza" em foto cheia + medalhões das outras 2 fatias',
      'Hora da Pizza — 3 pratos de cerâmica em formato de fatia de pizza, pintados à mão pela Anasor Sobreira'
    );

    // Slide 2: cardápio
    await salvar(
      slideCardapio(v, pecas.map((p, i) => ({ uri: fotosPrincipais[i], nome: P.nomeCurto(p.nome), tagline: TAGLINES[p.id] })), logoUri),
      'cardápio: as 3 fatias com nome e 1 linha de sabor, estilo menu',
      'Cardápio: Eu Amo Pizza, Noite de Pizza e Margherita ao Sol — escolha o seu sabor'
    );

    // Slides 3-5: 1 por fatia, variantes de moldura alternadas (reaproveita
    // P.slideFotoPorVariante, mesmo motor dos carrosséis temáticos).
    for (const [i, p] of pecas.entries()) {
      const variante = (i % 3) + 1;
      await salvar(
        P.slideFotoPorVariante(variante, v, fotosPrincipais[i], P.nomeCurto(p.nome), fotosPrincipais, i, logoUri),
        `foto da peça "${p.nome}" (${path.basename(p.imagem)}), layout ${variante}`,
        `${p.nome}, prato de cerâmica em formato de fatia de pizza, peça artesanal da Anasor Sobreira`
      );
    }

    // Slide 6: por que comprar (motor padrão)
    await salvar(
      P.slideConfianca(v, logoUri, rostoUri),
      '"Por que comprar com a Anasor Sobreira" — frete, pagamento, envio, peça única',
      'Por que comprar com a Anasor Sobreira: frete grátis para todo o Brasil, Pix/crédito/débito via Mercado Pago, envio em até 7 dias úteis, peça única'
    );

    // Slide 7: chamada final própria
    await salvar(
      slideChamadaPizza(v, logoUri, rostoUri),
      '"Monte sua mesa de pizza / Link na bio" + faixa de confiança',
      'Monte sua mesa de pizza — @anasor.ceramica, link na bio'
    );

    const corpoFormatado = formatarLegenda(LEGENDA_TEXTO);
    fs.writeFileSync(path.join(SAIDA, 'legenda.txt'), `${corpoFormatado}\n\n${LEGENDA_HASHTAGS}`, 'utf8');
    fs.writeFileSync(path.join(SAIDA, 'alt-text.txt'), slides.map((s, i) => `Slide ${i + 1} (${s.arquivo}): ${s.alt}`).join('\n'), 'utf8');

    // ---- Preview do carrossel (slides lado a lado, conferência rápida) ----
    const previewUris = slides.map((s) => P.dataUri(path.join(SAIDA, s.arquivo)));
    const ESCALA = 280;
    const alturaPreview = Math.round(ESCALA * P.ALTURA / P.LARGURA);
    const htmlPreview = `<!doctype html><html><head><style>*{margin:0;box-sizing:border-box;}body{width:${ESCALA * slides.length}px;height:${alturaPreview}px;display:flex;background:#111;}img{width:${ESCALA}px;height:${alturaPreview}px;object-fit:cover;border-right:2px solid #000;}</style></head><body>${previewUris.map((u) => `<img src="${u}">`).join('')}</body></html>`;
    await pagina.setViewportSize({ width: ESCALA * slides.length, height: alturaPreview });
    await pagina.setContent(htmlPreview, { waitUntil: 'networkidle' });
    await pagina.screenshot({ path: path.join(SAIDA, '_preview.png') });

    // ---- Cópia pra pasta fixa INSTAGRAM\POSTS-pizza ----
    if (fs.existsSync(SAIDA_FIXA)) {
      for (const s of slides) fs.copyFileSync(path.join(SAIDA, s.arquivo), path.join(SAIDA_FIXA, s.arquivo));
      for (const extra of ['legenda.txt', 'alt-text.txt', '_preview.png']) fs.copyFileSync(path.join(SAIDA, extra), path.join(SAIDA_FIXA, extra));
    }
    // Stories da pizza já foram publicados (STORIES-005): só regera
    // quando pedido explicitamente (SO_FEED=1 pula essa parte).
    if (process.env.SO_FEED === '1') { console.log(`OK (só feed): ${slides.length} slides`); return; }

    // ---- Stories ----
    const storySlides = [];
    const salvarStory = async (html, arquivo) => {
      await P.renderizar(pagina, html, path.join(SAIDA_STORIES, arquivo), P.LARGURA, P.ALTURA_STORY);
      storySlides.push(arquivo);
    };
    await salvarStory(storyAbertura(v, fotosPrincipais[0], logoUri), '1-abertura.png');
    for (const [i, p] of pecas.entries()) {
      await salvarStory(storyFatia(v, fotosPrincipais[i], p.nome, logoUri), `${i + 2}-${slug(P.nomeCurto(p.nome))}.png`);
    }
    await salvarStory(storyEncerramento(v, logoUri, rostoUri), `${pecas.length + 2}-encerramento.png`);
    fs.writeFileSync(path.join(SAIDA_STORIES, '_LEIA-ME-stories.txt'),
      `Stories "Hora da Pizza" — 5 artes, 1080x1920, área segura 250px topo / 300px base.\n\n` +
      `ORDEM: 1-abertura -> 2/3/4 (1 por fatia) -> 5-encerramento.\n\n` +
      `STICKER DE LINK: cole o sticker "Link" do Instagram no espaço reservado (vazio de propósito)\n` +
      `na base de CADA story — mais forte no 1-abertura e no ${pecas.length + 2}-encerramento.png\n` +
      `(reserva de 180px logo acima da área segura da base). Apontar pro link da bio.\n`, 'utf8');

    console.log(`OK: ${slides.length} slides de feed + ${storySlides.length} stories em ${SAIDA}`);
  } finally {
    await navegador.close();
  }
}

// Exporta as 3 funções de story (reaproveitadas por
// corrigir-stories-pizza.js, correção 2026-12-04, pra re-renderizar só
// os 5 stories já publicados em STORIES\001-005 com a verificação
// automática logo×texto — sem rodar o carrossel de feed inteiro de
// novo); só roda main() quando chamado direto (mesma guarda de
// gerar-posts.js/formatar-legenda.js).
module.exports = { storyAbertura, storyFatia, storyEncerramento, IDS_PIZZA, slug };

if (require.main === module) {
  main().catch((erro) => { console.error(erro); process.exit(1); });
}
