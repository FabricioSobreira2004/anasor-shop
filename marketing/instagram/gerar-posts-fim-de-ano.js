#!/usr/bin/env node
// ============================================================
// LEVA DE POSTS DE FEED "FIM DE ANO" — 18/12/2026 a 01/01/2027
// Pedido do Fabrício (2026-12-17, modo autônomo): 30 carrosséis novos
// (019–048), 2 por dia — 12h TEMÁTICO + 19h PEÇA —, e a refação do 008
// (terço mal enquadrado).
// REVISÃO 2026-12-18: encaixe da foto calculado pela caixa da peça e
// conferido slide a slide (_relatorio-encaixe-fim-de-ano.json), nenhum
// texto solto, laço de Natal pequeno, lupa na assinatura. O 018 passou a
// morar aqui. NÃO rode gerar-posts-natal.js: ele sobrescreveria o 018.
//
// Regras (do pedido + CLAUDE.md + _CONTROLE.txt):
//  - SEM preço (R$) em arte e legenda; CTA "Valores e compra no link da
//    bio" + "Chama no direct" em todo post; último slide sempre o CTA
//    com frete grátis + Pix/cartão + selos da loja;
//  - SEM foto real da Anasor (rosto, corpo, mão, avental): só a
//    ilustração quem-somos.jpg. A lista FOTOS_PROIBIDAS abaixo trava o
//    script se alguém colocar uma dessas fotos num slide;
//  - Anjos de Luz: não são peça única (feitos em quantidade) e a
//    legenda sempre cita Batizado e Primeira Eucaristia;
//  - nunca prometer data de entrega de Natal: prazo "combine no direct";
//  - só peça com disponivel !== false (o script confere e para).
//
// Como rodar (Chrome do sistema — o cache de navegadores do Playwright
// não está instalado nesta máquina e o pedido veta instalar coisa pesada):
//   cd marketing/instagram
//   node gerar-posts-fim-de-ano.js               (tudo: 008, 018, 019–048)
//   SO=020,008 node gerar-posts-fim-de-ano.js    (só alguns)
//   SEM_FOLHA=1 ...                              (pula a folha geral)
// ============================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const P = require('./gerar-posts.js');
const F = require('./fim-de-ano-slides.js');
const E = require('./encaixe-foto.js');
const { removerFundoBranco } = require('./gerar-carrossel-historia.js');
const { renderizarVerificado, gravarComRetentativa } = require('./verificar-logo-texto.js');
const { formatarLegenda } = require('./formatar-legenda.js');

const SAIDA_RAIZ = path.resolve(P.RAIZ, '..', 'site-mae', 'INSTAGRAM', 'POSTS');
const CONTROLE = path.join(SAIDA_RAIZ, '_CONTROLE.txt');
const FOTOS_NOVAS = path.resolve(P.RAIZ, '..', 'site-mae', 'fotos-2026-11-24');
const { W, H } = F;

const cat = (a) => path.join(P.RAIZ, 'img', 'produtos', a);
const ext = (a) => path.join(P.RAIZ, 'img', 'produtos', 'angulos-extras', a);
const nova = (a) => path.join(FOTOS_NOVAS, a);
const atelie = (a) => path.join(P.RAIZ, 'img', 'atelie', a);

// Fotos em que a Anasor aparece (rosto, corpo, mão ou o avental dela):
// pedido explícito — ela é tímida, nenhuma pode ir pro feed.
const FOTOS_PROIBIDAS = [/anasor-modelando/, /estante-anjos-crus/, /forno-anjos-crus-com-anasor/, /do-barro-a-luz-1-barro/, /do-barro-a-luz-2-forno/];

const RODAPE = `🚚 Frete grátis para todo o Brasil
💳 Pix, crédito ou débito
🤎 Valores e compra no **link da bio**`;

