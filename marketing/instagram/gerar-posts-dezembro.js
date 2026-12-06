#!/usr/bin/env node
// ============================================================
// 6 posts novos de dezembro/2026 (pedido explícito do Fabrício, modo
// autônomo) — peças que ainda não têm post dedicado (conferido contra
// POSTS\_CONTROLE.txt e as pastas antigas de instagram-posts\). Nenhuma
// delas é usada também nas 6 sequências de stories desta rodada (ver
// gerar-stories-dezembro.js) — maximiza peças diferentes no mês.
//
// Intercala tema claro/escuro (pedido do Fabrício): escuro, claro,
// escuro, claro, escuro, claro.
//   005 Pote Âmbar e Meia-Noite (id 46)              — escuro
//   006 Prato Flor de Pessegueiro (id 9)              — claro
//   007 Kit 4 Casinhas de Fada Luminária (id 36)      — escuro
//   008 Terço de Mesa Grãos de Oração (id 42)         — claro
//   009 Kit 3 Xícaras de Café Terra Escura (id 32)    — escuro
//   010 Porta-Joias Jacaré das Águas Azuis (id 39)    — claro
//
// Claro: reaproveita o motor padrão v4 de gerar-posts.js (mesma receita
// de gerar-post-vaso-vestido.js: P.slideCapa, P.slideFotoPorVariante,
// P.slideConfianca, P.slideChamada) — peça de catálogo comum, sem
// conceito visual novo. Escuro: usa os slides de post de tema-escuro-
// dezembro.js (capa/foto/confiança/chamada "fumaça e cobre").
//
// Como rodar:
//   cd marketing/instagram
//   node gerar-posts-dezembro.js
//
// Saída: E:\projetos\site-mae\INSTAGRAM\POSTS\005..010 (1.png...,
// legenda.txt, alt-text.txt). Acrescenta ao _CONTROLE.txt existente.
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const T = require('./tema-escuro-dezembro.js');
const { removerFundoBranco } = require('./gerar-carrossel-historia.js');
const { formatarLegenda } = require('./formatar-legenda.js');
const { renderizarVerificado } = require('./verificar-logo-texto.js');

const SAIDA_RAIZ = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'POSTS');
const CONTROLE = path.join(SAIDA_RAIZ, '_CONTROLE.txt');

