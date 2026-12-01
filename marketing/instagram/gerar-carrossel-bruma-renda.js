#!/usr/bin/env node
// ============================================================
// Carrossel "Bruma Azul & Renda Portuguesa" — rodada 2026-12-01 (pedido
// explícito do Fabrício, modo autônomo). Junta 2 peças que "conversam"
// na mesa (ambas quase monocromáticas em azul sobre esmalte claro,
// pintadas à mão, uma floral/aquarela e outra geométrica/azulejo) — ids
// 14 (Travessa Decorativa Bruma Azul) e 16 (Prato Decorativo Renda
// Portuguesa), ver js/produtos.js. Reaproveita o motor v4 de
// gerar-posts.js (P.*) pros slides padrão (detalhe de cada peça, "por
// que comprar", chamada) e escreve só 2 slides novos (capa dividida e
// "juntas na mesa" — composição em CSS, não existe foto real das 2
// juntas no material).
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-carrossel-bruma-renda.js
//
// Saída: E:\projetos\site-mae\instagram-posts\rodada-2026-12-01\
//        02-bruma-azul-e-renda-portuguesa\ (1.png..6.png, legenda.txt,
//        alt-text.txt, _preview.png). Sincroniza sozinha pro Drive.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const { formatarLegenda } = require('./formatar-legenda.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'instagram-posts', 'rodada-2026-12-01', '02-bruma-azul-e-renda-portuguesa');
const ID_BRUMA = 14;
const ID_RENDA = 16;

// ---- Slide 1: capa dividida (1 foto de cada peça, lado a lado) ----
function slideCapaDividida(v, fotoEsq, fotoDir, logoUri) {
  return P.baseHtml(v, `
    <div class="split">
      <div><img src="${fotoEsq}" alt="" style="object-position:50% 38%;"></div>
      <div><img src="${fotoDir}" alt="" style="object-position:50% 35%;"></div>
    </div>
    <div class="divisoria"></div>
    <div class="faixa">
      ${P.marcaDaguaHtml(logoUri, 'marca-dagua--capa', true)}
      <p class="eyebrow">Peças que conversam na mesa</p>
      <h1 id="titulo">Bruma Azul &amp; Renda Portuguesa</h1>
      ${P.faixaConfiancaHtml()}
    </div>`, `
    .split { position: absolute; inset: 0; bottom: 420px; display: flex; }
    .split > div { flex: 1; position: relative; overflow: hidden; }
    .split img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .divisoria { position: absolute; left: 50%; top: 0; bottom: 420px; width: 3px; background: ${v.destaque}; opacity: 0.85; transform: translateX(-50%); z-index: 2; }
    .faixa {
      position: absolute; left: 0; right: 0; bottom: 0; padding: 40px 72px 56px; text-align: center;
      background-color: rgba(251, 246, 239, 0.96); background-image: ${v.monograma}, ${v.grao}; background-size: 220px, 140px;
      border-top: 2px solid ${v.destaque};
    }
    .marca-dagua--capa { top: -182px; bottom: auto; right: ${P.MARGEM_SEGURA - 32}px; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 26px; letter-spacing: 0.04em; color: ${v.destaque}; margin-bottom: 8px; }
    h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 60px; line-height: 1.1; margin-bottom: 30px; }`);
}