// ============================================================
// ROTEIRO — ordem de data. "esquecida" = peça que nunca teve post de
// feed (cruzado com o _CONTROLE.txt 001–018) e fica no fim da loja.
// ============================================================
// Regra da loja: quem cita Anjo de Luz cita também Batizado e Primeira
// Eucaristia — a legenda original do 018 não citava.
const POST_018 = { ...require('./gerar-posts-natal.js').POSTS.find((p) => p.numero === '018') };
POST_018.legenda = POST_018.legenda.replace('Nas fotos, os Anjos de Luz pelo caminho todo.', 'Nas fotos, os Anjos de Luz pelo caminho todo: lembrancinhas de Natal, Batizado e Primeira Eucaristia.');
const POSTS = [
  // ----------------------------------------------------------- 008
  {
    numero: '008', slug: 'terco-de-mesa-graos-de-oracao', refeito: true, tema: 'creme', tipo: 'PEÇA',
    titulo: 'Terço de Mesa Grãos de Oração (refeito)', ids: [42],
    slides: [
      { tipo: 'capa', chip: 'Presente com fé', foto: ext('terco-de-mesa-graos-de-oracao-2.jpg'), titulo: 'Fé por perto,<br>conta a conta', sub: 'Terço de Mesa Grãos de Oração' },
      { tipo: 'zoom', foto: ext('terco-de-mesa-graos-de-oracao-2.jpg'), foco: [0.6, 0.5], lenteFracao: 0.22, rotulo: 'Uma a uma', texto: 'Cada conta de cerâmica crua foi moldada e enfiada à mão.', titulo: 'Contas moldadas à mão', sub: 'Com borlas de fio natural nas pontas' },
      { tipo: 'praQuem', foto: ext('terco-de-mesa-graos-de-oracao-2.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'heart', para: 'Pra avó', texto: 'A fé dela, à vista na mesa de cabeceira.' },
        { icone: 'droplet', para: 'Batizado e crisma', texto: 'Um presente cheio de significado.' },
        { icone: 'house', para: 'Cantinho de oração', texto: 'Pra quem tem um oratório em casa.' },
      ] },
      { tipo: 'vitrine', foto: ext('terco-de-mesa-graos-de-oracao-2.jpg'), nome: 'Terço de Mesa Grãos de Oração', frase: 'Peça única, feita à mão' },
      { tipo: 'cta', titulo: 'Um convite<br>pra pausar', direct: 'Dúvidas ou encomendas? Chama no direct' },
    ],
    legenda: `🙏 **Terço de Mesa Grãos de Oração** 🤍
_Fé por perto, conta a conta._

Um terço de mesa em contas de cerâmica crua, moldadas e enfiadas uma a uma à mão, com borlas de fio natural nas pontas. Foi pensado pra ficar à vista — na mesa de cabeceira, num oratório ou num cantinho de oração em casa.

🎁 Presente com significado: pra avó, pra quem vai batizar ou crismar, ou pra quem gosta de manter a fé por perto.

✨ Peça única, feita à mão no ateliê — quando ela for, não vai ter outra igual.

${RODAPE}

📩 Dúvidas ou quer encomendar? Chama no direct.`,
    hashtags: '#tercodemesa #presentecomfe #presentedenatal #ceramicaartesanal #feitoamao #pecaunica #presenteparabatizado #oratorio #decoracaocrista #artesanatobrasileiro',
  },

  // ----------------------------------------------------------- 018
  // legenda e hashtags continuam as do roteiro original (Natal); só os
  // slides passaram pro padrão desta revisão.
  {
    ...POST_018,
    numero: '018', refeito: true, tipo: 'TEMÁTICO',
    slides: [
      { tipo: 'capa', chip: 'Bastidores do ateliê', foto: nova('anjos/4-esmaltados/anjo-cone-1.jpg'), titulo: 'Por trás de<br>cada presente', sub: 'Do barro à caixinha de presente' },
      { tipo: 'etapa', chip: 'Do barro ao presente', numero: 1, foto: nova('anjos/3-biscoito/anjos-biscoito-mesa-2.jpg'), titulo: 'Modelado à mão', texto: 'Cada peça começa como um pedacinho de barro, moldado sem pressa.' },
      { tipo: 'etapa', chip: 'Do barro ao presente', numero: 2, foto: nova('anjos/3-biscoito/forno-biscoito-vista-cima-1.jpg'), titulo: 'Vai ao forno', texto: 'A primeira queima transforma o barro em cerâmica de verdade.' },
      { tipo: 'etapa', chip: 'Do barro ao presente', numero: 3, foto: nova('anjos/4-esmaltados/anjo-cone-5.jpg'), titulo: 'Esmaltado e queimado de novo', texto: 'O esmalte e a segunda queima dão o acabamento final.' },
      { tipo: 'etapa', chip: 'Do barro ao presente', numero: 4, foto: nova('anjos/5-embalagem/embalagem-5.jpg'), titulo: 'Embalado com carinho', texto: 'Caixinha, laço e o cartão do ateliê: pronto pra presentear.' },
      { tipo: 'mensagem', ornamento: 'medalhao', titulo: 'Cada presente passa<br>pelas mãos dela', texto: 'Do primeiro toque no barro até o laço da caixinha, uma peça de cada vez, no tempo que o barro pede.', assinatura: 'Feito à mão pela Anasor' },
      { tipo: 'cta', titulo: 'Presente feito à mão<br>tem outra história', anjo: true, direct: 'Encomendas pro Natal? Chama no direct' },
    ],
  },

  // ======================================================= 18/12
  {
    numero: '019', slug: 'natal-faltam-7-dias', data: '18/12', hora: '12h', tema: 'noite', tipo: 'TEMÁTICO',
    titulo: 'Contagem regressiva: faltam 7 dias pro Natal', ids: [20, 30, 12, 38, 34, 54],
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Contagem regressiva', foto: ext('caneca-surpresa-gatinho-3.jpg'), titulo: 'Faltam 7 dias', sub: 'Ainda dá tempo de presentear com algo feito à mão' },
      { tipo: 'contagem', chip: 'Natal feito à mão', numero: '7', rotulo: 'dias pro Natal', titulo: 'Presente com história<br>ainda dá tempo', sub: 'Escolha hoje e <b>combine o prazo no direct</b>', fotos: [
        { foto: cat('anjo-de-luz-medio.webp') },
        { foto: ext('saboneteira-folha-com-passaro-dourado-2.jpg') },
        { foto: cat('kit-3-potinhos-maca.jpg') },
      ] },
      { tipo: 'mosaico', chip: 'Ideias de última hora', titulo: 'Um presente pra cada pessoa', itens: [
        { nome: 'Pra quem ama café', foto: cat('caneca-passaro-no-galho.jpg') },
        { nome: 'Pro casal', foto: ext('prato-serenata-a-dois-2.jpg') },
        { nome: 'Pro amigo secreto', foto: cat('saboneteira-folha-com-passaro-dourado.jpg') },
        { nome: 'Pra quem cozinha', foto: ext('kit-3-potinhos-maca-2.jpg') },
      ], rodape: 'Peças únicas: quando vendem, não tem outra igual' },
      { tipo: 'checklist', chip: 'Sem correria', titulo: 'O presente perfeito<br>em 4 passos', foto: nova('anjos/5-embalagem/embalagem-5.jpg'), itens: [
        '<b>Escolha</b> a peça no link da bio',
        '<b>Pague</b> no Pix, crédito ou débito',
        '<b>Frete grátis</b> pra todo o Brasil',
        '<b>Prazo?</b> Combine no direct',
      ], rodape: 'Chega embalada com carinho, pronta pra presentear' },
      { tipo: 'cta', titulo: 'Faltam 7 dias.<br>Garanta o seu.', direct: 'Quer saber o prazo pra sua cidade? Chama no direct' },
    ],
    legenda: `⏳ **Faltam 7 dias pro Natal** 🎄
_Ainda dá tempo de presentear com algo feito à mão._

Presente feito à mão tem história — e ninguém mais vai ter um igual. Algumas ideias do ateliê pra fechar a sua lista:

☕ **Pra quem ama café:** Caneca Pássaro no Galho Florido
💞 **Pro casal:** Prato Serenata a Dois
🎁 **Pro amigo secreto:** Saboneteira Folha e Pássaro Dourado
🍎 **Pra quem cozinha:** Kit 3 Maçãs Guardiãs do Pomar
👼 **Pra iluminar a ceia:** Anjos de Luz — que também viram lembrancinha de Batizado e de Primeira Eucaristia

✅ Escolha no link da bio, pague no Pix ou cartão e receba com frete grátis, embalado com carinho.

${RODAPE}

📩 Quer saber o prazo de envio pra sua cidade? Chama no direct antes de fechar o pedido.`,
    hashtags: '#contagemregressiva #presentedenatal #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #pecaunica #ideiasdepresente #natal2026 #artesanatobrasileiro',
  },
  {
    numero: '020', slug: 'caneca-passaro-no-galho-florido', data: '18/12', hora: '19h', tema: 'creme', tipo: 'PEÇA',
    titulo: 'Caneca Pássaro no Galho Florido — pra quem ama café', ids: [30], esquecida: 'nunca teve post; caneca escultórica rara, perdida entre as canecas do fim da loja',
    slides: [
      { tipo: 'capa', chip: 'Presente pra quem ama café', foto: cat('caneca-passaro-no-galho.jpg'), titulo: 'O café ganhou<br>um passarinho', sub: 'Caneca Pássaro no Galho Florido' },
      { tipo: 'zoom', foto: cat('caneca-passaro-no-galho.jpg'), foco: [0.25, 0.5], lenteFracao: 0.24, rotulo: 'O galho é a alça', texto: 'O passarinho pousa num galho esculpido à mão, com brotos vermelhos.', titulo: 'Escultura que vai pra mesa', sub: 'Um detalhe raro numa caneca de uso diário' },
      { tipo: 'praQuem', foto: ext('caneca-passaro-no-galho-3.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'coffee', para: 'Pra quem ama café', texto: 'O primeiro gole do dia fica mais bonito.' },
        { icone: 'bird', para: 'Pra quem ama passarinho', texto: 'Uma pequena cena de jardim na mão.' },
        { icone: 'gift', para: 'Pro amigo secreto', texto: 'Aquele que "já tem tudo" não tem esta.' },
      ] },
      { tipo: 'ficha', foto: cat('caneca-passaro-no-galho.jpg'), titulo: 'Por que ela é especial', linhas: [
        ['Técnica', 'Escultura aplicada à mão'],
        ['Esmalte', 'Degradê verde-escuro ao preto'],
        ['Na queima', 'Gotejamento natural do esmalte'],
        ['Exclusiva', 'Peça única, sem repetição'],
      ] },
      { tipo: 'cta', titulo: 'Leve o passarinho<br>pra casa', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `☕ **Caneca Pássaro no Galho Florido** 🐦
_O café ganhou um passarinho._

Um passarinho pousa sobre um galho ramificado que forma a própria alça da caneca — a peça inteira vira uma pequena cena de jardim. O esmalte em degradê de verde-escuro ao preto, com o gotejamento natural da queima, contrasta com os brotos vermelhos do galho.

🎁 **Presente de Natal pra quem ama café** (ou pra quem ama passarinho). É escultura aplicada à mão numa caneca de uso diário — coisa rara de encontrar.

✨ Peça única: quando ela for, não vai ter outra igual.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#canecaartesanal #presentedenatal #presentepraquemamacafe #ceramicaartesanal #feitoamao #pecaunica #cafecomarte #natalartesanal #passaros #artesanatobrasileiro',
  },

  // ======================================================= 19/12
  {
    numero: '021', slug: 'natal-ja-vai-pronto-pra-presentear', data: '19/12', hora: '12h', tema: 'creme', tipo: 'TEMÁTICO',
    titulo: 'Embalagem do ateliê — já vai pronto pra presentear', ids: [53, 54, 55],
    slides: [
      { tipo: 'capa', layout: 'topo', foto: nova('anjos/5-embalagem/embalagem-4.jpg'), titulo: 'Já vai pronto<br>pra presentear' },
      { tipo: 'zoom', chip: 'Detalhe da embalagem', foto: nova('anjos/5-embalagem/embalagem-5.jpg'), foco: [0.5, 0.375], lenteFracao: 0.42, rotulo: 'Laço no topo', texto: 'A caixinha fecha com um laço, do jeito que presente tem que chegar.', titulo: 'Caixinha, laço e cartão', sub: 'Nas fotos, a embalagem dos Anjos de Luz' },
      { tipo: 'vitrine', chip: 'Cartão do ateliê', foto: nova('anjos/5-embalagem/embalagem-2.jpg'), nome: 'Com o cartão do ateliê', frase: 'Pra quem recebe saber a origem' },
      { tipo: 'checklist', chip: 'O que chega na sua casa', titulo: 'Abriu, presenteou', foto: nova('anjos/4-esmaltados/anjo-plaquinha-2.jpg'), itens: [
        'Peça <b>feita à mão</b> no ateliê',
        'Embalada com <b>cuidado</b>',
        '<b>Cartão</b> do ateliê junto',
        '<b>Frete grátis</b> pra todo o Brasil',
      ], rodape: 'Pague no Pix, crédito ou débito' },
      { tipo: 'cta', titulo: 'Presente que já<br>chega bonito', anjo: true, direct: 'Quer confirmar o prazo? Chama no direct' },
    ],
    legenda: `🎁 **Já vai pronto pra presentear** 🎀
_Caixinha, laço e o cartão do ateliê._

Sabe aquela correria de embrulhar presente na véspera? Aqui não precisa: as peças saem do ateliê embaladas com carinho, prontas pra entregar.

Nas fotos, a embalagem dos Anjos de Luz — a caixinha com laço e o cartão do ateliê, que conta pra quem recebe de onde veio aquele presente. (Os Anjos também viram lembrancinha de Batizado e de Primeira Eucaristia.)

✅ Peça feita à mão
✅ Embalada com cuidado
✅ Cartão do ateliê junto
✅ Frete grátis pra todo o Brasil

${RODAPE}

📩 Quer saber o prazo pra sua cidade antes do Natal? Chama no direct.`,
    hashtags: '#embalagemdepresente #presentedenatal #prontoparapresentear #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #anjodeluz #lembrancinhadebatizado #artesanatobrasileiro',
  },
  {
    numero: '022', slug: 'kit-4-canequinhas-arlequim', data: '19/12', hora: '19h', tema: 'noite', tipo: 'PEÇA',
    titulo: 'Kit 4 Canequinhas Arlequim Marmorizado — uma pra cada pessoa', ids: [23], esquecida: 'nunca teve post; kit colorido escondido no meio dos conjuntos, foto do site pequena',
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Presente pra família', foto: cat('kit-4-canequinhas-marmorizadas.jpg'), titulo: 'Uma pra cada pessoa', sub: 'Kit 4 Canequinhas Arlequim Marmorizado' },
      { tipo: 'macro', chip: 'Bem de perto', foto: ext('kit-4-canequinhas-marmorizadas-2.jpg'), foco: [0.3, 0.66], lenteFracao: 0.46, titulo: 'O desenho nasce<br>no acaso do forno', sub: 'Kit 4 Canequinhas Arlequim Marmorizado' },
      { tipo: 'tresJeitos', chip: '3 jeitos de presentear', titulo: '3 jeitos de presentear', foto: cat('kit-4-canequinhas-marmorizadas.jpg'), itens: [
        { icone: 'users', titulo: 'Em grupo', texto: 'Uma canequinha pra cada pessoa especial.' },
        { icone: 'house', titulo: 'Pra casa toda', texto: 'O café dos quatro, cada um com a sua.' },
        { icone: 'palette', titulo: 'Mesa colorida', texto: 'Cor forte pra mesa de fim de ano.' },
      ] },
      { tipo: 'macro', chip: 'Nenhuma repete', foto: ext('kit-4-canequinhas-marmorizadas-3.jpg'), foco: [0.44, 0.545], lenteFracao: 0.5, titulo: 'Marmorizado de verdade', sub: 'Amarelo, vinho, azul-marinho e terracota se misturam na queima' },
      { tipo: 'cta', titulo: 'Quatro peças,<br>um kit só seu', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🎨 **Kit 4 Canequinhas Arlequim Marmorizado** ☕
_Uma pra cada pessoa especial._

Quatro canequinhas de pequeno porte, cada uma com uma mistura única de amarelo, vinho, azul-marinho e terracota marmorizados na queima. Nenhuma repete o desenho da outra — mesmo nascendo do mesmo lote de esmalte.

🎁 **Presente de Natal pra família:** dê o kit inteiro pra casa toda ou separe uma canequinha pra cada pessoa querida.

✨ O padrão marmorizado depende do acaso do forno: este conjunto de quatro não vai se repetir.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#canecaartesanal #presentedenatal #presenteparafamilia #ceramicaartesanal #feitoamao #pecaunica #marmorizado #cafecomarte #natalartesanal #artesanatobrasileiro',
  },

  // ======================================================= 20/12
  {
    numero: '023', slug: 'natal-presente-pra-quem-tem-tudo', data: '20/12', hora: '12h', tema: 'noite', tipo: 'TEMÁTICO',
    titulo: 'Presente pra quem tem tudo — peças únicas', ids: [7, 2, 8, 5, 6, 3],
    slides: [
      { tipo: 'capa', chip: 'Presente pra quem tem tudo', foto: cat('vaso-escultorico-copos-de-leite-em-flor.jpg'), titulo: 'Pra quem já<br>tem tudo', sub: 'Uma peça que ninguém mais vai ter' },
      { tipo: 'mosaico', chip: 'Peças únicas', titulo: 'Só existe uma de cada', itens: [
        { nome: 'Copos-de-Leite em Flor', foto: cat('vaso-escultorico-copos-de-leite-em-flor.jpg') },
        { nome: 'Buquê de Calla Rubra', foto: cat('prato-buque-de-calla-rubra.jpg') },
        { nome: 'Manto de Folhas', foto: cat('vaso-escultorico-manto-de-folhas.jpg') },
        { nome: 'Pavão Real', foto: ext('prato-pavao-real-4.jpg') },
      ], rodape: 'Quando vendem, não tem outra igual' },
      { tipo: 'checklist', chip: 'Por que peça única', titulo: 'O presente que<br>não tem repetido', foto: ext('vaso-escultorico-manto-de-folhas-7.jpg'), itens: [
        '<b>Não existe</b> outra igual',
        'Feita à mão, <b>do barro ao forno</b>',
        'Tem <b>história</b> pra contar',
        'Leva o <b>carinho</b> de quem escolheu',
      ], rodape: 'Uma peça com a cara de quem recebe' },
      { tipo: 'combina', chip: 'Pra quem ama arte', titulo: 'Arte pra parede<br>ou pro aparador', itens: [
        { nome: 'Silhueta e Poesia', texto: 'Vaso escultórico em massa preta', foto: cat('vaso-escultorico-silhueta-e-poesia.jpg') },
        { nome: 'Cerejeira Coral', texto: 'Prato pintado à mão, assinado', foto: ext('prato-cerejeira-coral-6.jpg') },
      ] },
      { tipo: 'zoom', chip: 'Assinada pela artesã', foto: cat('prato-pavao-real.jpg'), marca: [0.62, 0.54], fotoLente: ext('prato-pavao-real-3.jpg'), foco: [0.53, 0.54], lenteFracao: 0.28, rotulo: 'A assinatura', texto: 'Na borda do prato, o nome de quem pintou.', titulo: 'Assinada pela artesã', sub: 'Prato Decorativo Pavão Real' },
      { tipo: 'cta', titulo: 'Presente que<br>ninguém mais tem', direct: 'Quer ajuda pra escolher? Chama no direct' },
    ],
    legenda: `🎁 **Presente pra quem já tem tudo** ✨
_Uma peça que ninguém mais vai ter._

Tem sempre alguém na lista que "já tem tudo". A saída é dar o que não existe em lugar nenhum: uma peça única, feita à mão.

🌿 **Vaso Copos-de-Leite em Flor** — as flores fazem parte do vaso
🌺 **Prato Buquê de Calla Rubra** — modelado e pintado à mão
🍂 **Vaso Manto de Folhas** — bronze escuro que recolhe a luz
🦚 **Prato Pavão Real** — assinado pela artesã
🖤 **Vaso Silhueta e Poesia** e 🌸 **Prato Cerejeira Coral** — pra quem ama arte

Cada uma é única: quando vende, não tem outra igual.

${RODAPE}

📩 Ficou em dúvida? Conta pra quem é o presente no direct que a gente ajuda a escolher.`,
    hashtags: '#presenteunico #presentedenatal #presentepraquemtemtudo #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #pecaunica #decoracaocomarte #artesanatobrasileiro',
  },
  {
    numero: '024', slug: 'prato-serenata-a-dois', data: '20/12', hora: '19h', tema: 'creme', tipo: 'PEÇA',
    titulo: 'Prato Serenata a Dois — presente pra casal', ids: [12], esquecida: 'nunca teve post; prato de duas figuras (mais raro), sem destaque na lista de pratos',
    slides: [
      { tipo: 'capa', layout: 'topo', foto: ext('prato-serenata-a-dois-2.jpg'), titulo: 'Um presente<br>pra quem ama a dois' },
      { tipo: 'macro', chip: 'O casal', foto: cat('prato-serenata-a-dois.jpg'), foco: [0.65, 0.47], lenteFracao: 0.62, titulo: 'Dois pássaros em conversa', sub: 'Penas vermelhas, azuis e douradas, pintadas à mão' },
      { tipo: 'praQuem', foto: ext('prato-serenata-a-dois-2.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'heart', para: 'Pro casal', texto: 'Pra quem casou, noivou ou faz bodas.' },
        { icone: 'users', para: 'Pros pais', texto: 'Dois passarinhos que seguem juntos.' },
        { icone: 'house', para: 'Casa nova', texto: 'Sala de jantar ou aparador.' },
      ] },
      { tipo: 'tresJeitos', chip: 'Onde fica lindo', titulo: 'Onde fica lindo', foto: ext('prato-serenata-a-dois-2.jpg'), itens: [
        { icone: 'image', titulo: 'Na parede', texto: 'Pendurado como um quadro redondo.' },
        { icone: 'sofa', titulo: 'No aparador', texto: 'Apoiado num cavalete, à vista.' },
        { icone: 'utensils', titulo: 'Na sala de jantar', texto: 'Arte perto da mesa da família.' },
      ] },
      { tipo: 'zoom', chip: 'Assinada pela artesã', foto: ext('prato-serenata-a-dois-2.jpg'), marca: [0.61, 0.462], fotoLente: ext('prato-serenata-a-dois-5.jpg'), foco: [0.59, 0.486], lenteFracao: 0.22, rotulo: 'A assinatura', texto: 'Na borda do prato, o nome de quem pintou.', titulo: 'Assinada pela artesã', sub: 'Prato Decorativo Serenata a Dois' },
      { tipo: 'cta', titulo: 'Uma serenata<br>pra sua casa', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `💞 **Prato Serenata a Dois** 🐦
_Um presente pra quem ama a dois._

Pintado a partir da cena de dois pássaros que pareciam conversar de um galho a outro, num fim de tarde de quintal. Um casal em penas vermelhas, azuis e douradas se equilibra entre ramos de botões dourados, sobre fundo marfim — torneado e pintado à mão no ateliê.

🎁 **Presente de Natal pro casal**, pros pais ou pra quem acabou de mudar de casa. Fica lindo na parede, no aparador ou na sala de jantar.

✨ É uma peça de duas figuras, mais rara na produção do ateliê — e única: não vai ter outra igual.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#pratodecorativo #presentedenatal #presenteparacasal #ceramicaartesanal #pintadoamao #feitoamao #pecaunica #decoracaocomarte #natalartesanal #artesanatobrasileiro',
  },

  // ======================================================= 21/12
  {
    numero: '025', slug: 'anjos-de-luz-lembrancinhas', data: '21/12', hora: '12h', tema: 'creme', tipo: 'TEMÁTICO',
    titulo: 'Anjos de Luz — lembrancinha de Natal, Batizado e 1ª Eucaristia', ids: [53, 54, 55],
    slides: [
      { tipo: 'capa', chip: 'Lembrancinhas', foto: cat('anjo-de-luz-medio.webp'), titulo: 'Lembrancinhas<br>que iluminam', sub: 'Natal, Batizado e Primeira Eucaristia' },
      { tipo: 'antesDepois', chip: 'Antes e depois da luz', titulo: 'Acenda a velinha', itens: [
        { rotulo: 'De dia', icone: 'sun', foto: nova('anjos/4-esmaltados/anjo-plaquinha-1.jpg') },
        { rotulo: 'Com a velinha', icone: 'flame', foto: cat('anjo-de-luz-silhueta.webp') },
      ], rodape: 'A luz escapa pelos furinhos e o anjo brilha' },
      { tipo: 'mosaico', chip: '3 modelos', titulo: 'Escolha o seu anjo', itens: [
        { nome: 'Grande', foto: nova('anjos/4-esmaltados/anjo-cone-5.jpg') },
        { nome: 'Médio', foto: cat('anjo-de-luz-medio.webp') },
        { nome: 'Silhueta', foto: nova('anjos/4-esmaltados/anjo-plaquinha-2.jpg') },
      ], rodape: 'Feitos um a um, em quantidade, pra lembrancinha' },
      { tipo: 'tresJeitos', chip: 'Pra cada ocasião', titulo: 'Uma luz pra cada ocasião', foto: ext('anjo-de-luz-medio-3.webp'), itens: [
        { icone: 'star', titulo: 'Natal', texto: 'Na ceia, no presépio ou de presente.' },
        { icone: 'droplet', titulo: 'Batizado', texto: 'Lembrancinha que os padrinhos guardam.' },
        { icone: 'cross', titulo: '1ª Eucaristia', texto: 'Um anjo pra marcar o dia.' },
      ] },
      { tipo: 'cta', titulo: 'Um anjo pra<br>cada convidado', anjo: true, direct: 'Precisa de vários? Combine quantidade e prazo no direct' },
    ],
    legenda: `👼 **Anjos de Luz: lembrancinhas que iluminam** ✨
_Natal, Batizado e Primeira Eucaristia._

Os Anjos de Luz são moldados um a um no ateliê e ganham uma abertura pra velinha: quando ela acende, a luz escapa pelos furinhos e o anjo brilha.

São 3 modelos — Grande, Médio e Silhueta — e eles são feitos em quantidade justamente pra virar lembrancinha:

🎄 **Natal:** na mesa da ceia, no presépio ou de presente
💧 **Batizado:** a lembrancinha que os padrinhos e convidados guardam
✝️ **Primeira Eucaristia:** um anjo pra marcar o dia

🎁 Vão embalados pra presente, com o cartão do ateliê.

${RODAPE}

📩 Precisa de vários pra lembrancinha? Chama no direct pra combinar quantidade e prazo.`,
    hashtags: '#anjodeluz #lembrancinhadebatizado #primeiraeucaristia #lembrancinhasdeeucaristia #presentedenatal #natalartesanal #feitoamao #ceramicaartesanal #lembrancinhas #artesanatobrasileiro',
  },
  {
    numero: '026', slug: 'vaso-escultorico-elo-noturno', data: '21/12', hora: '19h', tema: 'noite', tipo: 'PEÇA',
    titulo: 'Vaso Escultórico Elo Noturno — presente com presença', ids: [45], esquecida: 'nunca teve post; foto do site escura/pequena, peça gráfica que foge do floral',
    slides: [
      { tipo: 'capa', chip: 'Pra quem tem estilo', foto: cat('vaso-escultorico-preto-com-alcas-em-elo.jpg'), titulo: 'Presente com<br>presença', sub: 'Vaso Escultórico Elo Noturno' },
      { tipo: 'zoom', foto: cat('vaso-escultorico-preto-com-alcas-em-elo.jpg'), foco: [0.15, 0.52], lenteFracao: 0.28, rotulo: 'Alças em elo', texto: 'Correntes esculpidas à mão, elo por elo, dos dois lados.', titulo: 'Preto espelhado,<br>alças de corrente', sub: 'O vidrado reflete a luz do ambiente' },
      { tipo: 'checklist', chip: 'Pra quem é', titulo: 'Pra quem foge<br>do óbvio', foto: ext('vaso-escultorico-preto-com-alcas-em-elo-2.jpg'), itens: [
        'Ama decoração <b>contemporânea</b>',
        'Quer um <b>ponto focal</b> na sala',
        'Tem um <b>hall</b> pedindo uma peça',
        'Prefere <b>gráfico</b> ao floral',
      ], rodape: 'Peça escultórica e única' },
      { tipo: 'vitrine', foto: ext('vaso-escultorico-preto-com-alcas-em-elo-2.jpg'), nome: 'Vaso Elo Noturno', frase: 'Peça única, feita à mão' },
      { tipo: 'cta', titulo: 'Uma escultura<br>pra sala', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🖤 **Vaso Escultórico Elo Noturno** ⛓️
_Presente com presença._

Corpo arredondado em esmalte preto brilhante e duas alças em formato de corrente, esculpidas à mão. É um design ousado, que foge do floral e aposta numa estética mais gráfica e contemporânea — o acabamento vitrificado espelhado reflete a luz do ambiente.

🎁 **Presente de Natal pra quem tem estilo** e foge do óbvio: vira ponto focal de uma sala ou de um hall de entrada.

✨ Peça escultórica e única — não vai ter outra igual.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#vasoescultorico #presentedenatal #decoracaocontemporanea #ceramicaartesanal #feitoamao #pecaunica #decoracaodesala #vasodecorativo #natalartesanal #artesanatobrasileiro',
  },

  // ======================================================= 22/12
  {
    numero: '027', slug: 'natal-mesa-da-ceia-combinacoes', data: '22/12', hora: '12h', tema: 'noite', tipo: 'TEMÁTICO',
    titulo: 'Mesa da ceia — combinações de travessas, pratos e xícaras', ids: [24, 14, 16, 17, 31, 44],
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Mesa da ceia', foto: cat('boleira-com-tampa-morangos-e-flores.jpg'), titulo: 'Monte a sua ceia', sub: 'Combinações feitas à mão pra mesa de Natal' },
      { tipo: 'combina', chip: 'Pra servir', titulo: 'Azul e branco<br>na mesa posta', itens: [
        { nome: 'Travessa Bruma Azul', texto: 'Flores azuis sobre o creme', foto: cat('travessa-bruma-azul.jpg') },
        { nome: 'Renda Portuguesa', texto: 'O azulejo virou prato', foto: cat('prato-renda-portuguesa.jpg') },
      ], rodape: 'Pra servir a ceia com arte' },
      { tipo: 'combina', chip: 'Pra sobremesa', titulo: 'A hora do doce', itens: [
        { nome: 'Jardim de Morangos', texto: 'Boleira com tampa e grinalda pintada', foto: cat('boleira-com-tampa-morangos-e-flores.jpg') },
        { nome: 'Jogo de Chá Pétala', texto: 'Bule, leiteira e 3 xícaras', foto: cat('kit-jogo-de-cha-bule-leiteira-xicaras-petala.jpg') },
      ] },
      { tipo: 'combina', chip: 'Depois da ceia', titulo: 'O cafezinho<br>depois da ceia', itens: [
        { nome: 'Rosas Champagne', texto: 'Caneca com rosas modeladas', foto: cat('caneca-rosas-douradas-champagne.jpg') },
        { nome: 'Coador de Cerâmica', texto: 'O ritual do café coado', foto: cat('coador-de-cafe-de-ceramica.jpg') },
      ] },
      { tipo: 'zoom', chip: 'Assinada pela artesã', foto: cat('travessa-bruma-azul.jpg'), fotoLente: ext('travessa-bruma-azul-3.jpg'), foco: [0.297, 0.543], lenteFracao: 0.26, rotulo: 'A assinatura', texto: 'Quem serve com ela, serve numa peça assinada.', titulo: 'Assinada pela artesã', sub: 'Travessa Decorativa Bruma Azul' },
      { tipo: 'cta', titulo: 'A sua mesa não vai<br>ser igual a nenhuma', direct: 'Quer montar a mesa toda? Chama no direct' },
    ],
    legenda: `🍽️ **Monte a mesa da ceia** 🎄
_Combinações feitas à mão pra mesa de Natal._

Três combinações do ateliê pra deixar a ceia com cara de casa:

🩵 **Pra servir:** Travessa Bruma Azul + Prato Renda Portuguesa — azul e branco, clássico de mesa posta
🍓 **Pra sobremesa:** Boleira Jardim de Morangos + Jogo de Chá Pétala (bule, leiteira e 3 xícaras)
☕ **Depois da ceia:** Caneca Rosas Champagne + Coador de Café de Cerâmica

Cada peça é feita à mão, uma de cada vez — a sua mesa não vai ser igual a nenhuma outra.

${RODAPE}

📩 Quer montar a mesa toda e saber o prazo? Chama no direct.`,
    hashtags: '#mesadenatal #ceiadenatal #mesaposta #presentedenatal #natalartesanal #feitoamao #ceramicaartesanal #pecaunica #decoracaodenatal #artesanatobrasileiro',
  },
  {
    numero: '028', slug: 'kit-jarra-e-2-copos-textura-casca', data: '22/12', hora: '19h', tema: 'creme', tipo: 'PEÇA',
    titulo: 'Kit Jarra e 2 Copos Textura Casca — pra servir na ceia', ids: [22], esquecida: 'nunca teve post; só 2 fotos no site, kit perdido no meio dos conjuntos',
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Presente pra casa nova', foto: ext('kit-jarra-e-2-copos-rustico-2.jpg'), titulo: 'Pra brindar na ceia', sub: 'Kit Jarra e 2 Copos Textura Casca' },
      { tipo: 'tresJeitos', chip: '3 jeitos de usar', titulo: '3 jeitos de usar', foto: ext('kit-jarra-e-2-copos-rustico-2.jpg'), itens: [
        { icone: 'wine', titulo: 'Vinho', texto: 'O brinde da ceia, a dois.' },
        { icone: 'droplet', titulo: 'Suco e água', texto: 'Na mesa do dia a dia.' },
        { icone: 'house', titulo: 'Casa nova', texto: 'Um presente que estreia a mesa.' },
      ] },
      { tipo: 'macro', chip: 'Textura de casca', foto: cat('kit-jarra-e-2-copos-rustico.jpg'), foco: [0.66, 0.6], lenteFracao: 0.44, titulo: 'Queimados e<br>esmaltados juntos', sub: 'Por isso o tom é o mesmo nas três peças' },
      { tipo: 'ficha', foto: ext('kit-jarra-e-2-copos-rustico-2.jpg'), titulo: 'O que vem no kit', linhas: [
        ['Peças', 'Jarra + 2 copos'],
        ['Textura', 'Casca de árvore, à mão'],
        ['Esmalte', 'Terroso, tom de areia'],
        ['Exclusivo', 'Kit único no ateliê'],
      ] },
      { tipo: 'cta', titulo: 'Um brinde<br>feito à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🥂 **Kit Jarra e 2 Copos Textura Casca** 🍷
_Pra brindar na ceia._

Uma jarra e dois copos com textura de casca de árvore, em esmalte terroso que lembra areia ao entardecer. As três peças foram queimadas e esmaltadas juntas — por isso o tom é o mesmo entre elas, detalhe que só um conjunto artesanal de verdade entrega.

🎁 **Presente de Natal pra casa nova** (ou pra quem ama uma mesa posta com personalidade): serve vinho na ceia, suco e água no dia a dia.

✨ Kit único no ateliê — quando for, não tem outro igual.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#jarradeceramica #presentedenatal #presentecasanova #mesaposta #ceramicaartesanal #feitoamao #pecaunica #ceiadenatal #natalartesanal #artesanatobrasileiro',
  },

  // ======================================================= 23/12
  {
    numero: '029', slug: 'natal-ultimos-presentes-pronta-entrega', data: '23/12', hora: '12h', tema: 'creme', tipo: 'TEMÁTICO',
    titulo: 'Últimos presentes — peças prontas no ateliê', ids: [27, 31, 26, 52, 35, 34, 19, 20, 43, 44, 61, 37],
    slides: [
      { tipo: 'capa', chip: 'Últimos presentes', foto: cat('caneca-buque-de-rosas-esculpidas.jpg'), titulo: 'Prontas pra<br>presentear', sub: 'Peças que já estão prontas no ateliê' },
      { tipo: 'mosaico', chip: 'Prontas no ateliê', titulo: 'Já saíram do forno', itens: [
        { nome: 'Rosas Esculpidas', foto: ext('caneca-buque-de-rosas-esculpidas-3.jpg') },
        { nome: 'Rosas Champagne', foto: cat('caneca-rosas-douradas-champagne.jpg') },
        { nome: 'Passarinhos do Amor', foto: cat('caneca-passarinhos-do-amor.jpg') },
        { nome: 'Folha Verde-Noturna', foto: cat('saboneteira-folha-verde-noturna.webp') },
        { nome: 'Jardim Encantado', foto: cat('kit-2-tigelinhas-jardim-encantado.jpg') },
        { nome: 'Maçãs Guardiãs', foto: cat('kit-3-potinhos-maca.jpg') },
      ] },
      { tipo: 'mosaico', chip: 'Prontas no ateliê', titulo: 'E mais estas', itens: [
        { nome: 'Surpresa Cachorrinho', foto: ext('caneca-surpresa-cachorrinho-2.jpg') },
        { nome: 'Surpresa Gatinho', foto: ext('caneca-surpresa-gatinho-3.jpg') },
        { nome: 'Anjo Guardião', foto: cat('anjo-guardiao-porta-incenso.jpg') },
        { nome: 'Coador de Café', foto: cat('coador-de-cafe-de-ceramica.jpg') },
        { nome: 'Potinho Manto Azul', foto: cat('potinho-manto-azul.webp') },
        { nome: 'Pássaro Azul-Noite', foto: cat('saboneteira-redonda-passaro-azul.jpg') },
      ] },
      { tipo: 'checklist', chip: 'Como garantir', titulo: 'Como garantir<br>o seu presente', foto: nova('anjos/5-embalagem/embalagem-4.jpg'), itens: [
        'Escolha no <b>link da bio</b>',
        'Pague no <b>Pix ou cartão</b>',
        '<b>Chame no direct</b> pra saber o prazo',
        'Chega <b>embalada</b>, com frete grátis',
      ], rodape: 'Sem promessa de data: o prazo a gente combina com você' },
      { tipo: 'cta', titulo: 'Fale com a gente<br>e garanta o seu', direct: 'Fale no direct pra saber o prazo pra sua cidade' },
    ],
    legenda: `🎁 **Últimos presentes de Natal** ✨
_Peças que já estão prontas no ateliê._

Ainda procurando aquele presente? Estas peças já saíram do forno e estão prontas no ateliê:

☕ Canecas Rosas Esculpidas, Rosas Champagne, Passarinhos do Amor, Surpresa Cachorrinho e Surpresa Gatinho
🍃 Saboneteiras Folha Verde-Noturna e Pássaro Azul-Noite
🌼 Kit 2 Tigelinhas Jardim Encantado e 🍎 Kit 3 Maçãs Guardiãs do Pomar
👼 Anjo Guardião Porta-Incenso, ☕ Coador de Café e 💙 Potinho Manto Azul-Marinho

Cada uma é única — quando vende, não tem outra igual.

⏰ Sobre o prazo: o envio depende da sua cidade, então **fale no direct antes de comprar** que a gente te diz certinho.

${RODAPE}

📩 Chama no direct pra saber o prazo pra sua cidade.`,
    hashtags: '#presentedeultimahora #presentedenatal #prontaentrega #natalartesanal #presenteartesanal #feitoamao #ceramicaartesanal #pecaunica #canecaartesanal #artesanatobrasileiro',
  },
  {
    numero: '030', slug: 'saboneteira-folha-e-passaro-dourado', data: '23/12', hora: '19h', tema: 'noite', tipo: 'PEÇA',
    titulo: 'Saboneteira Folha e Pássaro Dourado — mimo de amigo secreto', ids: [38], esquecida: 'nunca teve post; objeto pequeno no fim da loja, ofuscado pelos pratos',
    slides: [
      { tipo: 'capa', layout: 'topo', foto: ext('saboneteira-folha-com-passaro-dourado-2.jpg'), titulo: 'Um mimo que<br>vira escultura' },
      { tipo: 'macro', chip: 'Detalhe de perto', foto: ext('saboneteira-folha-com-passaro-dourado-3.jpg'), foco: [0.36, 0.59], lenteFracao: 0.6, titulo: 'O pássaro pousou na folha', sub: 'Nervuras esculpidas à mão, esmalte marrom-escuro fosco' },
      { tipo: 'tresJeitos', chip: '3 jeitos de usar', titulo: '3 jeitos de usar', foto: cat('saboneteira-folha-com-passaro-dourado.jpg'), itens: [
        { icone: 'droplet', titulo: 'No lavabo', texto: 'O sabonete ganha um pedestal.' },
        { icone: 'key', titulo: 'Na entrada', texto: 'Bandeja pras chaves da casa.' },
        { icone: 'gem', titulo: 'No quarto', texto: 'Pra anéis e bijuterias.' },
      ] },
      { tipo: 'praQuem', foto: ext('saboneteira-folha-com-passaro-dourado-2.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'gift', para: 'Amigo secreto', texto: 'Presente pequeno, efeito grande.' },
        { icone: 'house', para: 'Casa nova', texto: 'Um detalhe bonito pro lavabo.' },
        { icone: 'bird', para: 'Quem ama natureza', texto: 'Folha e passarinho, à mão.' },
      ] },
      { tipo: 'cta', titulo: 'Pequena no tamanho,<br>grande no presente', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🍃 **Saboneteira Folha e Pássaro Dourado** 🐦
_Um mimo que vira escultura._

Uma saboneteira em formato de folha, com nervuras esculpidas à mão e esmalte marrom-escuro fosco — e um pequeno pássaro dourado pousado na ponta. Um objeto do dia a dia que vira uma pequena escultura.

🎁 **Presente de Natal pro amigo secreto** ou pra casa nova: fica no lavabo, na pia da cozinha, ou vira bandeja de chaves e bijuterias na entrada.

✨ Feita à mão, com um acabamento impossível de repetir — peça única.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#saboneteira #amigosecreto #presentedenatal #ceramicaartesanal #feitoamao #pecaunica #lavabo #decoracaocomarte #natalartesanal #artesanatobrasileiro',
  },

  // ======================================================= 24/12
  {
    numero: '031', slug: 'natal-vespera', data: '24/12', hora: '12h', tema: 'noite', tipo: 'TEMÁTICO',
    titulo: 'Véspera de Natal — mensagem do ateliê', ids: [53, 54, 55],
    slides: [
      { tipo: 'capa', chip: 'Véspera de Natal', foto: cat('anjo-de-luz-silhueta.webp'), titulo: 'Hoje a casa<br>se acende', sub: 'Uma mensagem do ateliê pra você' },
      { tipo: 'mensagem', ornamento: 'medalhao', diametro: 680, foto: cat('anjo-de-luz-medio.webp'), titulo: 'Que não falte luz', texto: 'Que a sua noite tenha mesa cheia, abraço apertado e gente querida por perto.', assinatura: 'Com carinho, Ateliê Anasor Sobreira' },
      { tipo: 'mensagem', ornamento: 'medalhao', titulo: 'Obrigada por escolher<br>o feito à mão', texto: 'Cada peça que saiu daqui este ano levou um pedacinho do ateliê pra uma casa nova. Isso é o nosso Natal.', assinatura: 'Anasor' },
      { tipo: 'cta', titulo: 'Feliz véspera<br>de Natal', anjo: true, direct: 'Encomendas e dúvidas: chama no direct' },
    ],
    legenda: `🕯️ **Véspera de Natal** 🎄
_Hoje a casa se acende._

Que a sua noite tenha mesa cheia, abraço apertado e gente querida por perto.

Obrigada por escolher o feito à mão este ano: cada peça que saiu do ateliê levou um pedacinho dele pra uma casa nova — e isso, pra gente, já é Natal.

Nas fotos, os Anjos de Luz acesos (eles também viram lembrancinha de Batizado e de Primeira Eucaristia).

Com carinho,
Ateliê Anasor Sobreira 🤎

${RODAPE}

📩 Encomendas e dúvidas: chama no direct.`,
    hashtags: '#vesperadenatal #feliznatal #natalartesanal #feitoamao #ceramicaartesanal #anjodeluz #natalemfamilia #gratidao #artesanatobrasileiro #slowmade',
  },
  {
    numero: '032', slug: 'kit-3-macas-guardias-do-pomar', data: '24/12', hora: '19h', tema: 'creme', tipo: 'PEÇA',
    titulo: 'Kit 3 Maçãs Guardiãs do Pomar — pra quem ama a cozinha', ids: [34], esquecida: 'nunca teve post; só 2 fotos, kit lúdico escondido no fim da loja',
    slides: [
      { tipo: 'capa', chip: 'Presente pra quem cozinha', foto: cat('kit-3-potinhos-maca.jpg'), titulo: 'Um pomar<br>na cozinha', sub: 'Kit 3 Maçãs Guardiãs do Pomar' },
      { tipo: 'vitrine', foto: ext('kit-3-potinhos-maca-2.jpg'), nome: 'Abre e guarda', frase: 'Três potinhos com tampa de maçã' },
      { tipo: 'tresJeitos', chip: '3 jeitos de usar', titulo: '3 jeitos de usar', foto: ext('kit-3-potinhos-maca-2.jpg'), itens: [
        { icone: 'utensils', titulo: 'Temperos', texto: 'Sal, açúcar e ervas à mão.' },
        { icone: 'heart', titulo: 'Docinhos', texto: 'Bala e bombom na mesa.' },
        { icone: 'gem', titulo: 'Bijuterias', texto: 'Brinco e anel guardados.' },
      ] },
      { tipo: 'checklist', chip: 'Pra quem é', titulo: 'Pra quem ama<br>uma cozinha alegre', foto: cat('kit-3-potinhos-maca.jpg'), itens: [
        'Vermelho vivo, <b>cabinho verde</b>',
        'Interior <b>branco</b>',
        '3 peças <b>feitas à mão</b>',
        'Tons que <b>variam</b> de maçã pra maçã',
      ], rodape: 'Prova de que nenhuma saiu de molde industrial' },
      { tipo: 'cta', titulo: 'Três maçãs,<br>um kit só', direct: 'Encomendas e dúvidas: chama no direct' },
    ],
    legenda: `🍎 **Kit 3 Maçãs Guardiãs do Pomar** 🍏
_Um pomar na cozinha._

Três potinhos com tampa em formato de maçã, esmaltados em vermelho vivo com cabinho verde e interior branco. Juntos, viram uma pequena cesta de frutas de cerâmica sobre a mesa.

🎁 **Presente de Natal pra quem ama a cozinha:** guardam temperos, docinhos ou bijuterias — um toque de alegria e cor na bancada.

✨ Kit de 3 peças feito à mão, com pequenas variações de tom entre uma maçã e outra — a prova de que nenhuma saiu de molde industrial. Único no ateliê.

${RODAPE}

📩 Encomendas e dúvidas: chama no direct.`,
    hashtags: '#potedeceramica #presentedenatal #cozinhacriativa #ceramicaartesanal #feitoamao #pecaunica #decoracaodecozinha #maca #natalartesanal #artesanatobrasileiro',
  },

  // ======================================================= 25/12
  {
    soAfeto: true, numero: '033', slug: 'feliz-natal-obrigada', data: '25/12', hora: '12h', tema: 'creme', tipo: 'TEMÁTICO',
    titulo: 'Feliz Natal — agradecimento do ateliê', ids: [],
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Natal 2026', foto: nova('atelie-bastidores/loja-estante-2.jpg'), titulo: 'Feliz Natal', sub: 'De todo o ateliê pra sua casa' },
      { tipo: 'mensagem', ornamento: 'medalhao', diametro: 660, foto: cat('anjo-de-luz-silhueta.webp'), titulo: 'Obrigada por estar aqui.<br>Feliz Natal!' },
      { tipo: 'mensagem', ornamento: 'medalhao', diametro: 600, titulo: 'Um abraço bem apertado', texto: 'Que o seu Natal seja leve e cheio de afeto.', botao: 'Com carinho, Anasor{{rosa}}' },
    ],
    legenda: `🎄 **Feliz Natal!** 🤎

Obrigada por estar aqui.

Que hoje a sua casa tenha mesa farta, riso solto e abraço demorado.

Com carinho,
Anasor`,
    hashtags: '#feliznatal #natal2026 #natalartesanal #feitoamao #ceramicaartesanal #gratidao #atelie #natalemfamilia #artesanatobrasileiro #slowmade',
  },
  {
    numero: '034', slug: 'porta-joias-jacare-das-aguas-azuis', data: '25/12', hora: '19h', tema: 'noite', tipo: 'PEÇA',
    titulo: 'Porta-Joias Jacaré das Águas Azuis (reaproveita o 010 cancelado)', ids: [39], esquecida: 'o post 010 foi cancelado; peça só apareceu de passagem no 016 — ganha post próprio, novo',
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Um presente pra você', foto: ext('porta-joias-jacare-azul-marmorizado-3.jpg'), titulo: 'O Natal também é seu', sub: 'Porta-Joias Jacaré das Águas Azuis' },
      { tipo: 'macro', chip: 'O jacaré', foto: cat('porta-joias-jacare-azul-marmorizado.jpg'), foco: [0.63, 0.42], lenteFracao: 0.72, titulo: 'Esculpido à mão,<br>na beira do "lago"', sub: 'Sobre um esmalte azul marmorizado' },
      { tipo: 'zoom', foto: ext('porta-joias-jacare-azul-marmorizado-3.jpg'), foco: [0.3, 0.52], lenteFracao: 0.34, rotulo: 'Porta-anéis', texto: 'O pino esculpido segura os anéis do dia a dia.', titulo: 'Um lago pra guardar joias', sub: 'Peça única, feita à mão' },
      { tipo: 'praQuem', foto: ext('porta-joias-jacare-azul-marmorizado-3.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'heart', para: 'Pra você mesma', texto: 'Depois de presentear todo mundo.' },
        { icone: 'gem', para: 'Pra quem ama joias', texto: 'As do dia a dia, sempre à mão.' },
        { icone: 'sparkles', para: 'Pra quem ama o diferente', texto: 'Ninguém tem um jacaré igual.' },
      ] },
      { tipo: 'cta', titulo: 'Um mimo<br>só seu', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🐊 **Porta-Joias Jacaré das Águas Azuis** 💙
_O Natal também é seu._

Depois de presentear todo mundo, que tal um mimo pra você? Um prato fundo em esmalte azul marmorizado, que lembra o movimento da água, ganha vida com um pequeno jacaré esculpido à mão, deitado à beira do "lago" — e um pino que funciona como porta-anéis.

💍 Pra guardar as joias do dia a dia sobre a cômoda ou o criado-mudo. E também um presentão pra quem ama peças diferentes.

✨ Peça esculpida em detalhes e única no ateliê — não existe outro jacaré igual a este.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#portajoias #presenteparamim #feliznatal #ceramicaartesanal #feitoamao #pecaunica #jacare #decoracaodequarto #presenteartesanal #artesanatobrasileiro',
  },

  // ======================================================= 26/12 (Ano Novo)
  {
    numero: '035', slug: 'cuidados-com-sua-ceramica', data: '26/12', hora: '12h', tema: 'champanhe', tipo: 'TEMÁTICO',
    titulo: 'Cuidados com sua peça de cerâmica (post salvável)', ids: [17],
    slides: [
      { tipo: 'capa', layout: 'topo', foto: cat('kit-jogo-de-cha-bule-leiteira-xicaras-petala.jpg'), titulo: 'Como cuidar da<br>sua cerâmica' },
      // Informação da própria Anasor (18/12): TODA peça pode ir na lava-louças,
      // inclusive prato e vaso decorativo, e todo vaso recebe água direto.
      // Micro-ondas ela não comentou: por isso não aparece (nem sim, nem não).
      { tipo: 'dicas', chip: 'No dia a dia', titulo: 'Na hora de lavar', sub: 'Salve pra consultar depois', itens: [
        { icone: 'droplet', titulo: 'Lava-louças? Pode!', texto: 'As peças do ateliê vão na máquina, sem problema.' },
        { icone: 'hand', titulo: 'Ou na pia', texto: 'Lave normalmente, com detergente comum.' },
        { icone: 'thermometer', titulo: 'Sem choque térmico', texto: 'Não leve da geladeira direto pro calor, nem o contrário.' },
        { icone: 'sun', titulo: 'Seque bem', texto: 'Deixe secar por completo antes de guardar.' },
      ] },
      { tipo: 'dicas', chip: 'Peças decorativas', titulo: 'Pratos e vasos de enfeite', itens: [
        { icone: 'droplet', titulo: 'Pode lavar também', texto: 'Todas as peças podem ser lavadas, até pratos e vasos decorativos.' },
        { icone: 'image', titulo: 'Na parede', texto: 'Use suporte próprio pra prato, bem firme.' },
        { icone: 'flower', titulo: 'Flores no vaso', texto: 'Todos os vasos recebem flores, com água direto neles.' },
        { icone: 'ban', titulo: 'Longe das quinas', texto: 'Evite beiradas de mesa e lugares de passagem.' },
      ] },
      { tipo: 'dicas', chip: 'Na hora de guardar', titulo: 'Guardar sem lascar', itens: [
        { icone: 'layers', titulo: 'Pratos empilhados', texto: 'Um pano ou feltro entre um prato e outro.' },
        { icone: 'coffee', titulo: 'Canecas', texto: 'Lado a lado, sem encaixar uma dentro da outra.' },
        { icone: 'package', titulo: 'A embalagem', texto: 'Guarde a caixinha pra mudança ou viagem.' },
        { icone: 'heart', titulo: 'Use sem medo', texto: 'Peça feita à mão é pra ser vivida no dia a dia.' },
      ] },
      { tipo: 'cta', titulo: 'Com cuidado, acompanha<br>você por muitos anos', rosto: false, direct: 'Dúvida sobre a sua peça? Chama no direct' },
    ],
    legenda: `🧽 **Como cuidar da sua cerâmica** 🤍
_Salve este post pra consultar depois._

Ganhou (ou deu) uma peça do ateliê de Natal? Com cuidado, ela acompanha você por muitos anos:

**Na hora de lavar**
🍽️ Pode ir na lava-louças
🧼 Ou lave normalmente na pia, com detergente comum
🌡️ Evite choque térmico: nada de ir da geladeira direto pro calor (nem o contrário)
☀️ Seque bem antes de guardar

**Peças decorativas**
💧 Todas as peças podem ser lavadas normalmente, inclusive pratos e vasos decorativos
🖼️ Na parede, use suporte próprio pra prato, bem firme
🌷 Todos os vasos podem receber flores, com água direto neles
🚫 Longe de beiradas e lugares de passagem

**Na hora de guardar**
🍽️ Um pano ou feltro entre os pratos empilhados
☕ Canecas lado a lado
📦 Guarde a caixinha pra mudança ou viagem

E o mais importante: use sem medo. Peça feita à mão é pra ser vivida 🤎

${RODAPE}

📩 Dúvida sobre a sua peça? Chama no direct.`,
    hashtags: '#cuidadoscomceramica #dicasdecasa #ceramicaartesanal #feitoamao #pecaartesanal #organizacao #casa #decoracao #salveestepost #artesanatobrasileiro',
  },
  {
    numero: '036', slug: 'vaso-escultorico-refugio-de-petalas', data: '26/12', hora: '19h', tema: 'raku', tipo: 'PEÇA',
    titulo: 'Vaso Escultórico Refúgio de Pétalas — escultura pra 2027', ids: [25], esquecida: 'nunca teve post; escultura em terracota com flores aplicadas, foto do site sem destaque',
    slides: [
      { tipo: 'capa', chip: 'Comece 2027 com arte', foto: cat('vaso-escultorico-silhueta-e-flor-branca.jpg'), titulo: 'Escultura até<br>sem flores', sub: 'Vaso Escultórico Refúgio de Pétalas' },
      { tipo: 'zoom', foto: ext('vaso-escultorico-silhueta-e-flor-branca-3.jpg'), foco: [0.45, 0.66], lenteFracao: 0.26, rotulo: 'Pétala por pétala', texto: 'O ramo de flores brancas foi aplicado à mão, folha por folha.', titulo: 'Flores aplicadas à mão', sub: 'Sobre a terracota natural, sem esmalte' },
      { tipo: 'checklist', chip: 'Onde fica lindo', titulo: 'Onde ele fica lindo', foto: ext('vaso-escultorico-silhueta-e-flor-branca-2.jpg'), itens: [
        'No <b>aparador</b>, como protagonista',
        'Na <b>estante</b>, entre livros',
        'Com <b>galhos secos</b> ou sem nada',
        '<b>Contra a luz</b>: os vazados brincam com o sol',
      ], rodape: 'Funciona como escultura, mesmo vazio' },
      { tipo: 'vitrine', foto: ext('vaso-escultorico-silhueta-e-flor-branca-3.jpg'), nome: 'Refúgio de Pétalas', frase: 'Peça única, feita à mão' },
      { tipo: 'cta', titulo: 'Comece 2027 com<br>uma peça feita à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🌿 **Vaso Escultórico Refúgio de Pétalas** 🤍
_Escultura até sem flores._

Um vaso de silhueta orgânica e sinuosa, esculpido em argila com dois recortes vazados que brincam com a luz. Sobre ele, um ramo de flores brancas aplicadas à mão — folha por folha, pétala por pétala.

O acabamento em terracota natural, sem esmalte vitrificado, realça a textura do barro. É peça que funciona como escultura mesmo sem flores, protagonista de qualquer aparador ou estante.

✨ **Comece 2027 com uma peça feita à mão** — e única: não vai ter outra igual.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#vasoescultorico #decoracaocomarte #anonovo #ceramicaartesanal #feitoamao #pecaunica #terracota #escultura #decoracaodesala #artesanatobrasileiro',
  },

  // ======================================================= 27/12
  {
    numero: '037', slug: 'o-que-e-raku', data: '27/12', hora: '12h', tema: 'raku', tipo: 'TEMÁTICO',
    titulo: 'O que é Raku? A queima explicada', ids: [56, 57, 58, 59],
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Do fogo à peça', foto: cat('vaso-raku-bruma-esmeralda.webp'), titulo: 'O que é Raku?', sub: 'Fogo, fumaça e um brilho que nunca se repete' },
      // Correção da Anasor (18/12): a peça não "vai pra fumaça". O material
      // PEGA FOGO e a fumaça sai desse fogo; o brilho vem da falta de oxigênio.
      { tipo: 'passos', chip: 'A queima Raku', titulo: 'Como nasce um Raku', foto: nova('vasos-raku/raku-verde-2.jpg'), itens: [
        { icone: 'flame', titulo: 'Sai em brasa', texto: 'A peça sai do forno incandescente e vai pra um recipiente com serragem, folhas ou papel.' },
        { icone: 'flame', titulo: 'Pega fogo', texto: 'O calor da peça incendeia o material. É desse fogo que sai a fumaça.' },
        { icone: 'sparkles', titulo: 'Nasce o brilho', texto: 'Fechado o recipiente, o fogo consome o oxigênio. É a falta dele que cria os reflexos metálicos.' },
      ] },
      { tipo: 'zoom', chip: 'De perto', foto: nova('vasos-raku/raku-verde-1.jpg'), foco: [0.5, 0.36], lenteFracao: 0.26, rotulo: 'O efeito', texto: 'Verde, cobre e preto: o desenho é do fogo, não do pincel.', titulo: 'Reflexos metálicos', sub: 'Por isso nenhum vaso Raku sai igual ao outro' },
      { tipo: 'mosaico', chip: 'Os 3 vasos', titulo: 'Três vasos, três fogos', itens: [
        { nome: 'Terra Firme', foto: nova('vasos-raku/raku-escuro-3.jpg') },
        { nome: 'Bruma Esmeralda', foto: nova('vasos-raku/raku-verde-2.jpg') },
        { nome: 'Noite Lavrada', foto: nova('vasos-raku/raku-escuro-1.jpg') },
      ], rodape: 'Em kit ou avulsos: cada queima, um vaso' },
      { tipo: 'zoom', chip: 'Marca do ateliê', foto: nova('vasos-raku/raku-escuro-1.jpg'), fotoLente: ext('kit-3-vasos-raku-3.webp'), foco: [0.612, 0.585], lenteFracao: 0.28, rotulo: 'O carimbo', texto: 'Na base do vaso, a marca do ateliê gravada no barro.', titulo: 'Assinado pela artesã', sub: 'Vire o vaso e encontre o carimbo' },
      { tipo: 'cta', titulo: 'Leve um pouco<br>de fogo pra casa', direct: 'Quer saber mais sobre o Raku? Chama no direct' },
    ],
    legenda: `🔥 **O que é Raku?** 🖤
_Fogo, fumaça e um brilho que nunca se repete._

Raku é uma técnica de queima de origem japonesa — e é por isso que os nossos vasos Raku têm aquele brilho metálico tão diferente:

1️⃣ **Sai em brasa** — a peça sai do forno incandescente e vai pra um recipiente com serragem, folhas ou papel
2️⃣ **Pega fogo** — o calor da peça incendeia o material, e é desse fogo que sai a fumaça
3️⃣ **Nasce o brilho** — o recipiente é fechado, o fogo consome o oxigênio, e é a falta de oxigênio que faz nascer os reflexos metálicos

O desenho é do fogo, não do pincel: por isso nenhum vaso Raku sai igual ao outro.

🏺 No ateliê: Vaso Raku Terra Firme, Bruma Esmeralda e Noite Lavrada — avulsos ou no Kit dos 3.

${RODAPE}

📩 Quer saber mais sobre o Raku? Chama no direct.`,
    hashtags: '#raku #ceramicaraku #queimaraku #ceramicaartesanal #feitoamao #pecaunica #processocriativo #vasodecorativo #decoracaocomarte #artesanatobrasileiro',
  },
  {
    numero: '038', slug: 'prato-ninho-encantado', data: '27/12', hora: '19h', tema: 'champanhe', tipo: 'PEÇA',
    titulo: 'Prato Ninho Encantado — pra quem começa 2027 com novidade', ids: [11], esquecida: 'nunca teve post; só 3 fotos, prato assinado perdido entre os outros pratos',
    slides: [
      { tipo: 'capa', layout: 'topo', foto: ext('prato-ninho-encantado-3.jpg'), titulo: 'Um ninho<br>pra 2027' },
      { tipo: 'zoom', foto: ext('prato-ninho-encantado-3.jpg'), foco: [0.46, 0.43], lenteFracao: 0.19, rotulo: 'O ninho', texto: 'Ovos ainda quentes, escondidos entre os galhos.', titulo: 'Pintado à mão e assinado', sub: 'Pássaro turquesa de peito amarelo vigiando o ninho' },
      { tipo: 'praQuem', foto: cat('prato-ninho-encantado.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'baby', para: 'Quem espera um bebê', texto: 'Ou comemora a chegada de um.' },
        { icone: 'house', para: 'Casa nova', texto: 'O primeiro ninho de verdade.' },
        { icone: 'sparkles', para: 'Quem recomeça', texto: 'Um ano novo é um ninho novo.' },
      ] },
      { tipo: 'vitrine', foto: cat('prato-ninho-encantado.jpg'), nome: 'Prato Ninho Encantado', frase: 'Peça única, assinada pela artesã' },
      { tipo: 'cta', titulo: 'Comece 2027 com<br>uma peça feita à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🪺 **Prato Decorativo Ninho Encantado** 💙
_Um ninho pra 2027._

Inspirado num ninho recém-feito, com ovos ainda quentes, escondido entre os galhos. Um pássaro azul-turquesa de peito amarelo vigia de perto, cercado por flores pêssego sobre um fundo aquarelado que lembra o céu do começo da manhã. Torneado, pintado à mão e assinado pela artesã.

🎁 Presente lindo pra quem está esperando — ou comemorando — uma novidade, pra casa nova ou pra quem começa o ano recomeçando. Fica no quarto do bebê, na sala ou na parede.

✨ **Comece 2027 com uma peça feita à mão** — e única.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#pratodecorativo #quartodebebe #presenteparagestante #ceramicaartesanal #pintadoamao #feitoamao #pecaunica #anonovo #decoracaocomarte #artesanatobrasileiro',
  },

  // ======================================================= 28/12
  {
    numero: '039', slug: 'retrospectiva-2026', data: '28/12', hora: '12h', tema: 'champanhe', tipo: 'TEMÁTICO',
    titulo: 'Retrospectiva 2026 do ateliê', ids: [],
    slides: [
      { tipo: 'capa', chip: 'Retrospectiva', foto: cat('vaso-vestido-rendado.webp'), titulo: '2026 no ateliê{{roxo}}' },
      { tipo: 'mosaico', chip: 'Retrospectiva 2026', titulo: 'O ano em 6 peças', itens: [
        { nome: 'Hora da Pizza', foto: ext('prato-eu-amo-pizza-2.webp') },
        { nome: 'Vasos Raku', foto: cat('vaso-raku-bruma-esmeralda.webp') },
        { nome: 'Anjos de Luz', foto: cat('anjo-de-luz-medio.webp') },
        { nome: 'Vestido Rendado', foto: cat('vaso-vestido-rendado.webp') },
        { nome: 'Casinhas de Fada', foto: ext('kit-4-casinhas-de-fada-luminaria-4.jpg') },
        { nome: 'Âmbar e Meia-Noite', foto: cat('pote-ambar-e-meia-noite.webp') },
      ] },
      { tipo: 'mensagem', ornamento: 'ano', ano: '2026', titulo: 'Obrigada por<br>este ano', texto: 'Cada peça nasceu do barro, passou pelo fogo e foi parar numa casa que a gente nem conhece. Que privilégio.', assinatura: 'Anasor' },
      { tipo: 'cta', titulo: 'Vem com a gente<br>pra 2027', direct: 'Qual foi a sua favorita? Conta no direct' },
    ],
    legenda: `✨ **Retrospectiva 2026 do ateliê** 🤎
_As peças que marcaram o nosso ano._

Que ano! Algumas peças que marcaram 2026 por aqui:

🍕 **Hora da Pizza** — os pratos em formato de fatia
🔥 **Vasos Raku** — o brilho metálico que nasce do fogo e da falta de oxigênio
👼 **Anjos de Luz** — lembrancinhas de Natal, Batizado e Primeira Eucaristia
🤍 **Vaso Vestido Rendado** — renda no barro
🏡 **Casinhas de Fada** — luz escapando pelas janelinhas
🌙 **Pote Âmbar e Meia-Noite** — dourado por fora, azul por dentro

Obrigada por cada encomenda e cada mensagem: cada peça nasceu do barro, passou pelo fogo e foi parar numa casa que a gente nem conhece. Que privilégio.

${RODAPE}

📩 Qual foi a sua favorita? Conta pra gente nos comentários ou no direct.`,
    hashtags: '#retrospectiva2026 #ceramicaartesanal #feitoamao #pecaunica #atelie #anonovo #gratidao #decoracaocomarte #ceramicabrasileira #artesanatobrasileiro',
  },
  {
    numero: '040', slug: 'caneca-passaro-azul-ao-amanhecer', data: '28/12', hora: '19h', tema: 'raku', tipo: 'PEÇA',
    titulo: 'Caneca Pássaro Azul ao Amanhecer — o primeiro café de 2027', ids: [28], esquecida: 'nunca teve post; só 2 fotos no site, caneca escura que some na listagem',
    slides: [
      { tipo: 'capa', chip: 'O primeiro café do ano', foto: cat('caneca-passaro-azul.jpg'), titulo: 'O primeiro<br>café de 2027', sub: 'Caneca Pássaro Azul ao Amanhecer' },
      // Correção da Anasor (18/12): a cabeça do passarinho é virada pra FORA.
      { tipo: 'zoom', foto: cat('caneca-passaro-azul.jpg'), foco: [0.57, 0.42], lenteFracao: 0.34, rotulo: 'Curioso', texto: 'O pássaro de bico laranja olha pra fora da caneca.', titulo: 'Como se espiasse<br>quem vem pro café', sub: 'Com uma flor vermelha aplicada ao lado' },
      { tipo: 'checklist', chip: 'Pra quem é', titulo: 'Pra quem começa<br>o dia com calma', foto: ext('caneca-passaro-azul-2.jpg'), itens: [
        'Ama <b>observar pássaros</b>',
        'Não abre mão do <b>café da manhã</b>',
        'Gosta de objeto com <b>história</b>',
        'Quer uma caneca <b>que ninguém tem</b>',
      ], rodape: 'Peça que não se repete no ateliê' },
      { tipo: 'vitrine', foto: ext('caneca-passaro-azul-2.jpg'), nome: 'Pássaro Azul ao Amanhecer', frase: 'Peça única, feita à mão' },
      { tipo: 'cta', titulo: 'Comece 2027 com<br>uma peça feita à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `☕ **Caneca Pássaro Azul ao Amanhecer** 🐦
_O primeiro café de 2027._

Um pássaro de bico laranja pousa na borda com a cabeça virada pra fora da caneca, como se espiasse quem vem pro café — uma cena em cerâmica, com humor e delicadeza. Ao lado, uma flor vermelha aplicada equilibra o esmalte escuro em degradê.

Pra quem ama observar pássaros, não abre mão do café da manhã ou simplesmente gosta de objeto com história pra contar.

✨ **Comece 2027 com uma peça feita à mão** — esta não se repete no ateliê.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#canecaartesanal #cafedamanha #anonovo #ceramicaartesanal #feitoamao #pecaunica #cafecomarte #passaros #presenteartesanal #artesanatobrasileiro',
  },

  // ======================================================= 29/12
  {
    numero: '041', slug: 'reveillon-mesa-clara-e-dourada', data: '29/12', hora: '12h', tema: 'champanhe', tipo: 'TEMÁTICO',
    titulo: 'Peças pra mesa do Réveillon — tons claros e dourado', ids: [31, 1, 22, 46, 3],
    slides: [
      { tipo: 'capa', chip: 'Mesa de Réveillon', foto: cat('caneca-rosas-douradas-champagne.jpg'), titulo: 'Branco, creme<br>e dourado', sub: 'Peças pra mesa da virada' },
      { tipo: 'combina', chip: 'Marfim e dourado', titulo: 'Delicadeza na mesa', itens: [
        { nome: 'Melodia da Primavera', texto: 'Prato pintado à mão, fundo marfim', foto: cat('prato-melodia-da-primavera.jpg') },
        { nome: 'Rosas Champagne', texto: 'Caneca com rosas modeladas', foto: ext('caneca-rosas-douradas-champagne-2.jpg') },
      ] },
      { tipo: 'combina', chip: 'Areia e âmbar', titulo: 'Tons de areia<br>e âmbar', itens: [
        { nome: 'Jarra e Copos Casca', texto: 'Pra servir o brinde', foto: ext('kit-jarra-e-2-copos-rustico-2.jpg') },
        { nome: 'Pote Âmbar', texto: 'Dourado por fora', foto: cat('pote-ambar-e-meia-noite.webp') },
      ] },
      { tipo: 'checklist', chip: 'Dica de mesa posta', titulo: 'Réveillon em<br>4 toques', foto: cat('prato-cerejeira-coral.jpg'), itens: [
        '<b>Branco e creme</b> na base',
        '<b>Dourado</b> nos detalhes',
        '<b>Flores brancas</b> no centro',
        'Uma peça <b>protagonista</b>',
      ], rodape: 'Mesa clara pra começar o ano leve' },
      { tipo: 'zoom', chip: 'Marca do ateliê', foto: ext('pote-ambar-e-meia-noite-2.webp'), fotoLente: ext('pote-ambar-e-meia-noite-5.webp'), foco: [0.43, 0.653], lenteFracao: 0.42, rotulo: 'O carimbo', texto: 'Na base do pote, a marca do ateliê gravada no barro.', titulo: 'Assinado pela artesã', sub: 'Pote Âmbar e Meia-Noite' },
      { tipo: 'cta', titulo: 'Mesa pronta<br>pra virada', direct: 'Quer ajuda pra montar a mesa? Chama no direct' },
    ],
    legenda: `🥂 **Mesa de Réveillon: branco, creme e dourado** ✨
_Peças pra mesa da virada._

Mesa clara pra começar o ano leve. Duas combinações do ateliê:

🤍 **Marfim e dourado:** Prato Melodia da Primavera + Caneca Rosas Champagne
🏺 **Areia e âmbar:** Kit Jarra e 2 Copos Textura Casca + Pote Âmbar e Meia-Noite

E a dica de mesa posta em 4 toques:
✔️ Branco e creme na base
✔️ Dourado nos detalhes
✔️ Flores brancas no centro
✔️ Uma peça protagonista (um prato pintado à mão, como o Cerejeira Coral)

Tudo feito à mão — e cada peça é única.

${RODAPE}

📩 Quer ajuda pra montar a sua mesa? Chama no direct.`,
    hashtags: '#mesadereveillon #reveillon #mesaposta #anonovo #ceramicaartesanal #feitoamao #pecaunica #decoracaodemesa #virada2027 #artesanatobrasileiro',
  },
  {
    numero: '042', slug: 'kit-2-copos-ondas-do-mar', data: '29/12', hora: '19h', tema: 'raku', tipo: 'PEÇA',
    titulo: 'Kit 2 Copos Ondas do Mar — brinde com cara de mar', ids: [40], esquecida: 'nunca teve post; só 2 fotos, kit pequeno no fim dos conjuntos',
    // Correção da Anasor (18/12): são copinhos de DOSE (licor, cachaça),
    // pequenos demais pra suco ou água.
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Brinde da virada', foto: cat('kit-2-copos-ondas-azuis.jpg'), titulo: 'Um brinde com cara de mar', sub: 'Kit 2 Copos Ondas do Mar: copinhos de shot' },
      { tipo: 'zoom', foto: cat('kit-2-copos-ondas-azuis.jpg'), foco: [0.25, 0.56], lenteFracao: 0.24, rotulo: 'A onda', texto: 'Degradê de azul-marinho ao branco, como onda quebrando na areia.', titulo: 'Cada copinho, uma onda', sub: 'Tamanho de shot, pra licor e cachaça' },
      { tipo: 'tresJeitos', chip: 'Copinhos de shot', titulo: '3 jeitos de brindar', foto: ext('kit-2-copos-ondas-azuis-2.jpg'), itens: [
        { icone: 'sparkles', titulo: 'Na virada', texto: 'Um licor pra brindar 2027.' },
        { icone: 'users', titulo: 'Entre amigos', texto: 'Uma cachacinha e boa conversa.' },
        { icone: 'wine', titulo: 'Após a ceia', texto: 'Um digestivo pra fechar a noite.' },
      ] },
      { tipo: 'vitrine', foto: ext('kit-2-copos-ondas-azuis-2.jpg'), nome: 'Kit 2 Copos Ondas do Mar', frase: 'Peça exclusiva, sem produção em série' },
      { tipo: 'cta', titulo: 'Pule as 7 ondas<br>com estilo', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🌊 **Kit 2 Copos Ondas do Mar** 🥂
_Um brinde com cara de mar._

Dois copinhos de shot com esmalte em degradê de azul-marinho ao branco, como o movimento de uma onda quebrando na areia. A textura levemente irregular do esmalte reforça o efeito — cada copinho sai um pouco diferente do outro, mesmo nascendo do mesmo lote.

🥃 Pequenos, do tamanho de uma dose: pro licor do brinde da virada, pra cachacinha entre amigos ou pro digestivo depois da ceia. E ficam lindos de presente, em par.

✨ **Comece 2027 com uma peça feita à mão** — kit exclusivo, sem produção em série.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#copodeshot #licor #reveillon #anonovo #brinde #ceramicaartesanal #feitoamao #pecaunica #mesaposta #artesanatobrasileiro',
  },

  // ======================================================= 30/12
  {
    numero: '043', slug: 'qual-e-a-sua-favorita', data: '30/12', hora: '12h', tema: 'raku', tipo: 'TEMÁTICO',
    titulo: '"Qual é a sua favorita?" — post interativo', ids: [4, 26, 6, 24, 57, 36],
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'Vote nos comentários', foto: cat('vaso-escultorico-manto-de-folhas.jpg'), titulo: 'Qual é a sua favorita?', sub: 'Arraste e comente o número' },
      { tipo: 'mosaico', chip: 'Comente o número', titulo: 'Escolha uma só', numerado: true, itens: [
        { nome: 'Girassóis ao Sol', foto: cat('prato-girassois-ao-sol.jpg') },
        { nome: 'Passarinhos do Amor', foto: cat('caneca-passarinhos-do-amor.jpg') },
        { nome: 'Silhueta e Poesia', foto: cat('vaso-escultorico-silhueta-e-poesia.jpg') },
        { nome: 'Jardim de Morangos', foto: cat('boleira-com-tampa-morangos-e-flores.jpg') },
        { nome: 'Bruma Esmeralda', foto: cat('vaso-raku-bruma-esmeralda.webp') },
        { nome: 'Casinhas de Fada', foto: ext('kit-4-casinhas-de-fada-luminaria-4.jpg') },
      ], rodape: 'Difícil, né? Conta pra gente qual levaria pra casa' },
      { tipo: 'mensagem', ornamento: 'ano', ano: '1 a 6', titulo: 'Comente o número', texto: 'A mais votada ganha um post só dela em 2027. Vale marcar quem precisa ver esta lista!', assinatura: 'Anasor' },
      { tipo: 'cta', titulo: 'Gostou de alguma?<br>Ela pode ser sua', direct: 'Dúvidas sobre alguma peça? Chama no direct' },
    ],
    legenda: `🗳️ **Qual é a sua favorita?** ✨
_Arraste e comente o número._

Seis peças do ateliê, uma escolha só:

1️⃣ Prato Girassóis ao Sol
2️⃣ Caneca Passarinhos do Amor
3️⃣ Vaso Silhueta e Poesia
4️⃣ Boleira Jardim de Morangos
5️⃣ Vaso Raku Bruma Esmeralda
6️⃣ Kit 4 Casinhas de Fada Luminária

Comenta o número da sua favorita 👇 A mais votada ganha um post só dela em 2027. E marca aqui quem precisa ver esta lista!

${RODAPE}

📩 Ficou de olho em alguma? Chama no direct.`,
    hashtags: '#qualasuafavorita #ceramicaartesanal #feitoamao #pecaunica #decoracaocomarte #anonovo #atelie #enquete #ceramicabrasileira #artesanatobrasileiro',
  },
  {
    numero: '044', slug: 'prato-brisa-de-palmeira', data: '30/12', hora: '19h', tema: 'champanhe', tipo: 'PEÇA',
    titulo: 'Prato Brisa de Palmeira — o verão começa na parede', ids: [15], esquecida: 'nunca teve post; um dos pratos maiores do ateliê, sem destaque na loja',
    slides: [
      { tipo: 'capa', chip: 'Clima de verão', foto: ext('prato-brisa-de-palmeira-3.jpg'), titulo: 'O verão começa<br>na parede', sub: 'Prato Decorativo Brisa de Palmeira' },
      { tipo: 'macro', chip: 'Uma fronde só', foto: ext('prato-brisa-de-palmeira-4.jpg'), foco: [0.5, 0.26], lenteFracao: 0.66, titulo: 'Pintada à mão, ao vento', sub: 'Sobre fundo marmorizado azul-acinzentado' },
      { tipo: 'tresJeitos', chip: 'Onde fica lindo', titulo: 'Onde fica lindo', foto: ext('prato-brisa-de-palmeira-2.jpg'), itens: [
        { icone: 'image', titulo: 'Na parede', texto: 'Um prato grande vira quadro.' },
        { icone: 'utensils', titulo: 'Centro de mesa', texto: 'Protagonista da mesa de verão.' },
        { icone: 'sofa', titulo: 'No cavalete', texto: 'Apoiado no aparador da sala.' },
      ] },
      { tipo: 'ficha', foto: ext('prato-brisa-de-palmeira-2.jpg'), titulo: 'Por que ele é especial', linhas: [
        ['Técnica', 'Torneado e pintado à mão'],
        ['Tamanho', 'Um dos maiores do ateliê'],
        ['Motivo', 'Uma folha de palmeira só'],
        ['Exclusivo', 'Peça única'],
      ] },
      { tipo: 'zoom', chip: 'Assinada pela artesã', foto: ext('prato-brisa-de-palmeira-3.jpg'), marca: [0.64, 0.52], fotoLente: ext('prato-brisa-de-palmeira-4.jpg'), foco: [0.663, 0.494], lenteFracao: 0.18, rotulo: 'A assinatura', texto: 'Na borda do prato, o nome de quem pintou.', titulo: 'Assinado pela artesã', sub: 'Prato Decorativo Brisa de Palmeira' },
      { tipo: 'cta', titulo: 'Comece 2027 com<br>uma peça feita à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🌴 **Prato Decorativo Brisa de Palmeira** ☀️
_O verão começa na parede._

Pintado pra guardar o movimento de uma folha de palmeira balançando ao vento, num dia de muito sol. Uma única fronde em verde, amarelo e marrom atravessa a peça na diagonal, sobre um fundo marmorizado azul-acinzentado e branco — torneado e pintado à mão.

É um dos pratos maiores do ateliê: protagonismo de um motivo só. Fica lindo como centro de mesa, num cavalete ou pendurado na parede.

✨ **Comece 2027 com uma peça feita à mão** — e única.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#pratodecorativo #verao #decoracaotropical #anonovo #ceramicaartesanal #pintadoamao #feitoamao #pecaunica #decoracaodeparede #artesanatobrasileiro',
  },

  // ======================================================= 31/12
  {
    numero: '045', slug: 'feliz-ano-novo', data: '31/12', hora: '12h', tema: 'raku', tipo: 'TEMÁTICO',
    titulo: 'Feliz Ano Novo — mensagem do ateliê', ids: [],
    slides: [
      { tipo: 'capa', chip: 'Feliz 2027', foto: cat('pote-ambar-e-meia-noite.webp'), titulo: 'Feliz Ano Novo{{roxo}}', sub: 'Que 2027 seja feito com calma e com afeto' },
      { tipo: 'mensagem', ornamento: 'ano', ano: '2027', titulo: 'Feito à mão,<br>sem pressa', texto: 'Que o seu ano tenha o tempo que o barro pede: paciência, fogo na medida certa e beleza em cada detalhe.', assinatura: 'Feliz Ano Novo! Anasor' },
      { tipo: 'cta', titulo: 'Feliz 2027 feito<br>à mão pra você{{roxo}}', direct: 'Um brinde! E se precisar, chama no direct' },
    ],
    legenda: `🥂 **Feliz Ano Novo!** ✨
_Que 2027 seja feito com calma e com afeto._

Que o seu ano tenha o tempo que o barro pede: paciência, fogo na medida certa e beleza em cada detalhe.

Obrigada por cada encomenda, cada comentário e cada peça que foi morar na sua casa. A gente se vê em 2027 — com peças novas saindo do forno.

Um brinde,
Anasor 🤎

${RODAPE}

📩 E se precisar, chama no direct.`,
    hashtags: '#felizanonovo #anonovo #feliz2027 #reveillon #ceramicaartesanal #feitoamao #gratidao #atelie #slowmade #artesanatobrasileiro',
  },
  {
    numero: '046', slug: 'vaso-jarra-flor-de-campo', data: '31/12', hora: '19h', tema: 'champanhe', tipo: 'PEÇA',
    titulo: 'Vaso Jarra Flor de Campo — flores pra receber 2027', ids: [21], esquecida: 'nunca teve post; só 3 fotos, jarra bege pintada que some na grade',
    slides: [
      { tipo: 'capa', layout: 'topo', foto: cat('vaso-jarra-floral-pintada-a-mao.jpg'), titulo: 'Flores pra<br>receber 2027' },
      { tipo: 'zoom', foto: ext('vaso-jarra-floral-pintada-a-mao-3.jpg'), foco: [0.47, 0.62], lenteFracao: 0.28, rotulo: 'Uma a uma', texto: 'Florzinhas azuis, brancas e rosadas, pintadas à mão.', titulo: 'Um jardim de primavera', sub: 'Sobre esmalte bege aveludado' },
      { tipo: 'tresJeitos', chip: '3 jeitos de usar', titulo: '3 jeitos de usar', foto: ext('vaso-jarra-floral-pintada-a-mao-2.jpg'), itens: [
        { icone: 'flower', titulo: 'Como vaso', texto: 'Um arranjo pequeno pra mesa da virada.' },
        { icone: 'sparkles', titulo: 'Sozinha', texto: 'Objeto decorativo, mesmo vazia.' },
        { icone: 'gift', titulo: 'De presente', texto: 'Pra quem ama jardim.' },
      ] },
      { tipo: 'vitrine', foto: ext('vaso-jarra-floral-pintada-a-mao-3.jpg'), nome: 'Vaso Jarra Flor de Campo', frase: 'Muitas horas de pintura à mão' },
      { tipo: 'cta', titulo: 'Comece 2027 com<br>uma peça feita à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `💐 **Vaso Jarra Flor de Campo** 🌼
_Flores pra receber 2027._

Uma jarra de corpo generoso e alça encorpada, com pequenas flores azuis, brancas e rosadas pintadas à mão, uma a uma, sobre esmalte bege aveludado. O bocal rústico contrasta com a delicadeza da pintura — equilíbrio que só vem de muitas horas de trabalho manual.

🌷 Serve como vaso pra um arranjo pequeno na mesa da virada, ou como objeto decorativo sozinha, trazendo ar de jardim pra qualquer cômodo.

✨ **Comece 2027 com uma peça feita à mão** — e única.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#jarradeceramica #vasodecorativo #anonovo #reveillon #ceramicaartesanal #pintadoamao #feitoamao #pecaunica #flores #artesanatobrasileiro',
  },

  // ======================================================= 01/01
  {
    numero: '047', slug: '2027-comeca-feito-a-mao', data: '01/01', hora: '12h', tema: 'champanhe', tipo: 'TEMÁTICO',
    titulo: '2027 começa feito à mão — o que vem por aí', ids: [53, 54, 55],
    slides: [
      { tipo: 'capa', layout: 'topo', apoio: 'papel', foto: nova('anjos/3-biscoito/anjos-biscoito-mesa-1.jpg'), titulo: '2027 começa<br>feito à mão' },
      { tipo: 'tresJeitos', chip: 'O que vem por aí', titulo: 'O que vem por aí', foto: nova('anjos/3-biscoito/forno-potes-1.jpg'), itens: [
        { icone: 'flame', titulo: 'Peças novas', texto: 'Fornadas novas saindo do ateliê.' },
        { icone: 'message', titulo: 'Encomendas', texto: 'Quer uma peça parecida? Peça no direct.' },
        { icone: 'droplet', titulo: 'Lembrancinhas', texto: 'Anjos de Luz pra Batizado e 1ª Eucaristia.' },
      ] },
      // manter: o Fabrício aprovou este PNG como está ("está ótimo,
      // manter") — o gerador não reescreve o arquivo, só usa no preview
      { tipo: 'mensagem', manter: true, ornamento: 'ano', ano: '2027', titulo: 'Siga e ative<br>as notificações', texto: 'Assim você vê cada peça nova antes de todo mundo — e, como cada uma é única, isso faz diferença.', assinatura: '@anasor.ceramica' },
      { tipo: 'cta', titulo: 'Feliz 2027 feito<br>à mão pra você{{rosa}}', anjo: true, direct: 'Encomendas e lembrancinhas: chama no direct' },
    ],
    legenda: `🌅 **2027 começa feito à mão** ✨
_O que vem por aí no ateliê._

Primeiro dia do ano e o barro já está na mesa. O que vem por aí:

🔥 **Peças novas** — fornadas novas saindo do ateliê ao longo do ano
💬 **Encomendas** — viu uma peça vendida e queria uma parecida? Peça no direct
👼 **Lembrancinhas** — Anjos de Luz pra Batizado e Primeira Eucaristia, feitos em quantidade

🔔 Siga @anasor.ceramica e ative as notificações: como cada peça é única, quem vê primeiro, leva.

${RODAPE}

📩 Encomendas e lembrancinhas: chama no direct.`,
    hashtags: '#feliz2027 #anonovo #ceramicaartesanal #feitoamao #pecaunica #encomendas #anjodeluz #lembrancinhadebatizado #primeiraeucaristia #artesanatobrasileiro',
  },
  {
    numero: '048', slug: 'prato-ave-da-alvorada', data: '01/01', hora: '19h', tema: 'raku', tipo: 'PEÇA',
    titulo: 'Prato Ave da Alvorada — a primeira manhã de 2027', ids: [10], esquecida: 'nunca teve post; prato sereno em tons claros que passa despercebido entre os coloridos',
    slides: [
      { tipo: 'capa', layout: 'faixa', chip: 'A primeira manhã do ano', foto: ext('prato-ave-da-alvorada-2.jpg'), titulo: 'A primeira alvorada', sub: 'Prato Decorativo Ave da Alvorada' },
      { tipo: 'zoom', foto: cat('prato-ave-da-alvorada.jpg'), foco: [0.52, 0.4], lenteFracao: 0.4, rotulo: 'A avezinha', texto: 'Azul-acinzentado e branco, entre flores rosa-claro.', titulo: 'Os primeiros<br>pássaros do dia', sub: 'Pintado em traço solto sobre fundo marfim' },
      { tipo: 'praQuem', foto: ext('prato-ave-da-alvorada-5.jpg'), titulo: 'Pra quem é esse presente?', itens: [
        { icone: 'sun', para: 'Pra quem acorda cedo', texto: 'Um presente sereno pra começar o dia.' },
        { icone: 'image', para: 'Pra parede da sala', texto: 'Ou num aparador, à vista.' },
        { icone: 'utensils', para: 'Pra mesa posta', texto: 'Compõe com louça clara.' },
      ] },
      { tipo: 'vitrine', foto: ext('prato-ave-da-alvorada-4.jpg'), nome: 'Prato Ave da Alvorada', frase: 'Borda em terracota natural' },
      { tipo: 'cta', titulo: 'Comece 2027 com<br>uma peça feita à mão', direct: 'Quer saber o prazo? Chama no direct' },
    ],
    legenda: `🌅 **Prato Decorativo Ave da Alvorada** 🐦
_A primeira manhã de 2027._

Inspirado no instante em que os primeiros pássaros começam a cantar, ainda no cinza da madrugada. Uma avezinha em azul-acinzentado e branco pousa entre flores rosa-claro e folhas verde-oliva, em traço solto sobre fundo marfim. A borda em terracota natural, sem esmalte, mantém o contraste rústico da casa.

☀️ Fica lindo na parede, num aparador ou compondo a mesa posta — um presente sereno pra começar o dia (e o ano) com calma.

✨ **Comece 2027 com uma peça feita à mão** — torneada, pintada à mão e única.

${RODAPE}

📩 Quer saber o prazo de envio? Chama no direct.`,
    hashtags: '#pratodecorativo #anonovo #feliz2027 #ceramicaartesanal #pintadoamao #feitoamao #pecaunica #decoracaocomarte #passaros #artesanatobrasileiro',
  },
];

// ============================================================
// RENDER
// ============================================================
function altDoSlide(post, s) {
  const peca = 'cerâmica artesanal da Anasor Sobreira';
  const quadro = F.tk(post.tema).natal ? 'numa moldura dourada com guirlanda fina de pinheiro e laço pequeno' : 'numa moldura dourada cor de champanhe com confete e fogos de artifício finos';
  const limpa = (x) => (x || '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/\{\{roxo\}\}/g, ' 💜').replace(/\{\{rosa\}\}/g, ' 💗');
  switch (s.tipo) {
    case 'capa': return `${limpa(s.titulo)} — ${s.sub ? `${limpa(s.sub)}, ` : ''}${peca} ${quadro}`;
    case 'vitrine': return `${s.nome}, ${peca}, ${quadro}, com a frase "${s.frase}"`;
    case 'zoom': return `Detalhe ampliado numa lupa dourada: ${s.rotulo} — ${s.texto} Título: ${limpa(s.titulo)}`;
    case 'macro': return `Detalhe bem de perto numa lupa dourada: ${limpa(s.titulo)} — ${limpa(s.sub)}, ${peca}`;
    case 'etapa': return `Etapa ${s.numero}: ${s.titulo} — ${s.texto}`;
    case 'praQuem': return `${limpa(s.titulo)} ${s.itens.map((i) => `${i.para}: ${i.texto}`).join(' ')}`;
    case 'tresJeitos': return `${limpa(s.titulo)}: ${s.itens.map((i) => `${i.titulo} — ${i.texto}`).join('; ')}`;
    case 'combina': return `${limpa(s.titulo)}: ${s.itens.map((i) => `${i.nome} (${i.texto})`).join(' combina com ')}`;
    case 'checklist': return `${limpa(s.titulo)}: ${s.itens.map(limpa).join('; ')}`;
    case 'ficha': return `${s.titulo}: ${s.linhas.map(([a, b]) => `${a}: ${b}`).join('; ')}`;
    case 'passos': return `${limpa(s.titulo)}: ${s.itens.map((i, n) => `${n + 1}. ${i.titulo} — ${i.texto}`).join(' ')}`;
    case 'antesDepois': return `${limpa(s.titulo)}: a mesma peça ${s.itens.map((i) => i.rotulo.toLowerCase()).join(' e ')}. ${limpa(s.rodape)}`;
    case 'mosaico': return `${limpa(s.titulo)}: ${s.itens.map((i, n) => `${s.numerado ? `${n + 1}. ` : ''}${i.nome}`).join(', ')}`;
    case 'contagem': return `Contagem regressiva: ${s.numero} ${s.rotulo}, dentro de uma guirlanda de pinheiro. ${limpa(s.titulo)}`;
    case 'mensagem': return `${limpa(s.titulo)}${s.texto ? ` — ${limpa(s.texto)}` : ''}${s.botao ? ` ${limpa(s.botao)}` : ''}${s.ornamento === 'medalhao' && !s.foto ? ' (ilustração da Anasor num medalhão dourado)' : ''}`;
    case 'dicas': return `${limpa(s.titulo)}: ${s.itens.map((i) => `${i.titulo} — ${i.texto}`).join('; ')}`;
    default: return `${limpa(s.titulo)} — valores e compra no link da bio; frete grátis pra todo o Brasil; Pix, crédito ou débito; @anasor.ceramica`;
  }
}

function fotosDoSlide(s) {
  const lista = [s.foto, s.fotoLente];
  for (const it of s.itens || []) if (it && typeof it === 'object') lista.push(it.foto);
  for (const f of s.fotos || []) lista.push(f.foto);
  return lista.filter(Boolean);
}

// Tamanho real de TODA foto usada: o encaixe é calculado em cima disso.
async function medirFotos(pg, posts, ctx) {
  const dims = new Map();
  for (const f of new Set(posts.flatMap((p) => p.slides.flatMap(fotosDoSlide)))) {
    dims.set(f, await pg.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, ctx.uri(f)));
  }
  return (f) => dims.get(f);
}

// Monta o HTML. Se alguma foto precisa de mais fundo do que tem, a 1ª
// passada só anota; as versões prolongadas são criadas e o HTML é refeito.
async function montarHtml(pg, ctx, s) {
  const html = F.SLIDES[s.tipo](ctx, s);
  if (!ctx.faltando.size) return html;
  for (const [chave, [foto, e]] of ctx.faltando) ctx.prolongadas.set(chave, await E.estenderFoto(pg, ctx.uri(foto), e, E.caixaDa(foto).caixa));
  ctx.faltando.clear();
  return F.SLIDES[s.tipo](ctx, s);
}

async function gravarPreview(pg, pasta, arquivos) {
  const ESC = 220;
  const hp = Math.round(ESC * H / W);
  await pg.setViewportSize({ width: ESC * arquivos.length, height: hp });
  await pg.setContent(`<!doctype html><html><head><style>*{margin:0}body{display:flex;background:#111}img{width:${ESC}px;height:${hp}px;border-right:2px solid #000}</style></head><body>${arquivos.map((a) => `<img src="${P.dataUri(path.join(pasta, a))}">`).join('')}</body></html>`);
  await gravarComRetentativa(path.join(pasta, '_preview.png'), await pg.screenshot());
}

async function gerarPost(pg, post, ctxBase) {
  const pasta = path.join(SAIDA_RAIZ, `${post.numero}-${post.slug}`);
  fs.mkdirSync(pasta, { recursive: true });
  const arquivos = [];
  const alts = [];
  const relatorio = [];
  for (const [i, s] of post.slides.entries()) {
    // o apoio do texto gira entre os 3 estilos (dentro do post e de um
    // post pro outro) pra nenhuma sequência ficar toda igual
    const estilo = ['traco', 'papel', 'caixa'][(Number(post.numero) + i) % 3];
    const ctx = { ...ctxBase, tema: post.tema, estilo, semente: `fda-${post.numero}-${i}` };
    const arq = `${i + 1}.png`;
    const destino = path.join(pasta, arq);
    arquivos.push(arq);
    alts.push(`Slide ${i + 1} (${arq}): ${altDoSlide(post, s)}`);
    if (s.manter && fs.existsSync(destino)) {
      relatorio.push({ arquivo: `${post.numero}-${post.slug}/${arq}`, formato: s.tipo, ok: true, mantido: true, encaixe: { slots: [], soltos: [] } });
      continue;
    }
    const med = await renderizarVerificado(pg, await montarHtml(pg, ctx, s), destino, W, H);
    const encaixe = await E.medirEncaixe(pg);
    const okEncaixe = encaixe.slots.every((x) => x.ok) && encaixe.soltos.length === 0;
    relatorio.push({ arquivo: `${post.numero}-${post.slug}/${arq}`, formato: s.tipo, ok: med.colisoes.length === 0 && med.desalinhados.length === 0, okEncaixe, med, encaixe });
  }
  // apaga N.png que sobrariam de uma versão mais longa (o 008 tinha 4)
  for (const a of fs.readdirSync(pasta)) {
    const m = a.match(/^(\d+)\.png$/);
    if (m && Number(m[1]) > arquivos.length) fs.unlinkSync(path.join(pasta, a));
  }
  fs.writeFileSync(path.join(pasta, 'legenda.txt'), `${formatarLegenda(post.legenda)}\n\n${post.hashtags}`, 'utf8');
  fs.writeFileSync(path.join(pasta, 'alt-text.txt'), alts.join('\n'), 'utf8');
  await gravarPreview(pg, pasta, arquivos);
  return relatorio;
}

// Trava de conteúdo: roda ANTES de abrir o navegador.
function conferirRoteiro(produtos) {
  const erros = [];
  for (const post of POSTS) {
    for (const id of post.ids) {
      const p = produtos.find((x) => x.id === id);
      if (!p) erros.push(`${post.numero}: id ${id} não existe`);
      else if (p.disponivel === false) erros.push(`${post.numero}: "${p.nome}" (id ${id}) está VENDIDA`);
    }
    const texto = `${post.legenda} ${JSON.stringify(post.slides)}`;
    if (/R\$\s*\d/.test(texto)) erros.push(`${post.numero}: tem preço (R$)`);
    if (post.soAfeto) { // 25/12: só Feliz Natal e agradecimento, nada de venda
      if (/link|bio|direct|encomend|compra|pix|frete|valores/i.test(texto.replace(/[A-Z]:[^"]+/g, ''))) erros.push(`${post.numero}: post de afeto com palavra de venda`);
    } else if (!/link da bio/.test(post.legenda) || !/direct/.test(post.legenda)) erros.push(`${post.numero}: legenda sem CTA (link da bio + direct)`);
    if (!post.soAfeto && post.slides[post.slides.length - 1].tipo !== 'cta') erros.push(`${post.numero}: último slide não é o CTA`);
    if (post.hashtags.split(/\s+/).filter((h) => h.startsWith('#')).length !== 10) erros.push(`${post.numero}: hashtags != 10`);
    if (/[áàâãéêíóôõúç]/i.test(post.hashtags)) erros.push(`${post.numero}: hashtag com acento`);
    if (/anjos? de luz/i.test(post.legenda) && !(/Batizado/.test(post.legenda) && /Primeira Eucaristia/.test(post.legenda))) erros.push(`${post.numero}: cita anjo sem Batizado e Primeira Eucaristia`);
    for (const s of post.slides) {
      for (const f of fotosDoSlide(s)) {
        if (FOTOS_PROIBIDAS.some((re) => re.test(f))) erros.push(`${post.numero}: foto proibida (Anasor) ${path.basename(f)}`);
        if (!fs.existsSync(f)) erros.push(`${post.numero}: foto não existe ${f}`);
      }
    }
  }
  if (erros.length) throw new Error(`Roteiro com problema:\n - ${erros.join('\n - ')}`);
}

async function main() {
  const produtos = P.carregarProdutos();
  conferirRoteiro(produtos);
  const so = (process.env.SO || '').split(',').filter(Boolean);
  const navegador = await chromium.launch({ channel: 'chrome' });
  const relatorio = [];
  try {
    const pg = await navegador.newPage();
    const cache = new Map();
    const uri = (f) => { if (!cache.has(f)) cache.set(f, P.dataUri(f)); return cache.get(f); };
    const prolongadas = new Map(); const faltando = new Map();
    const ctxBase = {
      uri, prolongadas, faltando,
      pedirFundo: (foto, e) => {
        const chave = `${foto}|${e.l},${e.r},${e.t},${e.b}`;
        if (!prolongadas.has(chave)) faltando.set(chave, [foto, e]);
        return prolongadas.get(chave) || '';
      },
      logoUri: await P.removerFundoLogo(pg, P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'logo-anasor.jpg'))),
      medalhaoUri: await removerFundoBranco(pg, P.dataUri(path.resolve(P.RAIZ, '..', 'site-mae', 'Marca Anasor Sobreira.jpeg'))),
      rostoUri: P.dataUri(path.join(P.RAIZ, 'img', 'institucional', 'quem-somos.jpg')),
    };
    const alvo = POSTS.filter((p) => !so.length || so.includes(p.numero));
    ctxBase.dims = await medirFotos(pg, alvo, ctxBase);
    for (const post of alvo) {
      const r = await gerarPost(pg, post, ctxBase);
      relatorio.push(...r);
      console.log(`${post.numero}-${post.slug}: ${post.slides.length} slides (${post.tema}) ${r.every((x) => x.ok && x.okEncaixe !== false) ? 'OK' : 'ATENÇÃO'}`);
    }
    // dois relatórios: colisão logo×texto (como antes) e o de encaixe
    const gravar = (nome, linhas) => {
      const arq = path.join(SAIDA_RAIZ, nome);
      const antes = fs.existsSync(arq) && so.length ? JSON.parse(fs.readFileSync(arq, 'utf8')) : [];
      const feitos = new Set(alvo.map((p) => `${p.numero}-${p.slug}`));
      const tudo = [...(antes.slides || antes).filter((x) => !feitos.has(x.arquivo.split('/')[0])), ...linhas].sort((a, b) => a.arquivo.localeCompare(b.arquivo));
      return [arq, tudo];
    };
    const [arqCol, col] = gravar('_relatorio-colisoes-fim-de-ano.json', relatorio.map(({ arquivo, formato, ok, med, mantido }) => ({ arquivo, formato, ok, mantido, med })));
    fs.writeFileSync(arqCol, JSON.stringify(col, null, 2), 'utf8');
    const [arqEnc, enc] = gravar('_relatorio-encaixe-fim-de-ano.json', relatorio.map(({ arquivo, formato, okEncaixe, mantido, encaixe }) => ({ arquivo, formato, ok: mantido ? true : okEncaixe, mantido, fotos: encaixe.slots, textosSoltos: encaixe.soltos })));
    const fotos = enc.flatMap((x) => x.fotos);
    const resumo = { slides: enc.length, slidesOk: enc.filter((x) => x.ok).length, fotosMedidas: fotos.length, fotosOk: fotos.filter((f) => f.ok).length, fotosComFundoProlongado: fotos.filter((f) => f.fundoProlongado).length, regra: 'foto cobre 100% do quadro; peça inteira com folga >= 3% em cada lado; centro a no máximo 6% do centro do quadro; nada por cima da peça; nenhum texto sem apoio' };
    fs.writeFileSync(arqEnc, JSON.stringify({ resumo, slides: enc }, null, 2), 'utf8');
    console.log(`\ncolisão/alinhamento: ${col.filter((x) => x.ok).length}/${col.length} slides OK`);
    for (const x of col.filter((y) => !y.ok)) console.log(`  ATENÇÃO ${x.arquivo}: ${JSON.stringify(x.med)}`);
    console.log(`encaixe: ${resumo.slidesOk}/${resumo.slides} slides, ${resumo.fotosOk}/${resumo.fotosMedidas} fotos OK (${resumo.fotosComFundoProlongado} com fundo prolongado)`);
    for (const x of enc.filter((y) => !y.ok)) console.log(`  ATENÇÃO ${x.arquivo}: ${JSON.stringify(x.fotos.filter((f) => !f.ok).map(({ foto, cobreTudo, folgaPct, desvioCentroPct, porCima }) => ({ foto, cobreTudo, folgaPct, desvioCentroPct, porCima })))} ${x.textosSoltos.length ? `soltos: ${x.textosSoltos}` : ''}`);

    if (!process.env.SEM_FOLHA) { await folhaGeral(pg); await folhaRevisao(pg); }
  } finally {
    await navegador.close();
  }
}

// Folha de aprovação: capas em ordem de data, com número/data/hora.
async function folhaGeral(pg) {
  const itens = [
    { numero: '008', rotulo: 'revisado · data a definir' },
    { numero: '018', rotulo: 'revisado · data a definir' },
    ...POSTS.filter((p) => p.data).map((p) => ({ numero: p.numero, rotulo: `${p.data} · ${p.hora} · ${p.tipo === 'PEÇA' ? 'peça' : 'temático'}` })),
  ];
  const pastas = fs.readdirSync(SAIDA_RAIZ);
  const cards = itens.map((it) => {
    const pasta = pastas.find((p) => p.startsWith(`${it.numero}-`));
    const capa = path.join(SAIDA_RAIZ, pasta, '1.png');
    return `<figure><img src="${P.dataUri(capa)}"><figcaption><b>${it.numero}</b><span>${it.rotulo}</span></figcaption></figure>`;
  }).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@1,600&family=Jost:wght@400;600&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box} body{width:2000px;background:#1E150E;color:#F3ECE3;font-family:Jost;padding:50px 46px}
h1{font-family:Fraunces;font-style:italic;font-size:58px;color:#E8C27A} p.d{font-size:24px;margin:10px 0 34px;color:#E3C9A8}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:26px 22px} figure{display:flex;flex-direction:column;gap:10px}
img{width:100%;aspect-ratio:4/5;border-radius:8px;box-shadow:0 10px 24px rgba(0,0,0,.5)} figcaption{display:flex;justify-content:space-between;align-items:baseline;font-size:21px}
figcaption b{font-size:28px;color:#E8C27A} figcaption span{color:#E3C9A8}</style></head>
<body><h1>Posts de feed · 18/12/2026 → 01/01/2027</h1><p class="d">008 e 018 + 30 posts (019–048) · REVISADOS em 18/12 · 12h temático, 19h peça · sem preço · CTA "valores e compra no link da bio" · aguardando aprovação</p><div class="g">${cards}</div></body></html>`;
  await pg.setViewportSize({ width: 2000, height: 1000 });
  await pg.setContent(html, { waitUntil: 'networkidle' });
  await gravarComRetentativa(path.join(SAIDA_RAIZ, '_PREVIEW-18dez-01jan.png'), await pg.screenshot({ fullPage: true }));
  console.log('folha _PREVIEW-18dez-01jan.png gravada');
}

// Folha de revisão: TODOS os slides, com nº do post e do slide embaixo.
async function folhaRevisao(pg) {
  // miniaturas antes de montar: 160 PNGs inteiros estouram a memória do Chrome
  const mini = new Map();
  for (const p of POSTS) {
    for (let i = 1; i <= p.slides.length; i += 1) {
      const a = path.join(SAIDA_RAIZ, `${p.numero}-${p.slug}`, `${i}.png`);
      mini.set(a, await pg.evaluate(async (src) => { const m = new Image(); m.src = src; await m.decode(); const c = document.createElement('canvas'); c.width = 324; c.height = 405; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, 324, 405); return c.toDataURL('image/jpeg', 0.9); }, P.dataUri(a)));
    }
  }
  const linhas = POSTS.map((p) => {
    const pasta = path.join(SAIDA_RAIZ, `${p.numero}-${p.slug}`);
    return `<div class="l">${p.slides.map((_, i) => `<figure><img src="${mini.get(path.join(pasta, `${i + 1}.png`))}"><figcaption><b>${p.numero}</b> · slide ${i + 1}</figcaption></figure>`).join('')}</div>`;
  });
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@1,600&family=Jost:wght@400;600&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box} body{width:3500px;background:#1E150E;color:#F3ECE3;font-family:Jost;padding:50px 46px}
h1{font-family:Fraunces;font-style:italic;font-size:64px;color:#E8C27A;margin-bottom:34px} .g{display:grid;grid-template-columns:1fr 1fr;gap:30px 40px}
.l{display:flex;gap:12px;padding:14px;border-radius:14px;background:#2A1D13} figure{width:${Math.floor((3500 - 92 - 40) / 2 / 7 - 16)}px;display:flex;flex-direction:column;gap:6px}
img{width:100%;aspect-ratio:4/5;border-radius:5px} figcaption{font-size:21px;color:#E3C9A8;text-align:center} figcaption b{color:#E8C27A;font-size:24px}</style></head>
<body><h1>Revisão dos posts 008, 018 e 019–048 · todos os slides</h1><div class="g">${linhas.join('')}</div></body></html>`;
  await pg.setViewportSize({ width: 3500, height: 1000 });
  await pg.setContent(html, { waitUntil: 'networkidle', timeout: 120000 });
  await gravarComRetentativa(path.join(SAIDA_RAIZ, '_PREVIEW-REVISAO-slides.png'), await pg.screenshot({ fullPage: true, timeout: 120000 }));
  console.log('folha _PREVIEW-REVISAO-slides.png gravada');
}

module.exports = { POSTS, folhaGeral, folhaRevisao, gravarPreview };

if (require.main === module) {
  main().catch((e) => { console.error(e.message || e); process.exit(1); });
}