const PECAS = [
  {
    numero: '005', tema: 'escuro', id: 46, slug: 'pote-ambar-e-meia-noite', titulo: 'Pote Âmbar e Meia-Noite',
    eyebrow: 'Objetos Decorativos', tituloCapa: 'Âmbar por fora,<br>meia-noite por dentro', subCapa: 'A surpresa só aparece quando você abre',
    tituloChamada: 'Um tesouro<br>pra guardar tesouros', subChamada: 'Pote Âmbar e Meia-Noite · peça única',
    legenda: `🏺 **Pote Âmbar e Meia-Noite** 🌙
_Um degradê dourado por fora, uma surpresa azul-marinho por dentro._

Por fora, a tampa deste pote desce num esmalte dourado-âmbar até um aro bege natural na base — elegante, discreto. Só na hora de abrir é que vem a surpresa: por dentro, um azul-marinho profundo que ninguém esperava. O cabo esculpido em bolinha no topo da tampa fecha o acabamento com delicadeza.

Serve pra guardar pequenos tesouros — joias, chaves, docinhos — ou simplesmente pra ficar à vista como objeto decorativo sobre a mesa.

🌙 Peça assinada pela artesã: o acabamento reativo da queima torna essa combinação de cores impossível de repetir.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer uma peça parecida, com a sua cara? Chama no direct.`,
    hashtags: '#potedeceramica #ceramicaartesanal #decoracaodeinteriores #pecaunica #artesanatobrasileiro #esmaltereativo #objetodecorativo #presentecriativo #feitoamao #pecaassinada',
  },
  {
    numero: '006', tema: 'claro', id: 9, slug: 'prato-flor-de-pessegueiro', titulo: 'Prato Flor de Pessegueiro',
    legenda: `🌸 **Flor de Pessegueiro** 🍑
_Nasceu de uma tarde observando o pessegueiro do quintal._

Esse prato começou numa tarde de observar o pessegueiro do quintal abrir os primeiros botões depois do inverno. Sobre um fundo marfim acetinado, um ramo carregado de flores rosa-salmão — em botão e já aberta — se espalha em pinceladas soltas, quase de aquarela, com folhas verde-oliva pontuando o desenho. A borda em terracota natural, sem esmalte, fecha a peça com o contraste rústico que assina o ateliê.

Fica bem pendurado na parede, apoiado num aparador ou compondo a mesa posta — um presente pra quem gosta de ver a primavera chegar cedo em casa.

🍑 Torneado e pintado à mão, peça única.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer uma peça parecida? Chama no direct.`,
    hashtags: '#pratodecorativo #ceramicaartesanal #pintadoamao #floresderosa #decoracaodeparede #artesanatobrasileiro #pecaunica #presentecriativo #mesaposta #feitoamao',
  },
  {
    // 007: capa refeita (2026-12-06) — a 1ª foto do produto tem padding
    // cinza (recorte 4:5 do site) e a capa ficava "quebrada". Usa a
    // extra nº3 (índice 2, original 1600x900, as 4 casinhas lado a lado)
    // ampliada; a foto 0 (com padding) sai da sequência de slides.
    fotoCapa: 2, pularFotos: [0],
    capaPanoramica: { largura: 1700, x: -150, y: -30 },
    numero: '007', tema: 'escuro', id: 36, slug: 'kit-casinhas-de-fada-luminaria', titulo: 'Kit Casinhas de Fada Luminária',
    eyebrow: 'Conjuntos Artesanais', tituloCapa: 'Luz de fada,<br>depois que anoitece', subCapa: '4 casinhas, 4 telhados diferentes',
    tituloChamada: 'Leve um pouco<br>de encantamento', subChamada: 'Casinhas de Fada Luminária · peça única',
    legenda: `🏡 **Casinhas de Fada Luminária** ✨
_4 telhados diferentes, a mesma magia ao anoitecer._

Quatro casinhas de fada em miniatura, cada uma com um "telhado" esculpido num formato diferente — pétala, cogumelo, concha — e pequenos furos que deixam a luz de uma vela escapar por dentro, criando um efeito mágico quando anoitece. Decoradas com flores aplicadas e detalhes pintados à mão, são peças de fantasia pura.

Perfeitas pra quartos infantis, jardins de inverno ou mesas de centro que pedem um toque de encantamento.

✨ Um conjunto de 4 peças genuinamente únicas — nenhuma casinha do ateliê tem o mesmo telhado.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer encomendar um conjunto parecido? Chama no direct.`,
    hashtags: '#casinhadefada #ceramicaartesanal #luminariadeceramica #decoracaoinfantil #pintadoamao #artesanatobrasileiro #pecaunica #presentecriativo #feitoamao #kitdeceramica',
  },
  {
    numero: '008', tema: 'claro', id: 42, slug: 'terco-de-mesa-graos-de-oracao', titulo: 'Terço de Mesa Grãos de Oração',
    legenda: `🤍 **Terço de Mesa Grãos de Oração** 🙏
_Um convite pra pausar._

Um terço de mesa em contas de cerâmica crua, moldadas e enfiadas uma a uma à mão, com borlas de fio natural nas pontas. Mais do que decoração, é uma peça devocional pensada pra ficar à vista — numa mesa de cabeceira, um oratório ou um cantinho de oração em casa.

Um convite pra pausar: um objeto pra ter por perto na hora do terço, ou simplesmente como lembrança silenciosa de fé no dia a dia.

🙏 Cada conta foi moldada e enfiada manualmente, uma a uma, no mesmo cuidado artesanal de toda peça do ateliê — um presente especial para batizados, crismas, ou para quem gosta de manter a fé por perto.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Dúvidas ou quer encomendar? Chama no direct.`,
    hashtags: '#tercodemesa #ceramicaartesanal #pecadedevocao #feitoamao #presenteparabatizado #artesanatobrasileiro #pecaunica #fe #oratorio #decoracaocrista',
  },
  {
    numero: '009', tema: 'escuro', id: 32, slug: 'kit-3-xicaras-de-cafe-terra-escura', titulo: 'Kit 3 Xícaras de Café Terra Escura',
    eyebrow: 'Conjuntos Artesanais', tituloCapa: 'Café com<br>personalidade', subCapa: 'Kit de 6 peças, queimadas juntas',
    tituloChamada: 'Sirva o café<br>com estilo', subChamada: 'Xícaras Terra Escura · peça única',
    legenda: `☕ **Xícaras de Café Terra Escura** 🤎
_Pra servir um café com personalidade._

Três xícaras com pires em esmalte marrom-chocolate profundo, com o interior em branco cremoso — um kit clássico e sóbrio, perfeito pra servir um café especial pras visitas ou compor uma mesa de café da manhã com personalidade. As bordas irregulares dos pires foram deixadas propositalmente orgânicas, reforçando o caráter artesanal do conjunto.

☕ Um kit de 6 peças (3 xícaras + 3 pires) feito e queimado junto, garantindo harmonia entre elas — o tipo de presente que qualquer amante de café vai guardar com carinho.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer um kit parecido? Chama no direct.`,
    hashtags: '#xicaradecafe #ceramicaartesanal #kitdeceramica #presenteparaamantesdecafe #feitoamao #artesanatobrasileiro #pecaunica #mesadecafe #decoracaodecozinha #presentecriativo',
  },
  {
    numero: '010', tema: 'claro', id: 39, slug: 'porta-joias-jacare-aguas-azuis', titulo: 'Porta-Joias Jacaré das Águas Azuis',
    legenda: `🐊 **Porta-Joias Jacaré das Águas Azuis** 💍
_Um jacaré à beira do lago, pronto pra guardar seus anéis._

Um prato fundo em esmalte azul marmorizado — que lembra o movimento da água — ganha vida com um pequeno jacaré esculpido à mão, deitado à beira do "lago", e um pino que funciona como porta-anéis.

Uma peça cheia de personalidade pra guardar joias do dia a dia sobre a cômoda ou o criado-mudo, e também um mimo e tanto pra quem ama peças diferentes.

💍 Esculpida em detalhes, única no ateliê — não há outro jacaré igual a este.

🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**

📩 Quer uma peça parecida? Chama no direct.`,
    hashtags: '#portajoias #ceramicaartesanal #esculpidoamao #decoracaodivertida #artesanatobrasileiro #pecaunica #presentecriativo #feitoamao #jacare #organizadordejoias',
  },
];