// ---- Slide "Juntas na mesa": composição (cartões sobrepostos, sem foto
// real das 2 juntas — mesma técnica de cartão-com-sombra 3D já usada no
// projeto, ver cartaoFotoHtml de gerar-carrossel-historia.js). ----
function slideJuntasNaMesa(v, fotoTravessa, fotoPrato, logoUri) {
  return P.baseHtml(v, `
    <div class="flor"></div>
    ${P.marcaDaguaHtml(logoUri, '', true)}
    <main class="mesa">
      <p class="eyebrow">Combinam na mesa</p>
      <h1>Duas peças,<br>uma só história</h1>
      <div class="mesa__cena">
        <div class="cartao cartao--travessa"><img src="${fotoTravessa}" alt="" style="object-position:50% 40%;"></div>
        <div class="cartao cartao--prato"><img src="${fotoPrato}" alt="" style="object-position:50% 35%;"></div>
      </div>
    </main>`, `
    body { background-image: ${v.monograma}, ${v.grao}; background-size: 220px, 140px; }
    .flor { position: absolute; top: -90px; right: -140px; width: 460px; height: 460px; background-repeat: no-repeat; background-size: contain; transform: rotate(-10deg); background-image: ${v.flor}; }
    .mesa { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 100px ${P.MARGEM_SEGURA}px 0; text-align: center; }
    .eyebrow { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 26px; letter-spacing: 0.06em; text-transform: uppercase; color: ${v.destaque}; margin-bottom: 8px; }
    .mesa h1 { font-family: 'Fraunces', serif; font-weight: 600; font-style: italic; font-size: 56px; line-height: 1.14; margin-bottom: 56px; }
    .mesa__cena { position: relative; width: 100%; max-width: 860px; height: 720px; }
    .cartao { position: absolute; border-radius: 22px; overflow: hidden; box-shadow: 0 0 0 6px ${v.fundo}, 0 0 0 8px ${v.destaque}, 0 28px 54px rgba(62,46,34,0.32); }
    .cartao img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .cartao--travessa { left: 10px; top: 60px; width: 560px; height: 360px; transform: rotate(-6deg); z-index: 1; }
    .cartao--prato { right: 0; top: 300px; width: 400px; height: 400px; border-radius: 50%; transform: rotate(4deg); z-index: 2; box-shadow: 0 0 0 6px ${v.fundo}, 0 0 0 8px ${v.destaque}, 0 30px 56px rgba(62,46,34,0.36); }`);
}

