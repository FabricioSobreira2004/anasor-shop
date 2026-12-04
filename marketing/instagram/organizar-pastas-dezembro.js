#!/usr/bin/env node
// ============================================================
// Organização fixa do Instagram (pedido explícito do Fabrício,
// 2026-12-04, modo autônomo): a partir de agora só existem DUAS pastas
// de conteúdo, numeradas em sequência, sem mais 1 pasta por rodada:
//   E:\projetos\site-mae\INSTAGRAM\STORIES\   (001.png, 002.png...)
//   E:\projetos\site-mae\INSTAGRAM\POSTS\     (001-nome\1.png..., legenda.txt, alt-text.txt)
//
// Este script roda 1 vez só: copia (nunca move) o material já pronto da
// rodada-2026-12-01 pras pastas novas, como os primeiros números, e cria
// o _CONTROLE.txt de cada pasta. As pastas antigas (instagram-posts\
// rodada-2026-12-01\...) NÃO são apagadas — ficam de arquivo/backup.
// Os geradores de stories/posts daqui pra frente (gerar-stories-
// dezembro.js, gerar-posts-dezembro.js) escrevem direto em STORIES\/
// POSTS\, continuando a numeração que este script começa.
//
// Como rodar:
//   cd marketing/instagram
//   node organizar-pastas-dezembro.js
// ============================================================

const fs = require('fs');
const path = require('path');

const RAIZ_SITE_MAE = path.resolve(__dirname, '..', '..', '..', 'site-mae');
const ORIGEM_RODADA = path.join(RAIZ_SITE_MAE, 'instagram-posts', 'rodada-2026-12-01');
const DEST_STORIES = path.join(RAIZ_SITE_MAE, 'INSTAGRAM', 'STORIES');
const DEST_POSTS = path.join(RAIZ_SITE_MAE, 'INSTAGRAM', 'POSTS');

function copiar(origem, destino) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origem, destino);
}

function main() {
  fs.mkdirSync(DEST_STORIES, { recursive: true });
  fs.mkdirSync(DEST_POSTS, { recursive: true });

  // ---- STORIES: só a pizza tem subpasta stories\ pronta (bruma-renda,
  // raku e vaso-vestido não têm — ver _LEIA-ME.txt da rodada). ----
  const storiesPizza = [
    ['1-abertura.png', '001.png'],
    ['2-prato-eu-amo-pizza.png', '002.png'],
    ['3-prato-noite-de-pizza.png', '003.png'],
    ['4-prato-margherita-ao-sol.png', '004.png'],
    ['5-encerramento.png', '005.png'],
  ];
  for (const [de, para] of storiesPizza) {
    copiar(path.join(ORIGEM_RODADA, '01-pizza', 'stories', de), path.join(DEST_STORIES, para));
  }

  // ---- POSTS: as 4 pastas da rodada, renumeradas 001-004, arquivos
  // 1.png.. já numerados do jeito certo — só copia (sem a subpasta
  // stories\ de dentro de 01-pizza, que já foi pra STORIES\ acima). ----
  const posts = [
    { origem: '01-pizza', destino: '001-pizza', fotos: 7 },
    { origem: '02-bruma-azul-e-renda-portuguesa', destino: '002-bruma-azul-e-renda-portuguesa', fotos: 6 },
    { origem: '03-vasos-raku', destino: '003-vasos-raku', fotos: 9 },
    { origem: '04-vaso-vestido-rendado', destino: '004-vaso-vestido-rendado', fotos: 5 },
  ];
  for (const post of posts) {
    const pastaOrigem = path.join(ORIGEM_RODADA, post.origem);
    const pastaDestino = path.join(DEST_POSTS, post.destino);
    fs.mkdirSync(pastaDestino, { recursive: true });
    for (let i = 1; i <= post.fotos; i += 1) {
      copiar(path.join(pastaOrigem, `${i}.png`), path.join(pastaDestino, `${i}.png`));
    }
    copiar(path.join(pastaOrigem, 'legenda.txt'), path.join(pastaDestino, 'legenda.txt'));
    copiar(path.join(pastaOrigem, 'alt-text.txt'), path.join(pastaDestino, 'alt-text.txt'));
  }

  // ---- _CONTROLE.txt de cada pasta ----
  const controleStories = `CONTROLE — INSTAGRAM\\STORIES
Atualizado em 2026-12-04. Numeração contínua, nunca reaproveitar número.

001-005 — Hora da Pizza (stories originais da rodada 2026-12-01) — claro — POSTADO
`;
  fs.writeFileSync(path.join(DEST_STORIES, '_CONTROLE.txt'), controleStories, 'utf8');

  const controlePosts = `CONTROLE — INSTAGRAM\\POSTS
Atualizado em 2026-12-04. Numeração contínua, nunca reaproveitar número.

001-pizza — Hora da Pizza (ids 47,48,50) — claro — POSTADO
002-bruma-azul-e-renda-portuguesa — Travessa Bruma Azul + Prato Renda Portuguesa (ids 14,16) — claro — POSTADO
003-vasos-raku — Vasos Raku + Kit dos 3 (ids 56-59) — escuro — POSTADO
004-vaso-vestido-rendado — Vaso Vestido Rendado (id 60), peça inédita — claro — A POSTAR
`;
  fs.writeFileSync(path.join(DEST_POSTS, '_CONTROLE.txt'), controlePosts, 'utf8');

  console.log(`OK: STORIES 001-005 e POSTS 001-004 organizados em ${path.join(RAIZ_SITE_MAE, 'INSTAGRAM')}`);
}

main();