async function gerarPostClaro(pagina, peca, produtos, v, logoUri, rostoUri) {
  const SAIDA = path.join(SAIDA_RAIZ, `${peca.numero}-${peca.slug}`);
  fs.mkdirSync(SAIDA, { recursive: true });

  const produto = produtos.find((p) => p.id === peca.id);
  if (!produto) throw new Error(`id ${peca.id} não encontrado em produtos.js`);
  const fotos = [produto.imagem, ...(produto.imagensExtras || [])].map((f) => path.join(P.RAIZ, f)).filter((f) => fs.existsSync(f));
  const fotosUris = fotos.map((f) => P.dataUri(f));

  const slides = [];
  const relatorio = [];
  const salvar = async (html, descricao, alt) => {
    const arquivo = `${slides.length + 1}.png`;
    const medicao = await renderizarVerificado(pagina, html, path.join(SAIDA, arquivo), P.LARGURA, P.ALTURA);
    relatorio.push({ arquivo: `${peca.numero}-${peca.slug}/${arquivo}`, ok: medicao.colisoes.length === 0 && medicao.desalinhados.length === 0, medicao });
    slides.push({ arquivo, descricao, alt });
  };

  const nome = P.nomeCurto(produto.nome);
  await salvar(
    P.slideCapa(v, fotosUris[0], nome, '50% 42%', produto, logoUri),
    'capa com a foto principal, selo e nome da peça',
    `${produto.nome}, peça de cerâmica artesanal da Anasor Sobreira`
  );

  const destaques = P.extrairDestaques(produto.descricao || '');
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
    `${nome} — @anasor.ceramica, link na bio`
  );

  return { SAIDA, slides, relatorio };
}

