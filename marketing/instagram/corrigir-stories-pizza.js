#!/usr/bin/env node
// ============================================================
// Correção pontual dos 5 stories da pizza já publicados em
// E:\projetos\site-mae\INSTAGRAM\STORIES\001-005.png (pedido explícito
// do Fabrício, 2026-12-04, Parte 1: "a mesma checagem... nos da pizza
// que estão em STORIES"). Achado real: storyAbertura (001.png) tinha a
// MESMA causa-raiz do bug dos stories novos — ver o comentário em
// gerar-carrossel-pizza.js (badgeLogoStory) — e foi corrigida lá.
//
// Este script NÃO roda o carrossel de feed da pizza de novo (saída
// antiga em instagram-posts\rodada-2026-12-01\01-pizza\ fica intocada):
// só re-renderiza os 5 stories, já com a correção + a verificação
// automática logo×texto, direto em STORIES\001-005.png (sobrescrevendo
// nos MESMOS números).
//
// Como rodar:
//   cd marketing/instagram
//   node corrigir-stories-pizza.js
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const { storyAbertura, storyFatia, storyEncerramento, IDS_PIZZA } = require('./gerar-carrossel-pizza.js');
const { renderizarVerificado } = require('./verificar-logo-texto.js');

const SAIDA = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'STORIES');

async function main() {
  const produtos = P.carregarProdutos();
  const v = P.lerVariaveisCss();
  const logoJpgUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'));
  const rostoUri = P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg'));
  const pecas = IDS_PIZZA.map((id) => produtos.find((p) => p.id === id));
  const fotos = pecas.map((p) => P.dataUri(path.join(P.RAIZ, p.imagem)));

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const logoUri = await P.removerFundoLogo(pagina, logoJpgUri);

    const relatorio = [];
    const salvar = async (numero, html) => {
      const nome = String(numero).padStart(3, '0') + '.png';
      const medicao = await renderizarVerificado(pagina, html, path.join(SAIDA, nome), P.LARGURA, P.ALTURA_STORY);
      relatorio.push({ arquivo: nome, ok: medicao.colisoes.length === 0 && medicao.desalinhados.length === 0, medicao });
    };

    await salvar(1, storyAbertura(v, fotos[0], logoUri));
    await salvar(2, storyFatia(v, fotos[0], pecas[0].nome, logoUri));
    await salvar(3, storyFatia(v, fotos[1], pecas[1].nome, logoUri));
    await salvar(4, storyFatia(v, fotos[2], pecas[2].nome, logoUri));
    await salvar(5, storyEncerramento(v, logoUri, rostoUri));

    for (const r of relatorio) {
      console.log(`${r.arquivo}: ${r.ok ? 'OK' : `FALHOU (colisões: ${r.medicao.colisoes.length}, desalinhados: ${r.medicao.desalinhados.length})`}`);
      if (!r.ok) console.log(JSON.stringify(r.medicao, null, 2));
    }
    fs.writeFileSync(path.join(SAIDA, '_relatorio-colisoes-pizza.json'), JSON.stringify(relatorio, null, 2), 'utf8');
    console.log(`\nOK: 5 stories da pizza corrigidos/verificados em ${SAIDA}`);
  } finally {
    await navegador.close();
  }
}

main().catch((erro) => { console.error(erro); process.exit(1); });
