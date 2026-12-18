// ============================================================
// CAIXA DA PEÇA EM CADA FOTO (bounding box) — revisão do feed de fim de
// ano (Fabrício, 2026-12-18: "fotos fora do encaixe").
//
// Por que existe: antes o enquadramento era "no olho" (object-position +
// zoom), e o gerador não sabia ONDE a peça está na foto — por isso saíam
// alça cortada, prato deslocado e flor sobrando no canto. Com a caixa
// medida foto a foto (grade de 10% sobre a imagem), o encaixe-foto.js
// calcula sozinho o recorte que mostra a peça inteira e centralizada, e
// a checagem automática consegue provar isso.
//
// Formato: 'arquivo': [x0, y0, x1, y1] em % da foto (a PEÇA inteira, com
// alça/tampa/base; sem o pedestal azul nem as flores do cenário).
//   { c:[...], luz:1.4 }   → foto subexposta: só clareia a exposição
//   { c:[...], cena:true } → foto de bastidor (várias peças): a caixa é o
//                            assunto principal, não uma peça única
//
// PROIBIDAS de mostrar a peça inteira (a peça sai cortada na própria
// foto): servem só pra lupa. Ver SO_LUPA no fim.
// ============================================================
const CAIXAS = {
  // pratos
  'prato-melodia-da-primavera.jpg': [23, 33.5, 81, 65.5],
  'prato-buque-de-calla-rubra.jpg': [20.5, 33, 71, 62],
  'prato-buque-de-calla-rubra-4.jpg': [10, 15, 84.5, 53],
  'prato-cerejeira-coral.jpg': [23, 22, 84, 57],
  'prato-cerejeira-coral-6.jpg': [18.5, 21, 81, 65.5],
  'prato-girassois-ao-sol.jpg': [21.5, 27.5, 87.5, 62.5],
  'prato-pavao-real.jpg': [9, 10, 90, 57.5],
  'prato-pavao-real-4.jpg': [19, 30, 77.5, 64],
  'prato-ave-da-alvorada.jpg': [12.5, 21, 91, 66],
  'prato-ave-da-alvorada-2.jpg': [23.5, 35.5, 76.5, 65.5],
  'prato-ave-da-alvorada-4.jpg': [15.5, 15.5, 87, 57],
  'prato-ave-da-alvorada-5.jpg': [6, 18.5, 91.5, 72],
  'prato-ninho-encantado.jpg': [25.5, 26.5, 70.5, 52.5],
  'prato-ninho-encantado-3.jpg': [27.5, 23.5, 74.5, 51],
  'prato-serenata-a-dois-2.jpg': [23.5, 23.5, 72, 49],
  'prato-brisa-de-palmeira-2.jpg': [20, 17.5, 77, 55.5],
  'prato-brisa-de-palmeira-3.jpg': [10, 9.5, 90, 57],
  'prato-renda-portuguesa.jpg': [28, 29.5, 72, 59.5],
  'prato-renda-portuguesa-5.jpg': [9.5, 22.5, 89.5, 66],
  'travessa-bruma-azul.jpg': [14.5, 17, 80, 64.5],
  'prato-eu-amo-pizza-2.webp': [9, 54.5, 82, 98],
  // vasos e esculturas
  'vaso-escultorico-copos-de-leite-em-flor.jpg': [25, 25.5, 73.5, 68],
  'vaso-escultorico-manto-de-folhas.jpg': [32, 27.5, 68.5, 64.5],
  'vaso-escultorico-manto-de-folhas-7.jpg': [29, 33.5, 66, 72],
  'vaso-escultorico-silhueta-e-poesia.jpg': [31.5, 34, 76, 76],
  'vaso-escultorico-silhueta-e-flor-branca.jpg': [44.5, 28.5, 85.5, 80.5],
  'vaso-escultorico-silhueta-e-flor-branca-2.jpg': [21.5, 30, 58.5, 69],
  'vaso-escultorico-silhueta-e-flor-branca-3.jpg': [33.5, 34, 91.5, 88],
  'vaso-escultorico-preto-com-alcas-em-elo.jpg': { c: [10.5, 22.5, 80, 82], luz: 1.75 },
  'vaso-escultorico-preto-com-alcas-em-elo-2.jpg': { c: [29.5, 30, 70.5, 60.5], luz: 1.75 },
  'vaso-jarra-floral-pintada-a-mao.jpg': [14, 43.5, 83, 75],
  'vaso-jarra-floral-pintada-a-mao-2.jpg': [2.5, 37, 77, 71],
  'vaso-jarra-floral-pintada-a-mao-3.jpg': [4.5, 36, 88.5, 73],
  'vaso-vestido-rendado.webp': [24, 12.5, 79.5, 68.5],
  'raku-verde-1.jpg': [17, 23.5, 85.5, 75],
  'raku-verde-2.jpg': [33.5, 29.5, 74.5, 60.5],
  'raku-escuro-1.jpg': [32, 28, 74, 59.5],
  'raku-escuro-3.jpg': [20.5, 35, 79.5, 64],
  'vaso-raku-bruma-esmeralda.webp': [33.5, 16.5, 74, 61],
  // canecas, kits e utilitários
  'caneca-passaro-no-galho.jpg': [12, 43.5, 86.5, 75],
  'caneca-passaro-no-galho-3.jpg': [11.5, 11.5, 97, 70],
  'caneca-passaro-azul.jpg': [7, 27.5, 77.5, 78.5],
  'caneca-passaro-azul-2.jpg': [20.5, 40, 77.5, 80],
  'caneca-surpresa-cachorrinho-2.jpg': [18.5, 34.5, 90, 75],
  'caneca-surpresa-gatinho-3.jpg': [16, 24.5, 80, 70.5],
  'caneca-passarinhos-do-amor.jpg': [5, 9.5, 74, 59],
  'caneca-buque-de-rosas-esculpidas.jpg': [15, 12, 89.5, 75.5],
  'caneca-buque-de-rosas-esculpidas-3.jpg': [5.5, 29.5, 80, 81],
  'caneca-rosas-douradas-champagne.jpg': [4.5, 23, 74, 76],
  'caneca-rosas-douradas-champagne-2.jpg': [11.5, 35.5, 80, 72.5],
  'kit-jogo-de-cha-bule-leiteira-xicaras-petala.jpg': [0.8, 32.5, 94, 88.5],
  'kit-jarra-e-2-copos-rustico-2.jpg': [4.5, 34.5, 93, 92],
  'kit-4-canequinhas-marmorizadas.jpg': [0.2, 44.5, 98, 64],
  'boleira-com-tampa-morangos-e-flores.jpg': [13.5, 38, 89.5, 76.5],
  'kit-3-potinhos-maca.jpg': [21, 31, 86.5, 96],
  'kit-3-potinhos-maca-2.jpg': [3, 44, 98, 69.5],
  'kit-2-tigelinhas-jardim-encantado.jpg': [8.5, 8.5, 89.5, 97.5],
  'kit-4-casinhas-de-fada-luminaria-4.jpg': [10, 44.5, 64, 98.5],
  'saboneteira-redonda-passaro-azul.jpg': [2.5, 45.5, 76, 91],
  'saboneteira-folha-com-passaro-dourado.jpg': [0.8, 51.5, 78, 82.5],
  'saboneteira-folha-com-passaro-dourado-2.jpg': [15.5, 30, 87.5, 95.5],
  'saboneteira-folha-verde-noturna.webp': [21.5, 48, 81, 83.5],
  'porta-joias-jacare-azul-marmorizado-3.jpg': [5.5, 43.5, 98, 91.5],
  'kit-2-copos-ondas-azuis.jpg': [10, 41.5, 91, 67.5],
  'kit-2-copos-ondas-azuis-2.jpg': [10.5, 49.5, 89, 75],
  'terco-de-mesa-graos-de-oracao-2.jpg': [0.8, 40, 97.5, 99],
  'anjo-guardiao-porta-incenso.jpg': [9.5, 29, 93.5, 80.5],
  'coador-de-cafe-de-ceramica.jpg': [8, 30, 92.5, 80.5],
  'pote-ambar-e-meia-noite.webp': [35, 43, 65, 66],
  'pote-ambar-e-meia-noite-2.webp': [32, 36, 67.5, 62],
  'potinho-manto-azul.webp': [30.5, 22.5, 69.5, 66.5],
  // Anjos de Luz e embalagem
  'anjo-de-luz-medio.webp': [20.5, 44.5, 85, 99],
  'anjo-de-luz-silhueta.webp': [36.5, 40.5, 94, 94.5],
  'anjo-de-luz-medio-3.webp': [2, 12.5, 97.5, 83],
  'anjo-cone-1.jpg': [10, 32, 83.5, 78.5],
  'anjo-cone-5.jpg': [14, 27.5, 97, 79],
  'anjo-plaquinha-2.jpg': [25.5, 39, 83, 78.5],
  'anjo-plaquinha-1.jpg': [2, 28.5, 89, 81.5],
  'embalagem-2.jpg': [28, 19, 95.5, 79.5],
  'embalagem-4.jpg': [27, 16, 85.5, 76],
  'embalagem-5.jpg': [14, 17, 85, 82],
  // bastidores (cena: várias peças, sem "a" peça)
  'anjos-biscoito-mesa-1.jpg': { c: [8, 33, 80, 84], cena: true },
  'anjos-biscoito-mesa-2.jpg': { c: [8, 33, 80, 84], cena: true },
  'forno-biscoito-vista-cima-1.jpg': { c: [10, 29, 95, 78], cena: true },
  'forno-potes-1.jpg': { c: [1.5, 39, 97, 88], cena: true },
  'loja-estante-2.jpg': { c: [4, 34, 97, 70], cena: true },
};
// A peça sai cortada na PRÓPRIA foto: só podem aparecer ampliadas na lupa.
const SO_LUPA = [
  'prato-serenata-a-dois.jpg', 'prato-serenata-a-dois-3.jpg', 'prato-serenata-a-dois-4.jpg', 'prato-serenata-a-dois-5.jpg',
  'prato-brisa-de-palmeira-4.jpg', 'prato-pavao-real-3.jpg', 'travessa-bruma-azul-3.jpg', 'pote-ambar-e-meia-noite-5.webp',
  'kit-3-vasos-raku.webp', 'kit-3-vasos-raku-3.webp', 'trio-raku-1.jpg', 'kit-3-xicaras-de-cafe-com-pires-chocolate.jpg',
  'kit-4-canequinhas-marmorizadas-2.jpg', 'kit-4-canequinhas-marmorizadas-3.jpg', 'porta-joias-jacare-azul-marmorizado.jpg',
  'porta-joias-jacare-azul-marmorizado-2.jpg', 'anjo-de-luz-grande.webp', 'kit-4-casinhas-de-fada-luminaria-3.jpg',
];
module.exports = { CAIXAS, SO_LUPA };
