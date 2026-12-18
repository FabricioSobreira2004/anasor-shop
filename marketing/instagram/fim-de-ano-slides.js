#!/usr/bin/env node
// ============================================================
// SLIDES DA LEVA "FIM DE ANO" (posts de feed 019–048 + refação do 008),
// 18/12/2026 → 01/01/2027. Pedido do Fabrício: posts "nível empresa",
// mesmo DNA dos 011–018 (Fraunces + Jost, quadro dourado, caixas 3D
// gummy, medalhão da logo), mas MELHORES e com FORMATOS variados.
//
// 4 temas (o "ctx.tema" de cada slide):
//   noite / creme   → Natal (até 25/12), usam o quadro de natal-quadro.js
//   raku / champanhe → Ano Novo (26/12 em diante), anonovo-quadro.js
//
// Formatos (cada um é uma função slideX(ctx, s) que devolve o HTML):
//   capa (3 layouts: classica / faixa / topo), vitrine, zoom (lupa no
//   detalhe), praQuem, tresJeitos, combina, checklist, ficha, passos,
//   antesDepois, mosaico, contagem, mensagem, dicas, cta.
//
// Regras que o próprio layout garante:
//  - logo (medalhão 3D) sempre irmão solto do <body>, no canto superior
//    direito, fora de qualquer bloco de texto (lição de 2026-12-04, ver
//    verificar-logo-texto.js) — a checagem de colisão roda em todo slide;
//  - classes centralizáveis (.titulo/.sub/.eyebrow) só em texto que é de
//    fato centralizado em x=540 (a checagem acusa o que não estiver);
//  - nenhum <div> dentro de <p> (CLAUDE.md: o parser fecha o <p> sozinho).
//
// REVISÃO 2026-12-18 (Fabrício conferiu slide a slide):
//  - foto: o recorte sai da CAIXA da peça (fotos-caixas.js + encaixe-foto.js),
//    nunca mais de object-position "no olho" — quadro 100% coberto, peça
//    inteira e centralizada, medido no DOM em todo slide;
//  - Natal: guirlanda fina e laço pequeno EM CIMA da moldura, sem entrar na
//    foto; a moldura é a mesma dourada art déco do Ano Novo (a preferida);
//  - nenhum texto solto: todo título/legenda vai em apoio() — caixa 3D,
//    bilhete de papel escrito à mão ou traço de pincel.
// ============================================================

const P = require('./gerar-posts.js');
const N = require('./natal-quadro.js');
const A = require('./anonovo-quadro.js');
const T = require('./tema-escuro-dezembro.js');
const E = require('./encaixe-foto.js');

const W = 1080;
const H = 1350;
const M = 72; // margem segura do feed (mesma do projeto inteiro)
const esc = P.escaparHtml;

// ---------------------------------------------------------------
// TOKENS DE TEMA — um formato só pros 4 temas, pra cada template não
// precisar saber de qual família (Natal/Ano Novo) ele é.
// ---------------------------------------------------------------
function tk(tema) {
  if (tema === 'noite' || tema === 'creme') {
    const t = N.TEMAS[tema];
    return { natal: true, claro: tema === 'creme', texto: t.texto, acento: t.acento, sub: t.sub, ouro: tema === 'creme' ? '#A97C34' : '#E8C27A' };
  }
  const t = A.TEMAS_AN[tema];
  return { natal: false, claro: t.claro, texto: t.texto, acento: t.acento, sub: t.sub, ouro: t.ouro };
}

// Marca d'água "AS" discreta (monograma em ladrilho, bem fraco): a mesma
// do tema escuro de dezembro; a versão clara só troca a cor do traço
// pra terracota (no creme o traço cobre sumia).
const MONOGRAMA_CLARO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='380'%3E%3Ctext x='190' y='245' text-anchor='middle' font-family='Fraunces, Georgia, serif' font-style='italic' font-size='170' fill='none' stroke='%23A8402A' stroke-width='2' opacity='0.05'%3EAS%3C/text%3E%3C/svg%3E")`;

// ---------------------------------------------------------------
// ÍCONES (traço Lucide, o mesmo do site) — os que P.svgIcone não tem.
// ---------------------------------------------------------------
const IC = {
  hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  flower: '<circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/><path d="M12 7.5V9"/><path d="M7.5 12H9"/><path d="M16.5 12H15"/><path d="M12 16.5V15"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  wine: '<path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  bird: '<path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/>',
  cross: '<path d="M12 3v18"/><path d="M6.5 8.5h11"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>',
  waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  apple: '<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/>',
  flame: '<path d="M12 23c4 0 7-3 7-7 0-3-2-5-3-8-1 2-2 3-2 5a3 3 0 0 1-6 0c0-3 2-5 2-8-3 2-5 6-5 11 0 4 3 7 7 7z"/>',
  smoke: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 16h15a3 3 0 1 1-3 3"/><path d="M3 12h18"/>',
  baby: '<path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
};
function icone(nome, tam = 36, cor = '#FFF', traco = 2) {
  const corpo = IC[nome] || (P.svgIcone(nome, tam, cor).replace(/^<svg[^>]*>|<\/svg>$/g, ''));
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;
}