async function gerarPostEscuro(pagina, peca, produtos, medalhaoUri, rostoUri) {
  const SAIDA = path.join(SAIDA_RAIZ, `${peca.numero}-${peca.slug}`);
  fs.mkdirSync(SAIDA, { recursive: true });

  const produto = produtos.find((p) => p.id === peca.id);
  if (!produto) throw new Error(`id ${peca.id} não encontrado em produtos.js`);
  const fotos = [produto.imagem, ...(produto.imagensExtras || [])].map((f) => path.join(P.RAIZ, f)).filter((f) => fs.existsSync(f));
  const fotosUris = fotos.map((f) => P.dataUri(f));

  const slides = [];
  const relatorio = [];
  const salvar = async (html, descricao, alt) => {
    const arquivo = `${slides.length + 1}.png`;
    const medicao = await renderizarVerificado(pagina, html, path.join(SAIDA, arquivo), P.LARGURA, P.ALTURA);
    relatorio.push({ arquivo: `${peca.numero}-${peca.slug}/${arquivo}`, ok: medicao.colisoes.length === 0 && medicao.desalinhados.length === 0, medicao });
    slides.push({ arquivo, descricao, alt });
  };

  // capaPanoramica (opcional): usa uma foto horizontal sangrando até a
  // borda em vez da 1ª foto vertical (ver slideCapaEscuraPanoramica).
  const fotoCapaUri = fotosUris[peca.fotoCapa ?? 0];
  await salvar(
    peca.capaPanoramica
      ? T.slideCapaEscuraPanoramica(P.LARGURA, P.ALTURA, fotoCapaUri, peca.capaPanoramica, peca.eyebrow, peca.tituloCapa, peca.subCapa, medalhaoUri)
      : T.slideCapaEscura(P.LARGURA, P.ALTURA, fotoCapaUri, '50% 42%', peca.eyebrow, peca.tituloCapa, peca.subCapa, medalhaoUri),
    'capa com a foto principal, tema escuro "fumaça e cobre"',
    `${produto.nome}, peça de cerâmica artesanal da Anasor Sobreira`
  );

  // Etiqueta de chamada (nome + frase curta) no lugar da legenda solta
  // tirada de extrairDestaques() — ver cssEtiquetaChamada() em
  // tema-escuro-dezembro.js. fotoCapa (opcional) = índice da foto que
  // virou capa; ela sai da sequência de fotos pra não repetir.
  const nomeEtiqueta = P.nomeCurto(produto.nome);
  const fotosSlides = fotosUris.map((u, i) => ({ u, i })).filter(({ i }) => i !== (peca.fotoCapa ?? 0) && !(peca.pularFotos || []).includes(i));
  for (const [k, { u: foto, i }] of fotosSlides.entries()) {
    const frase = T.fraseEtiqueta(k, fotosSlides.length);
    await salvar(
      T.slideFotoEscura(P.LARGURA, P.ALTURA, foto, '50% 42%', nomeEtiqueta, frase, medalhaoUri),
      `foto extra (${path.basename(fotos[i])}) — etiqueta "${nomeEtiqueta} / ${frase}"`,
      `${produto.nome}, peça de cerâmica artesanal — ${frase.replace(' · link na bio', '')}`
    );
  }

  await salvar(
    T.slideConfiancaEscura(P.LARGURA, P.ALTURA, medalhaoUri, rostoUri),
    '"Por que comprar com a Anasor Sobreira" — frete, pagamento, envio, peça única (tema escuro)',
    'Por que comprar com a Anasor Sobreira: frete grátis para todo o Brasil, Pix/crédito/débito via Mercado Pago, envio em até 7 dias úteis, peça única'
  );
  await salvar(
    T.slideChamadaEscura(P.LARGURA, P.ALTURA, rostoUri, peca.tituloChamada, peca.subChamada, medalhaoUri),
    '"Link na bio" + rosto da Anasor (tema escuro)',
    `${produto.nome} — @anasor.ceramica, link na bio`
  );

  return { SAIDA, slides, relatorio };
}

