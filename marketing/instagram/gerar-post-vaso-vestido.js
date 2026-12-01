#!/usr/bin/env node
// ============================================================
// Post da peça inédita "Vaso Vestido Rendado" (id 60) — rodada
// 2026-12-01 (pedido explícito do Fabrício, modo autônomo: "escolha 1
// ou 2 peças de cerâmica que ainda não têm post no perfil"). Confirmado
// no perfil @anasor.ceramica (11 posts, nenhum é esta peça nem o
// Potinho Manto Azul-Marinho, id 61 — a 2ª opção cogitada).
//
// Por que esta peça (não o Potinho Manto Azul-Marinho): o vaso tem MAIS
// material pra carrossel (3 fotos: capa + 2 ângulos extras, contra só 1
// foto do potinho, sem imagensExtras em produtos.js) e um conceito mais
// forte pra Instagram — é literalmente um vaso em formato de vestido,
// com textura de renda impressa à mão e um buquê modelado em relevo,
// a peça mais "escultórica" das 2 opções sugeridas no pedido.
//
// Carrossel padrão v4 (sem conceito visual novo: esta é só mais uma
// peça do catálogo, não pede um tratamento especial como pizza/raku) —
// reaproveita o motor de gerar-posts-catalogo.js (P.slideCapa,
// P.slideFotoPorVariante, P.slideConfianca, P.slideChamada).
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-post-vaso-vestido.js
//
// Saída: E:\projetos\site-mae\instagram-posts\rodada-2026-12-01\
//        04-vaso-vestido-rendado\ (1.png..5.png, legenda.txt,
//        alt-text.txt, _preview.png). Sincroniza sozinha pro Drive.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const { formatarLegenda } = require('./formatar-legenda.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'instagram-posts', 'rodada-2026-12-01', '04-vaso-vestido-rendado');
const ID_PECA = 60;

const LEGENDA_TEXTO = `👗 **Vaso Vestido Rendado** 🤍
_Um vaso que também é escultura._

Esse aqui nasceu de uma pergunta simples: e se um vaso tivesse o caimento de um vestido? A "saia" evasê ganhou toda uma estampa de renda impressa à mão na argila ainda mole — cada florzinha, cada volta do desenho — e um buquê de rosinhas modeladas em relevo na cintura, como se fosse o detalhe de um cinto. O acabamento em rosa-argila fosco fecha a peça com um ar delicado, quase têxtil, mesmo sendo 100% cerâmica.

É peça única, modelada à mão — a textura da renda e as rosinhas nunca saem exatamente iguais de uma peça pra outra.

🤍 Pode ficar vazio, só pela forma, ou ganhar um arranjo de flores que combine com o rosa do esmalte.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer uma peça parecida, com a sua cara? Chama no direct.`;
const LEGENDA_HASHTAGS = '#vasoescultorico #ceramicaartesanal #modeladoamao #vasodeceramica #pecaunica #artesanatobrasileiro #decoracaoafetiva #presentecriativo #arteemceramica #feitoamao';

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });

  const produtos = P.carregarProdutos();
  const v = P.lerVariaveisCss();
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));

  const peca = produtos.find((p) => p.id === ID_PECA);
  if (!peca) throw new Error(`id ${ID_PECA} (Vaso Vestido Rendado) não encontrado em produtos.js`);

  const fotos = [peca.imagem, ...(peca.imagensExtras || [])].map((f) => path.join(P.RAIZ, f)).filter((f) => fs.existsSync(f));
  const fotosUris = fotos.map((f) => P.dataUri(f));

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

    const nome = P.nomeCurto(peca.nome);
    await salvar(
      P.slideCapa(v, fotosUris[0], nome, '50% 42%', peca, logoUri),
      'capa com a foto principal, selo e nome da peça',
      `${peca.nome}, vaso escultórico de cerâmica em formato de vestido, peça artesanal da Anasor Sobreira`
    );

    const destaques = P.extrairDestaques(peca.descricao || '');
    for (const [i, foto] of fotosUris.slice(1).entries()) {
      const legendaFoto = destaques[i] || P.LEGENDAS_FOTO_RESERVA[i % P.LEGENDAS_FOTO_RESERVA.length];
      const variante = (i % 3) + 1;
      await salvar(
        P.slideFotoPorVariante(variante, v, foto, legendaFoto, fotosUris, i + 1, logoUri),
        `foto extra (${path.basename(fotos[i + 1])}) — legenda "${legendaFoto}", layout ${variante}`,
        `${legendaFoto}: ${nome}, peça de cerâmica artesanal`
      );
    }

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