const LEGENDA_TEXTO = `💙 **Bruma Azul & Renda Portuguesa** 🤍
_Duas peças que conversam na mesa — uma pela cor, outra pelo desenho._

A **Travessa Bruma Azul** é uma manhã de neblina passeando por um jardim: botões e pétalas em aquarela azul-porcelana cobrem a peça inteira, com toques dourados entre as folhas. O **Prato Renda Portuguesa** vai na direção oposta — nada de flor, só a treliça em losango dos azulejos portugueses, com um medalhão central que lembra renda antiga, tudo em azul-marinho sobre esmalte branco.

Separadas, já são lindas. Juntas na mesa — a travessa como centro, o prato ao lado — formam aquele tipo de combinação que parece pensada a dois, mas nasceu de duas peças independentes do ateliê.

🤍 **Travessa Decorativa Bruma Azul** — pintada à mão, generosa, para servir ou compor um aparador
🤍 **Prato Decorativo Renda Portuguesa** — torneado e pintado à mão, o mais gráfico do ateliê

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer combinar outras peças pra sua mesa? Chama no direct.`;
const LEGENDA_HASHTAGS = '#ceramicaartesanal #pintadoamao #mesaposta #azulejoportugues #decoracaoazul #travessadecorativa #pratodecorativo #artesanatobrasileiro #pecaunica #decoracaodemesa';

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });

  const produtos = P.carregarProdutos();
  const v = P.lerVariaveisCss();
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));

  const bruma = produtos.find((p) => p.id === ID_BRUMA);
  const renda = produtos.find((p) => p.id === ID_RENDA);
  if (!bruma || !renda) throw new Error('Bruma Azul (id 14) ou Renda Portuguesa (id 16) não encontrados em produtos.js');

  const fotoBruma = P.dataUri(path.join(P.RAIZ, bruma.imagem));
  const fotoRenda = P.dataUri(path.join(P.RAIZ, renda.imagem));
  const fotosBrumaExtras = (bruma.imagensExtras || []).map((f) => P.dataUri(path.join(P.RAIZ, f)));
  const fotosRendaExtras = (renda.imagensExtras || []).map((f) => P.dataUri(path.join(P.RAIZ, f)));

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pagina, logoJpgUri);

    const slides = [];
    const salvar = async (html, descricao, alt) => {
      const arquivo = `${slides.length + 1}.png`;
      await P.renderizar(pagina, html, path.join(SAIDA, arquivo));
      slides.push({ arquivo, descricao, alt });
    };

    await salvar(
      slideCapaDividida(v, fotoBruma, fotoRenda, logoUri),
      'capa dividida: Bruma Azul à esquerda, Renda Portuguesa à direita',
      'Bruma Azul & Renda Portuguesa — travessa e prato de cerâmica pintados à mão pela Anasor Sobreira'
    );

    // Detalhe de cada peça (reaproveita o motor de foto extra padrão).
    const thumbsBruma = [fotoBruma, ...fotosBrumaExtras];
    await salvar(
      P.slideFotoPorVariante(1, v, fotosBrumaExtras[0] || fotoBruma, P.nomeCurto(bruma.nome), thumbsBruma, 1, logoUri),
      `detalhe da Travessa Bruma Azul (${path.basename(bruma.imagensExtras?.[0] || bruma.imagem)})`,
      'Travessa Decorativa Bruma Azul, detalhe da pintura em aquarela azul-porcelana — Anasor Sobreira'
    );
    const thumbsRenda = [fotoRenda, ...fotosRendaExtras];
    await salvar(
      P.slideFotoPorVariante(2, v, fotosRendaExtras[0] || fotoRenda, P.nomeCurto(renda.nome), thumbsRenda, 1, logoUri),
      `detalhe do Prato Renda Portuguesa (${path.basename(renda.imagensExtras?.[0] || renda.imagem)})`,
      'Prato Decorativo Renda Portuguesa, detalhe da treliça geométrica azul-marinho — Anasor Sobreira'
    );

    await salvar(
      slideJuntasNaMesa(v, fotoBruma, fotoRenda, logoUri),
      'composição "juntas na mesa": travessa e prato sobrepostos em cartões 3D',
      'Travessa Bruma Azul e Prato Renda Portuguesa combinados numa composição de mesa'
    );

    await salvar(
      P.slideConfianca(v, logoUri, rostoUri),
      '"Por que comprar com a Anasor Sobreira" — frete, pagamento, envio, peça única',
      'Por que comprar com a Anasor Sobreira: frete grátis para todo o Brasil, Pix/crédito/débito via Mercado Pago, envio em até 7 dias úteis, peça única'
    );
    await salvar(
      P.slideChamada(v, logoUri, rostoUri),
      '"Peça única / Link na bio" + faixa de confiança',
      'Peça única, feita à mão, uma de cada vez — @anasor.ceramica, link na bio'
    );

    const corpoFormatado = formatarLegenda(LEGENDA_TEXTO);
    fs.writeFileSync(path.join(SAIDA, 'legenda.txt'), `${corpoFormatado}\n\n${LEGENDA_HASHTAGS}`, 'utf8');
    fs.writeFileSync(path.join(SAIDA, 'alt-text.txt'), slides.map((s, i) => `Slide ${i + 1} (${s.arquivo}): ${s.alt}`).join('\n'), 'utf8');

    const previewUris = slides.map((s) => P.dataUri(path.join(SAIDA, s.arquivo)));
    const ESCALA = 280;
    const alturaPreview = Math.round(ESCALA * P.ALTURA / P.LARGURA);
    const htmlPreview = `<!doctype html><html><head><style>*{margin:0;box-sizing:border-box;}body{width:${ESCALA * slides.length}px;height:${alturaPreview}px;display:flex;background:#111;}img{width:${ESCALA}px;height:${alturaPreview}px;object-fit:cover;border-right:2px solid #000;}</style></head><body>${previewUris.map((u) => `<img src="${u}">`).join('')}</body></html>`;
    await pagina.setViewportSize({ width: ESCALA * slides.length, height: alturaPreview });
    await pagina.setContent(htmlPreview, { waitUntil: 'networkidle' });
    await pagina.screenshot({ path: path.join(SAIDA, '_preview.png') });

    console.log(`OK: ${slides.length} slides em ${SAIDA}`);
  } finally {
    await navegador.close();
  }
}

main().catch((erro) => { console.error(erro); process.exit(1); });