// ---------------------------------------------------------------
// CSS — tudo derivado dos tokens do tema.
// ---------------------------------------------------------------
function css(tema) {
  const t = tk(tema);
  const c = t.claro;
  // Superfícies dos cartões gummy: papel creme no claro, couro escuro no
  // escuro — com o mesmo "degrau" sólido + sombra de contato do site.
  const cartaoBg = c ? 'linear-gradient(180deg, #FFFDF8, #F4EADB)' : 'linear-gradient(180deg, rgba(66,42,26,0.96), rgba(30,20,12,0.97))';
  const cartaoDegrau = c ? '#D8C3A4' : '#120B06';
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
    body { position: relative; font-family: 'Jost', sans-serif; color: ${t.texto}; }
    ${N.cssQuadro()}
    ${A.cssQuadroAn()}
    /* tratamento de luz/cor da foto: leve, uniforme e honesto (sem mudar
       a cor do esmalte) — só tira o "acinzentado" de foto de celular */
    .janela img, .lente-foto { filter: brightness(1.035) contrast(1.06) saturate(1.06); }
    .marca-as { position:absolute; inset:0; background-image:${c ? MONOGRAMA_CLARO : T.MONOGRAMA_ESCURO}; background-size:380px; pointer-events:none; z-index:0; }

    .titulo { font-family:'Fraunces', serif; font-style:italic; font-weight:600; text-align:center; color:${t.texto}; letter-spacing:-0.01em;
      font-variation-settings: 'opsz' 144, 'SOFT' 60;
      text-shadow:${c ? '0 2px 0 rgba(255,255,255,0.7)' : '0 0 34px rgba(232,194,122,0.30), 0 3px 10px rgba(0,0,0,0.55)'}; }
    .sub { font-family:'Jost', sans-serif; font-weight:500; font-size:30px; line-height:1.36; color:${t.sub}; text-align:center; }
    .sub b { color:${t.acento}; font-weight:600; }
    .eyebrow { font-family:'Jost', sans-serif; font-weight:600; font-size:24px; letter-spacing:0.14em; text-transform:uppercase; color:${t.acento}; text-align:center; }

    /* etiqueta do topo (o "assunto" do slide) — pílula 3D */
    .etq-topo { position:absolute; left:${M}px; top:${M}px; z-index:8; display:inline-flex; align-items:center; gap:12px;
      font-weight:600; font-size:25px; letter-spacing:0.04em; color:${c ? '#FFF8EE' : '#2A1A0C'};
      padding:15px 28px 15px 22px; border-radius:999px;
      background:${c ? 'linear-gradient(180deg, #C9613F, #A8402A 70%, #96361F)' : 'linear-gradient(180deg, #F6E3B4, #D4A547 60%, #B8873E)'};
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -3px 6px rgba(0,0,0,0.2), 0 5px 0 ${c ? '#6E2414' : '#7A5A2A'}, 0 14px 26px rgba(0,0,0,0.32); }

    /* medalhão 3D da logo */
    .chip-logo { position:absolute; z-index:9; border-radius:50%; display:flex; align-items:center; justify-content:center;
      background: conic-gradient(from 210deg, #8A6A36, #F6E3B4, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #8A6A36);
      box-shadow: 0 16px 30px rgba(0,0,0,0.42), 0 5px 0 #5E4220, inset 0 2px 3px rgba(255,255,255,0.75), inset 0 -3px 5px rgba(60,30,5,0.45); }
    .chip-logo .miolo { overflow:hidden; width:84%; height:84%; border-radius:50%; display:flex; align-items:center; justify-content:center; padding:14%;
      background:${c ? 'radial-gradient(circle at 35% 30%, #FFFFFF, #F3E9DA 75%)' : 'radial-gradient(circle at 35% 30%, #3A2516, #17110C 78%)'};
      box-shadow: inset 0 4px 10px rgba(0,0,0,0.35); position:relative; }
    .chip-logo .miolo::after { content:''; position:absolute; inset:0; border-radius:50%; background:radial-gradient(ellipse 70% 40% at 35% 18%, rgba(255,255,255,0.30), rgba(255,255,255,0) 70%); }
    .chip-logo img { width:100%; height:100%; object-fit:contain; transform:scale(1.75); } /* o arquivo da logo tem muita margem: sem isso ela some no medalhão */

    .rosto-anasor { position:relative; border-radius:50%; display:flex; align-items:center; justify-content:center; flex:none;
      background: conic-gradient(from 200deg, #8A6A36, #F4DDA6, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #8A6A36);
      box-shadow: 0 0 60px rgba(255,214,140,0.30), 0 24px 46px rgba(0,0,0,0.42), 0 7px 0 #5E4220, inset 0 2px 3px rgba(255,255,255,0.7); }
    .rosto-anasor .miolo { width:90%; height:90%; border-radius:50%; overflow:hidden; background:#FBF6EF; box-shadow: inset 0 6px 14px rgba(0,0,0,0.45); position:relative; }
    .rosto-anasor img { width:100%; height:100%; object-fit:cover; }

    /* SELOS 3D da loja (Feito à mão / Peça única / Frete grátis / Compra segura) */
    .selos { display:flex; justify-content:center; gap:14px; width:${W - 2 * M}px; }
    .selo-3d { width:222px; display:flex; flex-direction:column; align-items:center; gap:12px; }
    .selo-3d__med { width:84px; height:84px; border-radius:50%; display:flex; align-items:center; justify-content:center; position:relative;
      background: conic-gradient(from 210deg, #8A6A36, #F6E3B4, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #8A6A36);
      box-shadow: 0 5px 0 #5E4220, 0 14px 22px rgba(0,0,0,0.32), inset 0 2px 2px rgba(255,255,255,0.7); }
    .selo-3d__med::before { content:''; position:absolute; inset:9px; border-radius:50%;
      background: radial-gradient(circle at 35% 28%, #E58A68, #B5502F 55%, #8E3522);
      box-shadow: inset 0 3px 5px rgba(255,255,255,0.35), inset 0 -4px 8px rgba(0,0,0,0.35); }
    .selo-3d__med svg { position:relative; z-index:1; filter: drop-shadow(0 1px 1px rgba(0,0,0,0.35)); }
    .selo-3d__txt { font-weight:600; font-size:22px; line-height:1.22; text-align:center; color:${c ? '#4A3626' : '#F1E4D0'}; }

    .botao { position:relative; display:inline-flex; align-items:center; justify-content:center; gap:16px; padding:24px 66px; border-radius:999px;
      font-weight:600; font-size:35px; color:#FFF;
      background: linear-gradient(180deg, #D8775A, #A8402A 60%, #8E3522);
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -6px 10px rgba(0,0,0,0.28), 0 0 0 4px #E8C27A, 0 11px 0 4px #6A2414, 0 26px 36px rgba(0,0,0,0.38); }
    .botao::before { content:''; position:absolute; left:26px; right:26px; top:7px; height:38%; border-radius:999px; background:linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0.04)); }
    .botao > * { position:relative; }
    .fita { display:inline-flex; align-items:center; gap:12px; font-weight:600; font-size:26px; color:#3E2E22; padding:13px 30px; border-radius:12px;
      background: linear-gradient(180deg, #F6E3B4, #D4A547); box-shadow: inset 0 2px 0 rgba(255,255,255,0.55), 0 5px 0 #8A6A2A, 0 12px 22px rgba(0,0,0,0.28); }
    .linha-direct { display:inline-flex; align-items:center; gap:12px; font-weight:500; font-size:28px; color:${t.texto}; }

    /* cartão gummy (listas, dicas, legendas) */
    .cartao { position:absolute; }
    .cartao, .painel { border-radius:30px; background:${cartaoBg}; border:1.5px solid ${c ? 'rgba(185,140,80,0.55)' : 'rgba(217,178,111,0.55)'};
      box-shadow: inset 0 1.5px 0 ${c ? '#FFFFFF' : 'rgba(255,236,200,0.25)'}, inset 0 -6px 12px ${c ? 'rgba(140,100,60,0.10)' : 'rgba(0,0,0,0.35)'}, 0 7px 0 ${cartaoDegrau}, 0 20px 36px rgba(0,0,0,${c ? 0.18 : 0.45}); }
    .med-ic { flex:none; border-radius:50%; display:flex; align-items:center; justify-content:center; position:relative;
      background: radial-gradient(circle at 35% 28%, #E58A68, #B5502F 55%, #8E3522);
      box-shadow: 0 0 0 5px ${c ? '#F0DDB8' : '#C9A35A'}, 0 5px 0 5px ${c ? '#C9A97A' : '#6E4E1E'}, 0 14px 22px rgba(0,0,0,0.3), inset 0 3px 5px rgba(255,255,255,0.35); }
    .num-3d { flex:none; display:inline-flex; align-items:center; justify-content:center; border-radius:50%; font-family:'Fraunces', serif; font-weight:700; color:#2A1A0C;
      background: conic-gradient(from 210deg, #8A6A36, #F6E3B4, #D4A547, #7A5A2A, #F4DDA6, #8A6A36);
      box-shadow: 0 5px 0 #5E4220, 0 12px 20px rgba(0,0,0,0.32), inset 0 2px 2px rgba(255,255,255,0.7); }
    .txt-forte { font-family:'Fraunces', serif; font-style:italic; font-weight:600; color:${t.texto}; line-height:1.08; }
    .txt-corpo { font-weight:500; color:${c ? '#6B4E36' : '#E6D3BC'}; line-height:1.32; }
    .txt-rot { font-weight:600; letter-spacing:0.06em; color:${t.ouro}; }

    /* moldura simples (fotos pequenas: mosaico, combina, contagem) */
    .mold-s { position:absolute; border-radius:18px; padding:12px; z-index:3;
      background: linear-gradient(135deg, #8C6A32, #F6E3B4 22%, #C9A35A 45%, #FFF1CC 60%, #B8924A 80%, #8C6A32);
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.6), inset 0 -3px 6px rgba(70,40,10,0.45), 0 22px 40px rgba(0,0,0,${c ? 0.26 : 0.55}), 0 6px 0 #6E4E1E; }
    .mold-s .janela { width:100%; height:100%; border-radius:9px; overflow:hidden; position:relative; background:#1A120C; box-shadow: 0 0 0 2px rgba(80,50,15,0.6); }
    .mold-s .janela::after { content:''; position:absolute; inset:0; box-shadow: inset 0 10px 20px rgba(0,0,0,0.35); }
    .mold-s img { width:100%; height:100%; object-fit:cover; display:block; }

    /* faixa (fita de cetim) da capa "faixa" */
    .faixa { position:absolute; z-index:7; left:50%; transform:translateX(-50%); display:flex; align-items:center; justify-content:center; padding:0 70px;
      background:${c ? 'linear-gradient(180deg, #D0694A, #A8402A 55%, #8E3522)' : 'linear-gradient(180deg, #F8E7BE, #D9B26A 50%, #B88A3E)'};
      box-shadow: inset 0 3px 0 rgba(255,255,255,0.45), inset 0 -5px 10px rgba(0,0,0,0.22), 0 9px 0 ${c ? '#6A2414' : '#6E4E1E'}, 0 26px 40px rgba(0,0,0,0.4); border-radius:14px; }
    .faixa::before, .faixa::after { content:''; position:absolute; top:22px; width:80px; height:100%; z-index:-1;
      background:${c ? '#7A2C1C' : '#9C7434'}; }
    .faixa::before { left:-52px; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 26% 50%); }
    .faixa::after { right:-52px; clip-path: polygon(0 0, 100% 0, 74% 50%, 100% 100%, 0 100%); }
    .faixa .titulo { color:${c ? '#FFF8EE' : '#2A1A0C'}; text-shadow:${c ? '0 2px 0 rgba(90,20,8,0.45)' : '0 2px 0 rgba(255,250,230,0.6)'}; white-space:nowrap; }

    .lente { position:absolute; z-index:6; border-radius:50%; padding:14px;
      background: conic-gradient(from 210deg, #8A6A36, #F6E3B4, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #8A6A36);
      box-shadow: 0 30px 50px rgba(0,0,0,0.5), 0 8px 0 #5E4220, inset 0 2px 3px rgba(255,255,255,0.75); }
    .lente-foto { width:100%; height:100%; border-radius:50%; background-repeat:no-repeat; box-shadow: inset 0 8px 20px rgba(0,0,0,0.45); position:relative; }
    .lente-foto::after { content:''; position:absolute; inset:0; border-radius:50%; background: radial-gradient(ellipse 60% 35% at 32% 20%, rgba(255,255,255,0.32), rgba(255,255,255,0) 70%); }
    .numero-foil { font-family:'Fraunces', serif; font-weight:700; font-style:italic; line-height:0.9; letter-spacing:-0.03em;
      background: linear-gradient(180deg, #FFF3CF 0%, #E9C77E 35%, #B8873E 62%, #F6DFA6 80%, #9C7434 100%); -webkit-background-clip:text; background-clip:text; color:transparent;
      filter: drop-shadow(0 4px 0 ${c ? '#9C7434' : '#5E4220'}) drop-shadow(0 18px 24px rgba(0,0,0,0.35)); }

    /* ---- encaixe: a janela recorta, a <img> vem posicionada em px ---- */
    .janela { position:absolute; overflow:hidden; background:#1A120C; }
    .janela img { position:absolute; display:block; max-width:none; }
    .janela::after { content:''; position:absolute; inset:0; border-radius:inherit; box-shadow: inset 0 10px 20px rgba(0,0,0,0.28), inset 0 -5px 12px rgba(0,0,0,0.14); pointer-events:none; }

    /* ---- apoios de texto (nada flutuando) ---- */
    .apoio { position:relative; display:inline-flex; flex-direction:column; align-items:center; text-align:center; max-width:${W - 2 * M}px; }
    .ap-caixa { padding:18px 46px 20px; gap:6px; }
    .ap-caixa .titulo { text-shadow:none; }
    .ap-papel { padding:24px 58px 22px; gap:2px; border-radius:4px 6px 5px 7px; transform:rotate(-1.1deg); color:#5A2E1E;
      background: repeating-linear-gradient(180deg, rgba(168,64,42,0) 0 45px, rgba(168,64,42,0.10) 45px 47px), linear-gradient(160deg, #FFFEF9, #FBF1DD 70%, #F3E3C6);
      box-shadow: 0 1px 0 #FFF inset, 0 2px 3px rgba(60,30,10,0.25), 0 16px 26px rgba(40,20,5,${c ? 0.24 : 0.55}), 12px 22px 20px -14px rgba(40,20,5,0.35); }
    .ap-papel::before { content:''; position:absolute; top:-15px; left:50%; width:128px; height:30px; transform:translateX(-50%) rotate(1.6deg);
      background:linear-gradient(180deg, rgba(214,120,90,0.85), rgba(184,87,58,0.85)); box-shadow:0 3px 5px rgba(0,0,0,0.2);
      clip-path:polygon(0 0, 2% 25%, 0 50%, 2% 75%, 0 100%, 100% 100%, 98% 75%, 100% 50%, 98% 25%, 100% 0); }
    .ap-papel .titulo, .ap-papel .sub, .ap-papel .mao { font-family:'Caveat', cursive; font-style:normal; font-weight:700; color:#6B2E1C; text-shadow:none; letter-spacing:0; font-variation-settings:normal; }
    .ap-papel .titulo { padding:0 0.16em; } /* o traço final da Caveat passa da caixa e era cortado */
    .sub, .mao, .txt-corpo { text-wrap:balance; }
    .ap-papel .sub, .ap-papel .mao { color:#7A4A32; font-weight:600; text-align:center; }
    .ap-papel .sub b { color:#A8402A; font-weight:700; }
    .ap-traco { gap:30px; }
    .ap-traco .txt { position:relative; display:block; padding:0 30px 10px; }
    .ap-traco .txt > svg { position:absolute; left:-2%; width:104%; bottom:-24px; height:38px; z-index:0; filter:drop-shadow(0 5px 4px rgba(0,0,0,${c ? 0.18 : 0.45})); }
    .ap-traco .titulo { position:relative; z-index:1; }
    .plaqueta { display:inline-flex; align-items:center; justify-content:center; gap:10px; text-align:center; border-radius:16px; padding:10px 26px 11px; background:${cartaoBg};
      border:1.5px solid ${c ? 'rgba(185,140,80,0.55)' : 'rgba(217,178,111,0.55)'}; box-shadow: inset 0 1.5px 0 ${c ? '#FFFFFF' : 'rgba(255,236,200,0.25)'}, 0 5px 0 ${cartaoDegrau}, 0 12px 20px rgba(0,0,0,${c ? 0.16 : 0.45}); }
    .aro { position:absolute; border-radius:50%; background: conic-gradient(from 210deg, #8A6A36, #F6E3B4, #D4A547, #7A5A2A, #F4DDA6, #9C7A40, #F6E3B4, #8A6A36);
      box-shadow: 0 0 90px rgba(255,214,140,${c ? 0.35 : 0.30}), 0 40px 60px rgba(0,0,0,${c ? 0.32 : 0.6}), 0 12px 0 #5E4220, inset 0 4px 5px rgba(255,255,255,0.8), inset 0 -6px 10px rgba(60,30,5,0.5); }
    .aro::after { content:''; position:absolute; inset:24px; border-radius:50%; box-shadow:0 0 0 4px rgba(90,60,20,0.55), 0 0 0 8px rgba(255,244,214,0.5); }
  `;
}

// ---------------------------------------------------------------
// PEÇAS COMUNS
// ---------------------------------------------------------------
function fundo(ctx) {
  return tk(ctx.tema).natal ? N.fundoTemaHtml(ctx.tema, W, H, ctx.semente) : A.fundoAnoNovoHtml(ctx.tema, W, H, ctx.semente);
}
// Os brilhos agora ficam ATRÁS de tudo (z-index 0 num contexto próprio):
// antes caíam por cima da peça e de letras ("Arrast✦").
function brilho(ctx, qtd) {
  const b = tk(ctx.tema).natal ? N.glitterHtml(ctx.tema, W, H, ctx.semente, qtd) : A.brilhosHtml(ctx.tema, W, H, ctx.semente, qtd);
  return `<div style="position:absolute; inset:0; z-index:0;">${b}</div>`;
}
function pagina(ctx, corpo, glitter = 45) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght,SOFT@9..144,0,400..700,0..100;9..144,1,400..700,0..100&family=Jost:wght@400;500;600&family=Caveat:wght@600;700&display=block" rel="stylesheet">
<style>${css(ctx.tema)}</style></head>
<body>${fundo(ctx)}<div class="marca-as"></div>${brilho(ctx, glitter)}${corpo}</body></html>`;
}
function logo(ctx, tam = 120, x = W - M - 120, y = 40) {
  const src = tk(ctx.tema).claro ? ctx.logoUri : ctx.medalhaoUri;
  return `<div class="chip-logo" style="left:${x}px; top:${y}px; width:${tam}px; height:${tam}px;"><div class="miolo"><img src="${src}" alt="Anasor Sobreira"></div></div>`;
}
const ESTRELA = (cor) => `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 1.5l2.2 7.1H21l-5.6 4.2 2.1 7-5.5-4.3-5.5 4.3 2.1-7L3 8.6h6.8z" fill="${cor}"/></svg>`;
// Coração 3D (roxo/rosa), usado no lugar do emoji: emoji dentro da arte
// sai chapado e com cara de fonte do sistema.
let nCor = 0;
function coracao(cor = 'roxo', tam = 58) {
  nCor += 1;
  const [a, b, c] = cor === 'rosa' ? ['#FFC2D6', '#E8618F', '#A32C5C'] : ['#E0C3FF', '#9B5DE0', '#5B2A9C'];
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 48 48" style="vertical-align:-0.12em; margin-left:10px; filter:drop-shadow(0 4px 4px rgba(0,0,0,0.3));"><defs><radialGradient id="cor${nCor}" cx="34%" cy="26%" r="80%"><stop offset="0%" stop-color="${a}"/><stop offset="45%" stop-color="${b}"/><stop offset="100%" stop-color="${c}"/></radialGradient></defs><path d="M24 43C10 33 4 25 4 16.5 4 10 9 5.5 14.5 5.5c4 0 7.500 2.200 9.500 6 2-3.800 5.500-6 9.500-6C39 5.500 44 10 44 16.500 44 25 38 33 24 43z" fill="url(#cor${nCor})"/><ellipse cx="14" cy="14" rx="4.600" ry="3" fill="#fff" opacity="0.7" transform="rotate(-35 14 14)"/></svg>`;
}
const comCoracao = (txt, tam) => txt.replace(/\{\{(roxo|rosa)\}\}/g, (_, c) => coracao(c, Math.round(tam * 0.92)));
function etqTopo(ctx, texto) {
  if (!texto) return '';
  const t = tk(ctx.tema);
  return `<div class="etq-topo" style="top:62px;">${ESTRELA(t.claro ? '#FFF8EE' : '#2A1A0C')}<span>${esc(texto)}</span></div>`;
}
function rosto(ctx, tam) {
  return `<div class="rosto-anasor" style="width:${tam}px; height:${tam}px;"><div class="miolo"><img src="${ctx.rostoUri}" alt="Ilustração da Anasor Sobreira"></div></div>`;
}

// JANELA DA FOTO — o coração da revisão. Recebe o retângulo do quadro e
// devolve a foto já recortada pela caixa da peça. Se faltar fundo, usa a
// versão prolongada (preparada antes pelo gerador; ver ctx.pedirFundo).
function janela(ctx, foto, x, y, w, h, { redondo = false, ocupa = 0.82, raio = 4, z = 3 } = {}) {
  const { caixa, luz, cena } = E.caixaDa(foto);
  const [Wn, Hn] = ctx.dims(foto);
  const q = E.enquadrar({ bw: w, bh: h, W: Wn, H: Hn, caixa, ocupa });
  let uri = ctx.uri(foto); let Wt = Wn; let Ht = Hn; let cx = caixa; let px = q.x; let py = q.y;
  if (q.ext) {
    const e = q.ext;
    Wt = Wn + e.l + e.r; Ht = Hn + e.t + e.b;
    cx = [(caixa[0] * Wn + e.l) / Wt, (caixa[1] * Hn + e.t) / Ht, (caixa[2] * Wn + e.l) / Wt, (caixa[3] * Hn + e.t) / Ht];
    px -= e.l * q.s; py -= e.t * q.s;
    uri = ctx.pedirFundo(foto, e);
  }
  const nome = foto.split(/[\\/]/).pop();
  return `<div class="janela" data-foto="${nome}" data-caixa="${cx.join(',')}" ${redondo ? 'data-redondo="1"' : ''} ${cena ? 'data-cena="1"' : ''} ${q.ext ? 'data-ext="1"' : ''} style="left:${x}px; top:${y}px; width:${w}px; height:${h}px; border-radius:${redondo ? '50%' : `${raio}px`}; z-index:${z};"><img src="${uri}" alt="" style="left:${px.toFixed(2)}px; top:${py.toFixed(2)}px; width:${(Wt * q.s).toFixed(2)}px; height:${(Ht * q.s).toFixed(2)}px;${luz !== 1 ? ` filter:brightness(${luz}) contrast(1.04) saturate(1.08);` : ''}"></div>`;
}

// Enfeite de Natal FINO: guirlanda estreita e laço pequeno apoiados na
// borda de cima da moldura + raminho no canto de baixo. Nada entra na
// foto (pedido: "a peça tem que aparecer mais que a decoração").
function enfeiteNatal(ctx, q) {
  const rng = T.criarRng(`fino-${ctx.semente}-${q.x}-${q.y}`);
  const borda = q.borda;
  const e = Math.max(0.26, Math.min(0.38, borda / 110)); // mais fina nos quadros pequenos
  const yG = q.y + borda * 0.28;
  const x0 = q.x + 6; const x1 = q.x + q.w - 6;
  const cam = { fundo: [], meio: [], frente: [] };
  const n = Math.round((x1 - x0) / (34 * e));
  for (let i = 0; i <= n; i += 1) {
    const x = x0 + (i / n) * (x1 - x0);
    const c = ['fundo', 'meio', 'frente'][i % 3];
    const ang = (x < q.x + q.w / 2 ? 180 : 0) + (rng() - 0.5) * 54;
    cam[c].push(N.galhoSvg(x, yG - 6 + (rng() - 0.5) * 8, 84 * e * (0.8 + rng() * 0.4), ang, rng, e, c));
  }
  const luzes = N.piscaPisca(x0 + 12, x1 - 12, yG - 8, 3, 52, rng, 0.35).svg;
  const laco = N.lacoSvg(q.x + q.w / 2, yG - 8, Math.min(112, borda * 2.5), N.TEMAS[ctx.tema].laco);
  let canto = '';
  if (!q.semCanto) {
    const bx = q.x + q.w - 6; const by = q.y + q.h + 4;
    const k = Math.min(1, borda / 38); // moldura estreita, raminho menor: não encosta na peça
    const g = [];
    for (let i = 0; i < 9; i += 1) g.push(N.galhoSvg(bx, by, (62 + rng() * 22) * k, -175 + i * 24 + (rng() - 0.5) * 10, rng, 0.42 * k, ['fundo', 'meio', 'frente'][i % 3]));
    canto = `<g class="enfeite">${g.join('')}${N.bolaSvg(bx - 34 * k, by - 22 * k, 0, 13 * k, 'ouro', rng, true)}${N.azevinho(bx, by - 6, 0.46 * k)}</g>`;
  }
  return `<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:5; overflow:visible; pointer-events:none;">${N.defsGlobais()}
    <g class="enfeite">${cam.fundo.join('')}${cam.meio.join('')}${cam.frente.join('')}</g>${luzes}<g class="enfeite">${laco}</g>${canto}</svg>`;
}

// O quadro grande: a mesma moldura dourada art déco nos 4 temas; o que
// muda é a festa em volta (raminho de Natal ou fogos e confete).
function moldura(ctx, q) {
  const borda = q.borda || 40;
  const t = tk(ctx.tema);
  const janelaHtml = janela(ctx, q.foto, q.x + borda, q.y + borda, q.w - 2 * borda, q.h - 2 * borda, { ocupa: q.ocupa });
  const base = { tema: t.claro ? 'champanhe' : 'raku', semente: `${ctx.semente}-${q.x}-${q.y}`, x: q.x, y: q.y, w: q.w, h: q.h, escala: q.escala || 0.8, borda, janelaHtml };
  if (t.natal) return A.quadroAnoNovoHtml({ ...base, confete: false, fogos: false }, W, H).html + enfeiteNatal(ctx, { ...q, borda });
  return A.quadroAnoNovoHtml({ ...base, confete: q.confete, fogos: q.fogos }, W, H).html;
}
function moldS(ctx, x, y, w, h, foto) {
  return `<div class="mold-s" style="left:${x}px; top:${y}px; width:${w}px; height:${h}px;"></div>${janela(ctx, foto, x + 12, y + 12, w - 24, h - 24, { raio: 9, z: 4, ocupa: 0.84 })}`;
}
// Os 4 selos da loja. Anjos de Luz NÃO são peça única (feitos em
// quantidade — CLAUDE.md): neles o 2º selo vira "Embalado pra presente".
function selos(anjo = false) {
  const itens = [
    ['hand', 'Feito<br>à mão'],
    anjo ? ['gift', 'Embalado<br>pra presente'] : ['gem', 'Peça<br>única'],
    ['truck', 'Frete grátis p/<br>todo o Brasil'],
    ['shield-check', 'Compra<br>segura'],
  ];
  return `<div class="painel selos" style="padding:24px 10px 20px;">${itens.map(([ic, txt]) => `<div class="selo-3d"><div class="selo-3d__med">${icone(ic, 36, '#FFF8EE', 2.1)}</div><span class="selo-3d__txt">${txt}</span></div>`).join('')}</div>`;
}
// Enfeite de topo dos slides SEM quadro grande. Natal: guirlanda fina
// colada no alto da página, laço pequeno. Ano Novo: fogos + confete.
function enfeiteTopo(ctx) {
  const rng = T.criarRng(`topo-${ctx.semente}`);
  if (tk(ctx.tema).natal) {
    const cam = { fundo: [], meio: [], frente: [] };
    for (let i = 0; i <= 92; i += 1) {
      const c = ['fundo', 'meio', 'frente'][i % 3];
      cam[c].push(N.galhoSvg((i / 92) * W, 4 + (rng() - 0.5) * 8, 46 + rng() * 20, (i < 46 ? 180 : 0) + (rng() - 0.5) * 60, rng, 0.46, c));
    }
    const bolas = [0.07, 0.36, 0.64, 0.93].map((f, i) => N.bolaSvg(W * f, 6, 10, 13 + (i % 2) * 3, N.TEMAS[ctx.tema].bolas[i], rng, i % 2 === 0)).join('');
    return `<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:2;">${N.defsGlobais()}<g filter="url(#sombraGuirlanda)">${cam.fundo.join('')}${cam.meio.join('')}</g>${bolas}${cam.frente.join('')}${N.piscaPisca(10, W - 10, 8, 4, 60, rng, 0.35).svg}${N.lacoSvg(W / 2, 14, 104, N.TEMAS[ctx.tema].laco)}</svg>`;
  }
  return `<svg class="an-enfeites" width="${W}" height="${H}" style="z-index:1;">${A.topoFestaSvg(W, rng, ctx.tema)}</svg>`;
}
function bloco(top, bottom, conteudo, gap = 14, extra = '') {
  return `<div style="position:absolute; left:${M}px; right:${M}px; top:${top}px; ${bottom != null ? `bottom:${bottom}px;` : ''} display:flex; flex-direction:column; align-items:center; justify-content:center; gap:${gap}px; text-align:center; z-index:7; ${extra}">${conteudo}</div>`;
}
// line-height 1.18 (não 1.04): o itálico do Fraunces desenha acima da
// caixa da linha; com entrelinha apertada o scrollHeight passa o
// clientHeight e o encolherTitulo() (verificar-logo-texto.js) reduzia o
// título até o mínimo de 28px — achado no 1º teste desta leva.
const titulo = (txt, tam, maxLinhas = 2) => `<h1 class="titulo" id="titulo" data-max-linhas="${maxLinhas}" style="font-size:${tam}px; line-height:1.18;">${comCoracao(txt, tam)}</h1>`;

// APOIO DO TEXTO — os 3 estilos alternam entre os slides (ctx.estilo vem
// do gerador) pra não ficar tudo com a mesma caixa:
//   caixa = placa 3D | papel = bilhete com durex, letra de mão | traco =
//   pincelada embaixo do título (a legenda vai numa plaqueta 3D).
function pincelada(ctx) {
  const c = tk(ctx.tema).claro;
  const g = `pin${Math.round(T.criarRng(ctx.semente)() * 1e6)}`;
  const [a, b, d] = c ? ['#E9A58A', '#D0694A', '#B5502F'] : ['#F6E3B4', '#D4A547', '#9C7434'];
  return `<svg viewBox="0 0 600 42" preserveAspectRatio="none"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${b}"/><stop offset="0.4" stop-color="${a}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
    <path d="M6,25 C90,10 210,8 330,12 C440,15 530,12 594,17 C560,21 500,21 470,23 C520,24 548,26 566,29 C430,26 300,27 190,31 C120,33 60,37 22,36 C40,31 60,30 74,28 C44,29 20,29 6,25 Z" fill="url(#${g})"/></svg>`;
}
function apoio(ctx, s, { tam = 56, linhas = 2, subTam = 28, estilo } = {}) {
  const est = s.apoio || estilo || ctx.estilo || 'caixa';
  if (est === 'papel') {
    return `<div class="apoio ap-papel">${titulo(s.titulo, Math.round(tam * 1.2), linhas).replace('line-height:1.18', 'line-height:1.3; margin:-6px 0 -8px')}${s.sub ? `<p class="sub" style="font-size:${Math.round(subTam * 1.3)}px; line-height:1.15;">${s.sub}</p>` : ''}</div>`;
  }
  if (est === 'traco') {
    return `<div class="apoio ap-traco"><div class="txt">${pincelada(ctx)}${titulo(s.titulo, tam, linhas)}</div>${s.sub ? `<div class="plaqueta"><p class="sub" style="font-size:${subTam - 1}px;">${s.sub}</p></div>` : ''}</div>`;
  }
  return `<div class="apoio painel ap-caixa">${titulo(s.titulo, tam, linhas)}${s.sub ? `<p class="sub" style="font-size:${subTam}px;">${s.sub}</p>` : ''}</div>`;
}
const legenda = (txt, tam = 28) => `<div class="plaqueta"><p class="sub" style="font-size:${tam}px;">${txt}</p></div>`;

// Cabeçalho dos slides "de conteúdo": entre a etiqueta/logo e os quadros.
function cabecalho(ctx, s, tam = 50) {
  const duas = /<br>/.test(s.titulo);
  return bloco(duas ? 178 : 190, H - 352, apoio(ctx, s, { tam: duas ? tam - 4 : tam + 4, subTam: 25 }), 0);
}

// ============================================================
// FORMATOS
// ============================================================

// CAPA — funciona sozinha no grid: foto grande + título curto.
function slideCapa(ctx, s) {
  const lay = s.layout || 'classica';
  if (lay === 'faixa') {
    return pagina(ctx, `
      ${etqTopo(ctx, s.chip)}
      ${moldura(ctx, { foto: s.foto, x: 120, y: 190, w: 840, h: 842, borda: 42, semCanto: true })}
      <div class="faixa" style="top:1000px; height:126px; min-width:760px;">${titulo(s.titulo, 60, 1)}</div>
      ${s.sub ? bloco(1166, 56, legenda(s.sub, 30)) : ''}
      ${logo(ctx)}`);
  }
  if (lay === 'topo') {
    return pagina(ctx, `
      <div style="position:absolute; left:204px; right:204px; top:40px; height:216px; display:flex; align-items:center; justify-content:center; z-index:7;">${apoio(ctx, s, { tam: 58, subTam: 25 })}</div>
      ${moldura(ctx, { foto: s.foto, x: 124, y: 296, w: 832, h: 982, borda: 42 })}
      ${logo(ctx, 120, 64, 40)}`);
  }
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${moldura(ctx, { foto: s.foto, x: 140, y: 190, w: 800, h: 806, borda: 40 })}
    ${bloco(1018, 44, apoio(ctx, s, { tam: 64, subTam: 29 }))}
    ${logo(ctx)}`);
}

// VITRINE — foto no quadro + etiqueta 3D (nome + frase curta).
function slideVitrine(ctx, s) {
  const t = tk(ctx.tema);
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${moldura(ctx, { foto: s.foto, x: 140, y: 190, w: 800, h: 866, borda: 40 })}
    <div class="cartao" style="left:140px; right:140px; top:1096px; height:178px; z-index:7; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; text-align:center;">
      <h2 class="titulo" style="font-size:48px; line-height:1.08; text-shadow:none;">${esc(s.nome)}</h2>
      <span class="txt-rot" style="font-size:25px; display:inline-flex; align-items:center; gap:10px;">${ESTRELA(t.ouro)}${esc(s.frase)}</span>
    </div>
    ${logo(ctx)}`, 40);
}

// Recorte da lupa: centra em foco [fx,fy] mostrando `rw` da largura da foto.
function lente(ctx, foto, foco, rw, x, y, D, aro = 14) {
  const [Wn, Hn] = ctx.dims(foto);
  const Di = D - 2 * aro;
  const bgW = Di / rw; const bgH = (bgW * Hn) / Wn;
  const rh = Di / bgH;
  const pos = (f, r) => Math.max(0, Math.min(100, ((f - r / 2) / (1 - r)) * 100));
  const nome = foto.split(/[\\/]/).pop();
  return `<div class="lente" style="left:${x}px; top:${y}px; width:${D}px; height:${D}px; padding:${aro}px;"><div class="lente-foto" data-foto="${nome}" style="background-image:url('${ctx.uri(foto)}'); background-size:${bgW.toFixed(0)}px ${bgH.toFixed(0)}px; background-position:${pos(foco[0], rw).toFixed(1)}% ${pos(foco[1], rh).toFixed(1)}%;"></div></div>`;
}

// DETALHE EM ZOOM — quadro à esquerda + lupa dourada. A lupa pode usar
// OUTRA foto da mesma peça (s.fotoLente), ex.: close da assinatura; nesse
// caso s.marca diz onde o detalhe está na foto do quadro (ou nada).
function slideZoom(ctx, s) {
  const t = tk(ctx.tema);
  const borda = 30;
  const q = { x: 60, y: 200, w: 560, h: 830 };
  const bw = q.w - 2 * borda; const bh = q.h - 2 * borda;
  const [Wn, Hn] = ctx.dims(s.foto);
  const enq = E.enquadrar({ bw, bh, W: Wn, H: Hn, caixa: E.caixaDa(s.foto).caixa, ocupa: 0.86 });
  const marca = s.marca || (s.fotoLente ? null : s.foco);
  const lx = 648; const ly = 206; const D = 384;
  let guia = '';
  if (marca) {
    const px = q.x + borda + enq.x + marca[0] * Wn * enq.s; const py = q.y + borda + enq.y + marca[1] * Hn * enq.s;
    const cx = lx + D / 2; const cy = ly + D / 2;
    const a = Math.atan2(py - cy, px - cx);
    const ex = cx + Math.cos(a) * (D / 2); const ey = cy + Math.sin(a) * (D / 2);
    const sx = px - Math.cos(a) * 34; const sy = py - Math.sin(a) * 34;
    guia = `<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:5; overflow:visible;">
      <line x1="${sx.toFixed(0)}" y1="${sy.toFixed(0)}" x2="${ex.toFixed(0)}" y2="${ey.toFixed(0)}" stroke="${t.claro ? '#A97C34' : '#F4DDA6'}" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/>
      <circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="34" fill="none" stroke="#7A5A2A" stroke-width="8"/><circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="34" fill="none" stroke="#F6E3B4" stroke-width="5"/></svg>`;
  }
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Detalhe de perto')}
    ${moldura(ctx, { foto: s.foto, ...q, borda, ocupa: 0.86, confete: false, fogos: false })}
    ${guia}
    ${lente(ctx, s.fotoLente || s.foto, s.foco, s.lenteFracao || 0.26, lx, ly, D)}
    <div class="cartao" style="left:652px; width:372px; top:${ly + D + 50}px; min-height:250px; padding:30px 30px 32px; z-index:7; display:flex; flex-direction:column; justify-content:center; gap:14px;">
      <span class="txt-forte" style="font-size:39px;">${esc(s.rotulo)}</span>
      <span class="txt-corpo" style="font-size:27px;">${esc(s.texto)}</span>
    </div>
    ${bloco(1052, 48, apoio(ctx, s, { tam: 50, subTam: 27 }))}
    ${logo(ctx)}`, 35);
}

// MACRO — uma lupa gigante só com o detalhe (pra peça com poucas fotos).
function slideMacro(ctx, s) {
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Bem de perto')}
    ${lente(ctx, s.foto, s.foco, s.lenteFracao || 0.5, 160, 210, 760, 26)}
    ${bloco(1010, 54, apoio(ctx, s, { tam: 58, subTam: 29 }))}
    ${logo(ctx)}`, 40);
}

// PRA QUEM É ESSE PRESENTE — quadro alto à esquerda + 3 cartões.
function slidePraQuem(ctx, s) {
  const cards = s.itens.map((it, i) => `
    <div class="cartao" style="left:574px; width:446px; top:${392 + i * 298}px; height:270px; padding:24px 26px; z-index:7; display:flex; gap:22px; align-items:center;">
      <div class="med-ic" style="width:80px; height:80px;">${icone(it.icone, 38, '#FFF8EE')}</div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <span class="txt-forte" style="font-size:40px;">${esc(it.para)}</span>
        <span class="txt-corpo" style="font-size:29px;">${esc(it.texto)}</span>
      </div>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Pra quem é')}
    ${cabecalho(ctx, s)}
    ${moldura(ctx, { foto: s.foto, x: 60, y: 392, w: 482, h: 872, borda: 28, ocupa: 0.86, confete: false, escala: 0.6 })}
    ${cards}
    ${logo(ctx)}`, 30);
}

// 3 JEITOS (de usar / de presentear / onde fica lindo) — foto + 3 cartões
// lado a lado. Ícone, não número: não é sequência.
function slideTresJeitos(ctx, s) {
  const cards = s.itens.map((it, i) => `
    <div class="cartao" style="left:${60 + i * 328}px; width:304px; top:1006px; height:256px; padding:56px 20px 22px; z-index:7; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center;">
      <span class="txt-forte" style="font-size:35px;">${esc(it.titulo)}</span>
      <span class="txt-corpo" style="font-size:28px;">${esc(it.texto)}</span>
    </div>
    <div class="med-ic" style="position:absolute; z-index:8; left:${60 + i * 328 + 152 - 40}px; top:962px; width:80px; height:80px;">${icone(it.icone, 36, '#FFF8EE')}</div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${bloco(186, H - 328, apoio(ctx, s, { tam: 54, linhas: 1 }))}
    ${moldura(ctx, { foto: s.foto, x: 200, y: 360, w: 680, h: 576, borda: 32, confete: false, escala: 0.7 })}
    ${cards}
    ${logo(ctx)}`, 30);
}

// COMBINA COM — 2 peças lado a lado + medalhão "+" no meio.
function slideCombina(ctx, s) {
  const alt = s.rodape ? 640 : 690;
  const caixas = s.itens.map((it, i) => {
    const x = i === 0 ? 60 : W - 60 - 448;
    return `${moldura(ctx, { foto: it.foto, x, y: 392, w: 448, h: alt, borda: 26, ocupa: 0.84, confete: false, fogos: false, semCanto: i === 0 })}
      <div class="cartao" style="left:${x}px; width:448px; top:${392 + alt + 28}px; height:${s.rodape ? 118 : 148}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; z-index:7; padding:0 14px;">
        <span class="txt-forte" style="font-size:34px;">${esc(it.nome)}</span>
        <span class="txt-corpo" style="font-size:24px;">${esc(it.texto)}</span>
      </div>`;
  }).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Combina com')}
    ${cabecalho(ctx, s)}
    ${caixas}
    <div class="num-3d" style="position:absolute; z-index:9; left:${540 - 39}px; top:${392 + alt / 2 - 39}px; width:78px; height:78px; font-size:52px; font-style:normal;">+</div>
    ${s.rodape ? `<div style="position:absolute; left:0; right:0; top:1216px; display:flex; justify-content:center; z-index:7;"><span class="fita">${ESTRELA('#7A2C1C')}${esc(s.rodape)}</span></div>` : ''}
    ${logo(ctx)}`, 30);
}

// CHECKLIST — cartões com caixinha 3D marcada + foto à direita.
function slideChecklist(ctx, s) {
  const itens = s.itens.map((txt, i) => `
    <div class="cartao" style="left:60px; width:500px; top:${392 + i * 192}px; height:168px; display:flex; gap:22px; align-items:center; padding:0 26px; z-index:7;">
      <div class="med-ic" style="width:64px; height:64px; border-radius:16px;">${icone('check', 36, '#FFF8EE', 3)}</div>
      <span class="txt-corpo" style="font-size:30px; color:${tk(ctx.tema).texto}; font-weight:500;">${txt}</span>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Checklist')}
    ${cabecalho(ctx, s)}
    ${itens}
    ${moldura(ctx, { foto: s.foto, x: 588, y: 392, w: 432, h: 744, borda: 26, ocupa: 0.86, confete: false, escala: 0.6 })}
    ${s.rodape ? bloco(1166, 50, legenda(s.rodape)) : ''}
    ${logo(ctx)}`, 30);
}

// FICHA DA PEÇA — o "porquê é especial", em linhas rótulo/valor.
function slideFicha(ctx, s) {
  const linhas = s.linhas.map(([rot, val], i) => `
    <div style="display:flex; align-items:baseline; gap:24px; padding:15px 0; ${i ? `border-top:1.5px dashed ${tk(ctx.tema).claro ? 'rgba(169,124,52,0.45)' : 'rgba(231,205,152,0.35)'};` : ''}">
      <span class="txt-rot" style="font-size:25px; width:210px; flex:none;">${esc(rot)}</span>
      <span class="txt-forte" style="font-size:31px; font-style:normal; font-weight:500;">${esc(val)}</span>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Ficha da peça')}
    ${moldura(ctx, { foto: s.foto, x: 200, y: 190, w: 680, h: 672, borda: 36 })}
    <div class="cartao" style="left:${M}px; right:${M}px; top:898px; padding:18px 44px; z-index:7;">
      <h2 class="titulo" style="font-size:44px; line-height:1.1; text-shadow:none; padding:6px 0 8px;">${esc(s.titulo)}</h2>
      ${linhas}
    </div>
    ${logo(ctx)}`, 30);
}

// ETAPA (bastidor, uma por slide) — post 018.
function slideEtapa(ctx, s) {
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${moldura(ctx, { foto: s.foto, x: 140, y: 190, w: 800, h: 826, borda: 40, semCanto: true })}
    <span class="num-3d" style="position:absolute; z-index:9; left:486px; top:988px; width:108px; height:108px; font-size:60px;">${s.numero}</span>
    <div class="cartao" style="left:100px; right:100px; top:1052px; height:228px; padding:50px 40px 14px; z-index:7; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; text-align:center;">
      ${titulo(s.titulo, 50, 1)}<p class="sub" style="font-size:28px;">${s.texto}</p>
    </div>
    ${logo(ctx)}`, 40);
}

// PASSOS (sequência de verdade → número): processo em 3 etapas.
function slidePassos(ctx, s) {
  const passos = s.itens.map((it, i) => `
    <div class="cartao" style="left:60px; width:540px; top:${392 + i * 298}px; height:270px; padding:22px 28px; display:flex; gap:24px; align-items:center; z-index:7;">
      <div style="display:flex; flex-direction:column; align-items:center; gap:18px;">
        <span class="num-3d" style="width:72px; height:72px; font-size:40px;">${i + 1}</span>
        <div class="med-ic" style="width:56px; height:56px;">${icone(it.icone, 28, '#FFF8EE')}</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <span class="txt-forte" style="font-size:37px;">${esc(it.titulo)}</span>
        <span class="txt-corpo" style="font-size:25px;">${esc(it.texto)}</span>
      </div>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s)}
    ${passos}
    ${moldura(ctx, { foto: s.foto, x: 630, y: 392, w: 390, h: 872, borda: 26, ocupa: 0.88, confete: false, escala: 0.6 })}
    ${logo(ctx)}`, 30);
}

// ANTES/DEPOIS DA LUZ — 2 fotos altas com rótulo em fita.
function slideAntesDepois(ctx, s) {
  const caixas = s.itens.map((it, i) => {
    const x = i === 0 ? 60 : W - 60 - 462;
    return `${moldura(ctx, { foto: it.foto, x, y: 392, w: 462, h: 700, borda: 26, ocupa: 0.86, semCanto: true })}
      <div style="position:absolute; left:${x}px; width:462px; top:1072px; display:flex; justify-content:center; z-index:8;"><span class="fita">${icone(it.icone, 28, '#7A2C1C', 2.2)}${esc(it.rotulo)}</span></div>`;
  }).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s)}
    ${caixas}
    ${s.rodape ? bloco(1166, 50, legenda(s.rodape)) : ''}
    ${logo(ctx)}`, 35);
}

// MOSAICO — 3, 4 ou 6 peças; numeradas só quando o número tem função.
function slideMosaico(ctx, s) {
  const n = s.itens.length;
  const cols = n === 4 ? 2 : 3;
  const linhas = Math.ceil(n / cols);
  const gap = 26;
  const cw = cols === 2 ? 440 : (W - 2 * 60 - gap * 2) / 3;
  const x0 = (W - (cw * cols + gap * (cols - 1))) / 2;
  const fimY = s.rodape ? 1176 : 1276;
  const rot = 74; // plaqueta do nome
  const fh = Math.min((fimY - 372 - gap * (linhas - 1)) / linhas - rot, cw * 2.1);
  const ch = fh + rot;
  const topo = 372 + Math.max(0, (fimY - 372 - (ch * linhas + gap * (linhas - 1))) / 2);
  const caixas = s.itens.map((it, i) => {
    const x = x0 + (i % cols) * (cw + gap); const y = topo + Math.floor(i / cols) * (ch + gap);
    return `${moldS(ctx, x, y, cw, fh, it.foto)}
      ${s.numerado ? `<span class="num-3d" style="position:absolute; z-index:8; left:${x - 24}px; top:${y - 26}px; width:62px; height:62px; font-size:33px;">${i + 1}</span>` : ''}
      <div style="position:absolute; left:${x}px; width:${cw}px; top:${y + fh + 12}px; display:flex; justify-content:center; text-align:center; z-index:7;"><span class="plaqueta txt-forte" style="font-size:${cols === 2 ? 31 : 26}px; padding:9px ${cols === 2 ? 24 : 12}px 10px; white-space:nowrap;">${esc(it.nome)}</span></div>`;
  }).join('');
  return pagina(ctx, `
    ${enfeiteTopo(ctx)}
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s)}
    ${caixas}
    ${s.rodape ? bloco(1192, 46, legenda(s.rodape)) : ''}
    ${logo(ctx)}`, 30);
}

// COROA FINA em volta de um aro dourado: só um anel estreito de pinheiro
// (encobre a borda do aro, não o centro) e um laço pequeno embaixo.
function coroaSvg(ctx, cx, cy, r, laco = 120) {
  const rng = T.criarRng(`coroa-${ctx.semente}`);
  const cam = { fundo: [], meio: [], frente: [] };
  const n = Math.round((2 * Math.PI * r) / 11);
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const c = ['fundo', 'meio', 'frente'][i % 3];
    const rr = r + (rng() - 0.5) * 12;
    cam[c].push(N.galhoSvg(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 42 + rng() * 18, (a * 180) / Math.PI + 90 + (rng() - 0.5) * 46, rng, 0.46, c));
  }
  const cores = N.TEMAS[ctx.tema].bolas;
  const bolas = [0.09, 0.2, 0.31, 0.69, 0.8, 0.91].map((f, i) => {
    const a = -Math.PI / 2 + f * Math.PI * 2;
    return N.bolaSvg(cx + Math.cos(a) * r, cy + Math.sin(a) * r - 18, 0, 15 + (i % 2) * 4, cores[i % cores.length], rng, i % 2 === 0);
  }).join('');
  return `<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:5; overflow:visible;">${N.defsGlobais()}<g filter="url(#sombraPeq)">${cam.fundo.join('')}${cam.meio.join('')}</g>${cam.frente.join('')}${bolas}${N.lacoSvg(cx, cy + r, laco, N.TEMAS[ctx.tema].laco)}</svg>`;
}
// Medalhão gigante 3D: aro dourado + foto (ou ilustração) dentro.
function medalhaoGrande(ctx, cx, cy, D, foto) {
  const aro = 30; const R = D / 2; const di = D - 2 * aro;
  const miolo = foto
    ? janela(ctx, foto, cx - R + aro, cy - R + aro, di, di, { redondo: true, ocupa: 0.68, z: 4 })
    : `<div style="position:absolute; z-index:4; left:${cx - R + aro}px; top:${cy - R + aro}px; width:${di}px; height:${di}px; border-radius:50%; overflow:hidden; background:#FBF6EF; box-shadow:inset 0 8px 20px rgba(0,0,0,0.4);"><img src="${ctx.rostoUri}" alt="Ilustração da Anasor Sobreira" style="width:100%; height:100%; object-fit:cover;"></div>`;
  return `<div class="aro" style="left:${cx - R}px; top:${cy - R}px; width:${D}px; height:${D}px; z-index:3;"></div>${miolo}`;
}

// CONTAGEM REGRESSIVA — número em folha de ouro no medalhão + 3 fotos.
function slideContagem(ctx, s) {
  const cx = 540; const cy = 372; const D = 400;
  const fotos = s.fotos.map((f, i) => moldS(ctx, 60 + i * 328, 900, 304, 366, f.foto)).join('');
  const c = tk(ctx.tema).claro;
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    <div class="aro" style="left:${cx - D / 2}px; top:${cy - D / 2}px; width:${D}px; height:${D}px; z-index:3;"></div>
    <div style="position:absolute; z-index:4; left:${cx - D / 2 + 30}px; top:${cy - D / 2 + 30}px; width:${D - 60}px; height:${D - 60}px; border-radius:50%; background:${c ? 'radial-gradient(circle at 35% 28%, #FFFFFF, #F3E6D0 75%)' : 'radial-gradient(circle at 35% 28%, #5A3822, #1C120A 78%)'}; box-shadow:inset 0 10px 24px rgba(0,0,0,0.5);"></div>
    ${coroaSvg(ctx, cx, cy, D / 2 + 2, 110)}
    <div style="position:absolute; left:${cx - 150}px; top:${cy - 168}px; width:300px; height:270px; display:flex; align-items:center; justify-content:center; z-index:6;"><span class="numero-foil" style="font-size:250px;">${esc(s.numero)}</span></div>
    <div style="position:absolute; left:0; right:0; top:${cy + 92}px; display:flex; justify-content:center; z-index:6;"><span class="fita" style="font-size:24px; padding:8px 22px;">${esc(s.rotulo)}</span></div>
    ${bloco(640, H - 884, apoio(ctx, s, { tam: 48, subTam: 27 }))}
    ${fotos}
    ${logo(ctx)}`, 40);
}

// MENSAGEM — slide de afeto. O texto inteiro é um BILHETE da artesã
// (papel, durex e letra de mão). Ornamento: 'medalhao' (círculo 3D grande
// com peça ou ilustração) ou 'ano' (número em folha de ouro com fogos).
function slideMensagem(ctx, s) {
  const t = tk(ctx.tema);
  let orn = ''; let topoTxt = 640;
  if (s.ornamento === 'medalhao') {
    const D = s.diametro || 560; const cy = 78 + D / 2;
    orn = `${medalhaoGrande(ctx, 540, cy, D, s.foto)}${t.natal ? coroaSvg(ctx, 540, cy, D / 2 + 4, 124) : ''}`;
    topoTxt = cy + D / 2 + 72;
  } else {
    const rng = T.criarRng(`ano-${ctx.semente}`);
    const cor = t.claro ? '#C9A35A' : '#F3DDA8';
    orn = `<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:3;">${A.defsAn()}${A.fogosSvg(260, 300, 170, rng, cor, 0.85)}${A.fogosSvg(830, 250, 140, rng, cor, 0.75)}${A.fogosSvg(560, 150, 80, rng, cor, 0.6)}${A.confeteSvg(60, 120, W - 60, 620, rng, 40)}</svg>
      <div style="position:absolute; left:0; right:0; top:250px; display:flex; justify-content:center; z-index:6;"><span class="numero-foil" style="font-size:290px;">${esc(s.ano)}</span></div>`;
  }
  const bilhete = `<div class="apoio ap-papel" style="padding:44px 64px 36px; gap:10px; max-width:900px;">
      ${titulo(s.titulo, 76).replace('line-height:1.18', 'line-height:1.3; margin:-10px 0 -12px')}
      ${s.texto ? `<span class="mao" style="font-size:44px; line-height:1.14;">${s.texto}</span>` : ''}
      ${s.assinatura ? `<span class="mao" style="font-size:46px; color:#A8402A; font-weight:700;">${comCoracao(esc(s.assinatura), 46)}</span>` : ''}</div>`;
  return pagina(ctx, `
    ${orn}
    ${bloco(topoTxt, 50, `${bilhete}${s.botao ? `<div class="botao" style="margin-top:34px;"><span>${comCoracao(esc(s.botao), 40)}</span></div>` : ''}`, 0)}
    ${logo(ctx)}`, 55);
}

// DICAS — 4 cartões 2x2 com ícone (post útil, "salvável").
function slideDicas(ctx, s) {
  const cw = 466; const ch = 422;
  const cards = s.itens.map((it, i) => {
    const x = 60 + (i % 2) * (cw + 28); const y = 388 + Math.floor(i / 2) * (ch + 32);
    return `<div class="cartao" style="left:${x}px; width:${cw}px; top:${y}px; height:${ch}px; padding:34px 34px; z-index:7; display:flex; flex-direction:column; justify-content:center; gap:20px;">
      <div class="med-ic" style="width:100px; height:100px;">${icone(it.icone, 50, '#FFF8EE')}</div>
      <span class="txt-forte" style="font-size:41px;">${esc(it.titulo)}</span>
      <span class="txt-corpo" style="font-size:30px;">${esc(it.texto)}</span>
    </div>`;
  }).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s)}
    ${cards}
    ${logo(ctx)}`, 25);
}

// CTA — o fecho dos carrosséis de venda: valores no link da bio, direct,
// selos 3D da loja e Pix/cartão. Tudo dentro de painéis 3D.
function slideCta(ctx, s) {
  const t = tk(ctx.tema);
  const medalhao = s.rosto === false
    ? `<div class="chip-logo" style="position:relative; width:184px; height:184px;"><div class="miolo"><img src="${t.claro ? ctx.logoUri : ctx.medalhaoUri}" alt="Anasor Sobreira"></div></div>`
    : rosto(ctx, 184);
  return pagina(ctx, `
    ${enfeiteTopo(ctx)}
    ${bloco(96, 46, `
      ${medalhao}
      ${apoio(ctx, s, { tam: 66 })}
      <div class="painel" style="padding:26px 40px 28px; display:flex; flex-direction:column; align-items:center; gap:22px; width:840px;">
        <p class="sub" style="color:${t.texto}; font-size:34px;">Valores e compra no <b>link da bio</b></p>
        <div class="botao">${ESTRELA('#FFF')}<span>Link na bio</span></div>
        <span class="linha-direct" style="margin-top:8px;">${icone('message', 30, t.acento)}<span>${esc(s.direct || 'Dúvidas? Chama no direct')}</span></span>
      </div>
      ${selos(!!s.anjo)}
      <span class="fita">Pix, crédito ou débito</span>`, 36)}`, 40);
}

const SLIDES = {
  capa: slideCapa, vitrine: slideVitrine, zoom: slideZoom, macro: slideMacro, praQuem: slidePraQuem, tresJeitos: slideTresJeitos,
  combina: slideCombina, checklist: slideChecklist, ficha: slideFicha, passos: slidePassos, etapa: slideEtapa, antesDepois: slideAntesDepois,
  mosaico: slideMosaico, contagem: slideContagem, mensagem: slideMensagem, dicas: slideDicas, cta: slideCta,
};

module.exports = { SLIDES, W, H, M, tk };