async function main() {
  fs.mkdirSync(SAIDA_RAIZ, { recursive: true });

  const produtos = P.carregarProdutos();
  const v = P.lerVariaveisCss();
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));
  const assinaturaJpgUri = P.dataUri(path.resolve(P.RAIZ, '..', 'site-mae', 'Marca Anasor Sobreira.jpeg'));

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pagina, logoJpgUri);
    const medalhaoUri = await removerFundoBranco(pagina, assinaturaJpgUri);

    const linhasControle = [];
    const relatorioCompleto = [];
    // SO=005,007 regera só esses números (ajuste pontual sem mexer nos
    // outros); a linha do _CONTROLE.txt de cada post continua saindo de
    // PECAS inteiro pra seção não perder os que não foram regerados.
    const so = (process.env.SO || '').split(',').filter(Boolean);
    for (const peca of PECAS) {
      if (so.length && !so.includes(peca.numero)) { linhasControle.push(`${peca.numero}-${peca.slug} — ${peca.titulo} (id ${peca.id}) — ${peca.tema} — A POSTAR`); continue; }
      const resultado = peca.tema === 'escuro'
        ? await gerarPostEscuro(pagina, peca, produtos, medalhaoUri, rostoUri)
        : await gerarPostClaro(pagina, peca, produtos, v, logoUri, rostoUri);
      relatorioCompleto.push(...resultado.relatorio);
      // Se o post encolheu (ex.: 007 perdeu a foto com padding), apaga os
      // N.png antigos que sobrariam depois do último slide novo — senão o
      // Fabrício postaria um slide velho junto.
      for (const arq of fs.readdirSync(resultado.SAIDA)) {
        const m = arq.match(/^(\d+)\.png$/);
        if (m && Number(m[1]) > resultado.slides.length) fs.unlinkSync(path.join(resultado.SAIDA, arq));
      }

      const corpoFormatado = formatarLegenda(peca.legenda);
      fs.writeFileSync(path.join(resultado.SAIDA, 'legenda.txt'), `${corpoFormatado}\n\n${peca.hashtags}`, 'utf8');
      fs.writeFileSync(path.join(resultado.SAIDA, 'alt-text.txt'), resultado.slides.map((s, i) => `Slide ${i + 1} (${s.arquivo}): ${s.alt}`).join('\n'), 'utf8');

      const previewUris = resultado.slides.map((s) => P.dataUri(path.join(resultado.SAIDA, s.arquivo)));
      const ESCALA = 220;
      const alturaPreview = Math.round(ESCALA * P.ALTURA / P.LARGURA);
      const htmlPreview = `<!doctype html><html><head><style>*{margin:0;box-sizing:border-box;}body{width:${ESCALA * resultado.slides.length}px;height:${alturaPreview}px;display:flex;background:#111;}img{width:${ESCALA}px;height:${alturaPreview}px;object-fit:cover;border-right:2px solid #000;}</style></head><body>${previewUris.map((u) => `<img src="${u}">`).join('')}</body></html>`;
      await pagina.setViewportSize({ width: ESCALA * resultado.slides.length, height: alturaPreview });
      await pagina.setContent(htmlPreview, { waitUntil: 'networkidle' });
      await pagina.screenshot({ path: path.join(resultado.SAIDA, '_preview.png') });

      linhasControle.push(`${peca.numero}-${peca.slug} — ${peca.titulo} (id ${peca.id}) — ${peca.tema} — A POSTAR`);
      console.log(`${peca.numero}-${peca.slug}: ${resultado.slides.length} slides (${peca.tema})`);
    }

    // ---- Relatório de colisões (obrigatório, Parte 1 passo 3) ----
    for (const r of relatorioCompleto) {
      console.log(`${r.arquivo}: ${r.ok ? 'OK' : `FALHOU (colisões: ${r.medicao.colisoes.length}, desalinhados: ${r.medicao.desalinhados.length})`}`);
    }
    fs.writeFileSync(path.join(SAIDA_RAIZ, '_relatorio-colisoes-dezembro.json'), JSON.stringify(relatorioCompleto, null, 2), 'utf8');
    const falhasPosts = relatorioCompleto.filter((r) => !r.ok);
    if (falhasPosts.length) console.error(`\nATENÇÃO: ${falhasPosts.length} slide(s) de post com colisão/desalinhamento — ver _relatorio-colisoes-dezembro.json`);

    // ---- Atualiza o _CONTROLE.txt (substitui a seção desta rodada, não
    // acrescenta de novo — mesmo motivo de gerar-stories-dezembro.js). ----
    const controleAtual = fs.existsSync(CONTROLE) ? fs.readFileSync(CONTROLE, 'utf8') : '';
    const marcador = '--- Rodada dezembro/2026 (6 posts novos) ---';
    const indiceMarcador = controleAtual.indexOf(marcador);
    const controleBase = (indiceMarcador === -1 ? controleAtual : controleAtual.slice(0, indiceMarcador)).replace(/\n+$/, '\n');
    fs.writeFileSync(CONTROLE, `${controleBase}\n${marcador}\n${linhasControle.join('\n')}\n`, 'utf8');

    console.log(`\nOK: ${PECAS.length} posts novos em ${SAIDA_RAIZ}`);
  } finally {
    await navegador.close();
  }
}

main().catch((erro) => { console.error(erro); process.exit(1); });
