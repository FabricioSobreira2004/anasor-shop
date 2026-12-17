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
// ============================================================

const P = require('./gerar-posts.js');
const N = require('./natal-quadro.js');
const A = require('./anonovo-quadro.js');
const T = require('./tema-escuro-dezembro.js');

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
    .foto-peca img, .mold-s img, .lente-foto { filter: brightness(1.035) contrast(1.06) saturate(1.06); }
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
    .chip-logo .miolo { width:84%; height:84%; border-radius:50%; display:flex; align-items:center; justify-content:center; padding:14%;
      background:${c ? 'radial-gradient(circle at 35% 30%, #FFFFFF, #F3E9DA 75%)' : 'radial-gradient(circle at 35% 30%, #3A2516, #17110C 78%)'};
      box-shadow: inset 0 4px 10px rgba(0,0,0,0.35); position:relative; }
    .chip-logo .miolo::after { content:''; position:absolute; inset:0; border-radius:50%; background:radial-gradient(ellipse 70% 40% at 35% 18%, rgba(255,255,255,0.30), rgba(255,255,255,0) 70%); }
    .chip-logo img { width:100%; height:100%; object-fit:contain; }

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

    .botao { display:inline-flex; align-items:center; justify-content:center; gap:16px; padding:24px 66px; border-radius:999px;
      font-weight:600; font-size:35px; color:#FFF;
      background: linear-gradient(180deg, #D8775A, #A8402A 60%, #8E3522);
      box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -4px 8px rgba(0,0,0,0.25), 0 8px 0 #6A2414, 0 20px 34px rgba(0,0,0,0.35); }
    .fita { display:inline-flex; align-items:center; gap:12px; font-weight:600; font-size:26px; color:#3E2E22; padding:13px 30px; border-radius:12px;
      background: linear-gradient(180deg, #F6E3B4, #D4A547); box-shadow: inset 0 2px 0 rgba(255,255,255,0.55), 0 5px 0 #8A6A2A, 0 12px 22px rgba(0,0,0,0.28); }
    .linha-direct { display:inline-flex; align-items:center; gap:12px; font-weight:500; font-size:28px; color:${t.texto}; }

    /* cartão gummy (listas, dicas, legendas) */
    .cartao { position:absolute; border-radius:30px; background:${cartaoBg}; border:1.5px solid ${c ? 'rgba(185,140,80,0.55)' : 'rgba(217,178,111,0.55)'};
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
  `;
}

// ---------------------------------------------------------------
// PEÇAS COMUNS
// ---------------------------------------------------------------
function fundo(ctx) {
  return tk(ctx.tema).natal ? N.fundoTemaHtml(ctx.tema, W, H, ctx.semente) : A.fundoAnoNovoHtml(ctx.tema, W, H, ctx.semente);
}
function brilho(ctx, qtd) {
  return tk(ctx.tema).natal ? N.glitterHtml(ctx.tema, W, H, ctx.semente, qtd) : A.brilhosHtml(ctx.tema, W, H, ctx.semente, qtd);
}
function pagina(ctx, corpo, glitter = 45) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght,SOFT@9..144,0,400..700,0..100;9..144,1,400..700,0..100&family=Jost:wght@400;500;600&display=block" rel="stylesheet">
<style>${css(ctx.tema)}</style></head>
<body>${fundo(ctx)}<div class="marca-as"></div>${corpo}${brilho(ctx, glitter)}</body></html>`;
}
function logo(ctx, tam = 112, x = W - M - 112, y = 60) {
  const src = tk(ctx.tema).claro ? ctx.logoUri : ctx.medalhaoUri;
  return `<div class="chip-logo" style="left:${x}px; top:${y}px; width:${tam}px; height:${tam}px;"><div class="miolo"><img src="${src}" alt="Anasor Sobreira"></div></div>`;
}
const ESTRELA = (cor) => `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 1.5l2.2 7.1H21l-5.6 4.2 2.1 7-5.5-4.3-5.5 4.3 2.1-7L3 8.6h6.8z" fill="${cor}"/></svg>`;
function etqTopo(ctx, texto) {
  if (!texto) return '';
  const t = tk(ctx.tema);
  return `<div class="etq-topo">${ESTRELA(t.claro ? '#FFF8EE' : '#2A1A0C')}<span>${esc(texto)}</span></div>`;
}
function rosto(ctx, tam) {
  return `<div class="rosto-anasor" style="width:${tam}px; height:${tam}px;"><div class="miolo"><img src="${ctx.rostoUri}" alt="Ilustração da Anasor Sobreira"></div></div>`;
}
// O quadro grande: de Natal ou de Ano Novo, conforme o tema do slide.
function moldura(ctx, q) {
  const fotoUri = ctx.uri(q.foto);
  const sem = `${ctx.semente}-${q.x}-${q.y}`;
  if (tk(ctx.tema).natal) return N.quadroHtml({ tema: ctx.tema, semente: sem, fotoUri, ...q }, W, H).html;
  return A.quadroAnoNovoHtml({ tema: ctx.tema, semente: sem, fotoUri, ...q }, W, H).html;
}
function moldS(ctx, x, y, w, h, foto, pos = '50% 50%', zoom = 1) {
  return `<div class="mold-s" style="left:${x}px; top:${y}px; width:${w}px; height:${h}px;"><div class="janela"><img src="${ctx.uri(foto)}" alt="" style="object-position:${pos}; transform:scale(${zoom}); transform-origin:${pos};"></div></div>`;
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
  return `<div class="selos">${itens.map(([ic, txt]) => `<div class="selo-3d"><div class="selo-3d__med">${icone(ic, 36, '#FFF8EE', 2.1)}</div><span class="selo-3d__txt">${txt}</span></div>`).join('')}</div>`;
}
// Enfeite de topo de página pros slides SEM quadro grande (mosaico,
// dicas, mensagem, CTA): guirlanda no Natal; fogos + confete no Ano Novo.
function enfeiteTopo(ctx, y = -40, escala = 0.8, posBolas = [0.33, 0.67]) {
  const rng = T.criarRng(`topo-${ctx.semente}`);
  if (tk(ctx.tema).natal) {
    const g = N.guirlandaTopo(-30, W + 30, y, rng, ctx.tema, { escala, caimento: 60, posBolas });
    return `<svg class="qn-enfeites" width="${W}" height="${H}" style="z-index:5;">${N.defsGlobais()}${g.svg}</svg>`;
  }
  return `<svg class="an-enfeites" width="${W}" height="${H}" style="z-index:5;">${A.topoFestaSvg(W, rng, ctx.tema)}</svg>`;
}
function bloco(top, bottom, conteudo, gap = 14, extra = '') {
  return `<div style="position:absolute; left:${M}px; right:${M}px; top:${top}px; ${bottom != null ? `bottom:${bottom}px;` : ''} display:flex; flex-direction:column; align-items:center; justify-content:center; gap:${gap}px; text-align:center; z-index:7; ${extra}">${conteudo}</div>`;
}
// line-height 1.18 (não 1.04): o itálico do Fraunces desenha acima da
// caixa da linha; com entrelinha apertada o scrollHeight passa o
// clientHeight e o encolherTitulo() (verificar-logo-texto.js) reduzia o
// título até o mínimo de 28px — achado no 1º teste desta leva.
const titulo = (txt, tam, maxLinhas = 2, id = true) => `<h1 class="titulo" ${id ? 'id="titulo"' : ''} data-max-linhas="${maxLinhas}" style="font-size:${tam}px; line-height:1.18;">${txt}</h1>`;

// Cabeçalho comum dos slides "de conteúdo": título centralizado abaixo
// da faixa da etiqueta/logo (y>=190, logo termina em 172).
function cabecalho(ctx, s, tam = 56) {
  return bloco(190, H - 330, `${titulo(s.titulo, tam)}${s.sub ? `<p class="sub" style="font-size:27px;">${s.sub}</p>` : ''}`, 8);
}

// ============================================================
// FORMATOS
// ============================================================

// CAPA — funciona sozinha no grid: foto grande + título curto.
function slideCapa(ctx, s) {
  const lay = s.layout || 'classica';
  const comum = { foto: s.foto, posicao: s.pos, zoom: s.zoom, semCanto: true };
  if (lay === 'faixa') {
    return pagina(ctx, `
      ${etqTopo(ctx, s.chip)}
      ${moldura(ctx, { ...comum, x: 110, y: 178, w: 860, h: 900, escala: 0.95, borda: 42 })}
      <div class="faixa" style="top:1016px; height:128px; min-width:760px;">${titulo(s.titulo, 62, 1)}</div>
      ${s.sub ? bloco(1180, M - 4, `<p class="sub" style="font-size:29px;">${s.sub}</p>`) : ''}
      ${logo(ctx)}`);
  }
  if (lay === 'topo') {
    // No Natal a guirlanda da moldura sobe ~180px e encostava na 2ª linha
    // do título (achado na capa do 021): título sobe e moldura desce um pouco.
    const natal = tk(ctx.tema).natal;
    return pagina(ctx, `
      <div style="position:absolute; left:190px; right:190px; top:${natal ? 62 : 96}px; height:140px; display:flex; align-items:center; justify-content:center; z-index:7;">${titulo(s.titulo, 60)}</div>
      ${moldura(ctx, { ...comum, x: 124, y: natal ? 400 : 356, w: 832, h: natal ? 876 : 920, escala: 0.95, borda: 42 })}
      ${s.sub ? `<div style="position:absolute; left:0; right:0; top:252px; display:flex; justify-content:center; z-index:8;"><p class="sub" style="font-size:27px;">${s.sub}</p></div>` : ''}
      ${logo(ctx, 112, M, 60)}`);
  }
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${moldura(ctx, { ...comum, x: 140, y: 182, w: 800, h: 868, escala: 0.92, borda: 40 })}
    ${bloco(1078, M - 6, `${titulo(s.titulo, 72)}${s.sub ? `<p class="sub" style="font-size:29px;">${s.sub}</p>` : ''}`, 10)}
    ${logo(ctx)}`);
}

// VITRINE — foto no quadro + etiqueta 3D (nome + frase curta).
function slideVitrine(ctx, s) {
  const t = tk(ctx.tema);
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, zoom: s.zoom, x: 150, y: 182, w: 780, h: 870, escala: 0.9, borda: 40, cantoEsquerdo: !!s.cantoEsquerdo })}
    <div class="cartao" style="left:150px; right:150px; top:1092px; height:178px; z-index:7; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; text-align:center;">
      <h2 class="titulo" style="font-size:48px; line-height:1.08; text-shadow:none;">${esc(s.nome)}</h2>
      <span class="txt-rot" style="font-size:24px; display:inline-flex; align-items:center; gap:10px;">${ESTRELA(t.ouro)}${esc(s.frase)}</span>
    </div>
    ${logo(ctx)}`, 40);
}

// DETALHE EM ZOOM — quadro à esquerda, lupa dourada ampliando o ponto
// exato (s.foco = [fx, fy] em fração da foto) + linha-guia + cartão.
function slideZoom(ctx, s) {
  const t = tk(ctx.tema);
  const [Wn, Hn] = ctx.dims(s.foto);
  const borda = 30;
  const fx0 = 72; const fy0 = 196; const fw = 560; const fh = 850;
  const bw = fw - 2 * borda; const bh = fh - 2 * borda;
  const [px, py] = (s.pos || '50% 50%').split(' ').map((v) => parseFloat(v) / 100);
  const sc = Math.max(bw / Wn, bh / Hn);
  const Ws = Wn * sc; const Hs = Hn * sc;
  const ox = (bw - Ws) * px; const oy = (bh - Hs) * py;
  const [fx, fy] = s.foco;
  const ptX = fx0 + borda + ox + fx * Ws;
  const ptY = fy0 + borda + oy + fy * Hs;
  // lupa: a região mostrada tem largura = rw da foto inteira
  const D = 380; const Di = D - 28;
  const lx = 640; const ly = 214;
  const rw = s.lenteFracao || 0.26;
  const bgW = Di / rw; const bgH = bgW * Hn / Wn;
  const rh = Di / bgH;
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const bx = clamp(((fx - rw / 2) / (1 - rw)) * 100);
  const by = clamp(((fy - rh / 2) / (1 - rh)) * 100);
  const cx = lx + D / 2; const cy = ly + D / 2;
  const ang = Math.atan2(ptY - cy, ptX - cx);
  const ex = cx + Math.cos(ang) * (D / 2); const ey = cy + Math.sin(ang) * (D / 2);
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Detalhe de perto')}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, x: fx0, y: fy0, w: fw, h: fh, escala: 0.62, borda, semCanto: true, posBolas: [0.16, 0.84], confete: false, fogos: false })}
    <svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:5; overflow:visible;">
      <line x1="${ptX.toFixed(0)}" y1="${ptY.toFixed(0)}" x2="${ex.toFixed(0)}" y2="${ey.toFixed(0)}" stroke="${t.claro ? '#A97C34' : '#F4DDA6'}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
      <circle cx="${ptX.toFixed(0)}" cy="${ptY.toFixed(0)}" r="34" fill="none" stroke="#F6E3B4" stroke-width="5"/>
      <circle cx="${ptX.toFixed(0)}" cy="${ptY.toFixed(0)}" r="34" fill="none" stroke="#7A5A2A" stroke-width="1.5"/>
    </svg>
    <div class="lente" style="left:${lx}px; top:${ly}px; width:${D}px; height:${D}px;"><div class="lente-foto" style="background-image:url('${ctx.uri(s.foto)}'); background-size:${bgW.toFixed(0)}px ${bgH.toFixed(0)}px; background-position:${bx.toFixed(1)}% ${by.toFixed(1)}%;"></div></div>
    <div class="cartao" style="left:620px; width:388px; top:640px; padding:30px 30px 32px; z-index:7; display:flex; flex-direction:column; gap:12px;">
      <span class="txt-forte" style="font-size:36px;">${esc(s.rotulo)}</span>
      <span class="txt-corpo" style="font-size:25px;">${esc(s.texto)}</span>
    </div>
    ${bloco(1080, M - 6, `${titulo(s.titulo, 52)}${s.sub ? `<p class="sub" style="font-size:27px;">${s.sub}</p>` : ''}`, 8)}
    ${logo(ctx)}`, 35);
}

// PRA QUEM É ESSE PRESENTE — quadro alto à esquerda + 3 cartões.
function slidePraQuem(ctx, s) {
  const cards = s.itens.map((it, i) => `
    <div class="cartao" style="left:548px; width:460px; top:${382 + i * 286}px; height:260px; padding:26px 28px; z-index:7; display:flex; gap:22px; align-items:center;">
      <div class="med-ic" style="width:78px; height:78px;">${icone(it.icone, 36, '#FFF8EE')}</div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <span class="txt-forte" style="font-size:35px;">${esc(it.para)}</span>
        <span class="txt-corpo" style="font-size:24px;">${esc(it.texto)}</span>
      </div>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Pra quem é')}
    ${cabecalho(ctx, s)}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, zoom: s.zoom, x: 72, y: 382, w: 444, h: 888, escala: 0.55, borda: 26, semCanto: true, posBolas: [0.18, 0.82], confete: false })}
    ${cards}
    ${logo(ctx)}`, 30);
}

// 3 JEITOS (de usar / de presentear / onde fica lindo) — faixa de foto
// larga + 3 cartões lado a lado. Ícone, não número: não é sequência.
function slideTresJeitos(ctx, s) {
  // No Natal a guirlanda sobe ~140px acima da moldura e cobria o título
  // (achado na revisão: 024, 025, 028, 030, 032). Lá o título sobe um
  // pouco e a moldura desce; no Ano Novo o enfeite é baixo e fica como era.
  const natal = tk(ctx.tema).natal;
  const cards = s.itens.map((it, i) => `
    <div class="cartao" style="left:${M + i * 320}px; width:296px; top:948px; height:322px; padding:58px 22px 24px; z-index:7; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center;">
      <span class="txt-forte" style="font-size:33px;">${esc(it.titulo)}</span>
      <span class="txt-corpo" style="font-size:23px;">${esc(it.texto)}</span>
    </div>
    <div class="med-ic" style="position:absolute; z-index:8; left:${M + i * 320 + 148 - 40}px; top:906px; width:80px; height:80px;">${icone(it.icone, 36, '#FFF8EE')}</div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${bloco(natal ? 168 : 196, natal ? H - 262 : H - 300, titulo(s.titulo, 56, 1), 8)}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, zoom: s.zoom, x: 150, y: natal ? 418 : 340, w: 780, h: natal ? 466 : 540, escala: 0.75, borda: 30, semCanto: true, posBolas: [0.12, 0.88], confete: false })}
    ${cards}
    ${logo(ctx)}`, 30);
}

// COMBINA COM — 2 peças lado a lado + medalhão "+" no meio.
function slideCombina(ctx, s) {
  const caixas = s.itens.map((it, i) => {
    const x = i === 0 ? M : W - M - 432;
    return `${moldura(ctx, { foto: it.foto, posicao: it.pos, zoom: it.zoom, x, y: 372, w: 432, h: 640, escala: 0.5, borda: 24, semCanto: true, posBolas: [0.16, 0.84], confete: false, fogos: false })}
      <div style="position:absolute; left:${x}px; width:432px; top:1046px; display:flex; flex-direction:column; align-items:center; gap:8px; text-align:center; z-index:7;">
        <span class="txt-forte" style="font-size:38px;">${esc(it.nome)}</span>
        <span class="txt-corpo" style="font-size:24px;">${esc(it.texto)}</span>
      </div>`;
  }).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Combina com')}
    ${cabecalho(ctx, s, 54)}
    ${caixas}
    <div class="num-3d" style="position:absolute; z-index:9; left:${540 - 50}px; top:640px; width:100px; height:100px; font-size:64px; font-style:normal;">+</div>
    ${s.rodape ? `<div style="position:absolute; left:0; right:0; top:1214px; display:flex; justify-content:center; z-index:7;"><span class="fita">${ESTRELA('#7A2C1C')}${esc(s.rodape)}</span></div>` : ''}
    ${logo(ctx)}`, 30);
}

// CHECKLIST — caixinhas 3D marcadas + foto à direita.
function slideChecklist(ctx, s) {
  const itens = s.itens.map((txt, i) => `
    <div style="position:absolute; left:${M}px; width:450px; top:${388 + i * 150}px; display:flex; gap:22px; align-items:center; z-index:7;">
      <div class="med-ic" style="width:62px; height:62px; border-radius:16px;">${icone('check', 34, '#FFF8EE', 3)}</div>
      <span class="txt-corpo" style="font-size:29px; color:${tk(ctx.tema).texto}; font-weight:500;">${txt}</span>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Checklist')}
    ${cabecalho(ctx, s, 54)}
    ${itens}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, zoom: s.zoom, x: 606, y: 384, w: 402, h: 760, escala: 0.5, borda: 24, semCanto: true, posBolas: [0.18, 0.82], confete: false })}
    ${s.rodape ? bloco(1180, M - 10, `<p class="sub" style="font-size:28px;">${s.rodape}</p>`) : ''}
    ${logo(ctx)}`, 30);
}

// FICHA DA PEÇA — o "porquê é especial", em linhas rótulo/valor.
function slideFicha(ctx, s) {
  const linhas = s.linhas.map(([rot, val], i) => `
    <div style="display:flex; align-items:baseline; gap:24px; padding:16px 0; ${i ? `border-top:1.5px dashed ${tk(ctx.tema).claro ? 'rgba(169,124,52,0.45)' : 'rgba(231,205,152,0.35)'};` : ''}">
      <span class="txt-rot" style="font-size:24px; width:210px; flex:none;">${esc(rot)}</span>
      <span class="txt-forte" style="font-size:31px; font-style:normal; font-weight:500;">${esc(val)}</span>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip || 'Ficha da peça')}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, zoom: s.zoom, x: 206, y: 186, w: 668, h: 640, escala: 0.78, borda: 32, semCanto: true })}
    <div class="cartao" style="left:${M}px; right:${M}px; top:${868}px; padding:22px 44px; z-index:7;">
      <h2 class="titulo" style="font-size:44px; line-height:1.1; text-shadow:none; padding:6px 0 10px;">${esc(s.titulo)}</h2>
      ${linhas}
    </div>
    ${logo(ctx)}`, 30);
}

// PASSOS (sequência de verdade → número): processo em 3 etapas com
// ícone, ao lado de uma foto alta.
function slidePassos(ctx, s) {
  const t = tk(ctx.tema);
  const passos = s.itens.map((it, i) => `
    <div style="position:absolute; left:${M}px; width:520px; top:${390 + i * 280}px; display:flex; gap:24px; z-index:7;">
      <div style="display:flex; flex-direction:column; align-items:center; gap:14px;">
        <span class="num-3d" style="width:72px; height:72px; font-size:40px;">${i + 1}</span>
        <div class="med-ic" style="width:56px; height:56px;">${icone(it.icone, 28, '#FFF8EE')}</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px; padding-top:8px;">
        <span class="txt-forte" style="font-size:38px;">${esc(it.titulo)}</span>
        <span class="txt-corpo" style="font-size:25px;">${esc(it.texto)}</span>
      </div>
    </div>`).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s, 54)}
    <div style="position:absolute; left:${M + 35}px; top:470px; width:3px; height:600px; background:linear-gradient(${t.ouro}, rgba(0,0,0,0)); z-index:6; opacity:0.6;"></div>
    ${passos}
    ${moldura(ctx, { foto: s.foto, posicao: s.pos, zoom: s.zoom, x: 616, y: 390, w: 392, h: 860, escala: 0.5, borda: 24, semCanto: true, confete: false })}
    ${logo(ctx)}`, 30);
}

// ANTES/DEPOIS DA LUZ — 2 fotos altas com rótulo em fita.
function slideAntesDepois(ctx, s) {
  const caixas = s.itens.map((it, i) => {
    const x = i === 0 ? M : W - M - 444;
    return `${moldura(ctx, { foto: it.foto, posicao: it.pos, zoom: it.zoom, x, y: 368, w: 444, h: 760, escala: 0.5, borda: 24, semCanto: true, posBolas: [0.18, 0.82] })}
      <div style="position:absolute; left:${x}px; width:444px; top:1100px; display:flex; justify-content:center; z-index:8;"><span class="fita">${icone(it.icone, 26, '#7A2C1C', 2.2)}${esc(it.rotulo)}</span></div>`;
  }).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s, 54)}
    ${caixas}
    ${s.rodape ? bloco(1186, M - 14, `<p class="sub" style="font-size:27px;">${s.rodape}</p>`) : ''}
    ${logo(ctx)}`, 35);
}

// MOSAICO — 3, 4 ou 6 peças em molduras pequenas; numeradas só quando o
// número tem função (ex.: "comenta o número da sua favorita").
function slideMosaico(ctx, s) {
  const n = s.itens.length;
  const cols = n === 4 ? 2 : 3;
  const linhas = Math.ceil(n / cols);
  const gap = 30;
  const cw = (W - 2 * M - gap * (cols - 1)) / cols;
  const altDisp = (s.rodape ? 1180 : 1270) - 360;
  const rot = 56;
  // altura da moldura limitada a 1,25x a largura: com 3 itens numa linha
  // só, a célula virava uma tira altíssima e o "cover" cortava o topo da
  // peça (achado no 037). A grade sobra centralizada na vertical.
  const fh = Math.min((altDisp - gap * (linhas - 1)) / linhas - rot, cw * 1.25);
  const ch = fh + rot;
  const topo = 360 + Math.max(0, (altDisp - (ch * linhas + gap * (linhas - 1))) / 2);
  const caixas = s.itens.map((it, i) => {
    const c = i % cols; const l = Math.floor(i / cols);
    const x = M + c * (cw + gap); const y = topo + l * (ch + gap);
    return `${moldS(ctx, x, y, cw, fh, it.foto, it.pos, it.zoom)}
      ${s.numerado ? `<span class="num-3d" style="position:absolute; z-index:8; left:${x - 12}px; top:${y - 14}px; width:64px; height:64px; font-size:34px;">${i + 1}</span>` : ''}
      <div style="position:absolute; left:${x}px; width:${cw}px; top:${y + fh + 12}px; display:flex; justify-content:center; text-align:center; z-index:7;"><span class="txt-forte" style="font-size:${cols === 2 ? 32 : 27}px;">${esc(it.nome)}</span></div>`;
  }).join('');
  return pagina(ctx, `
    ${enfeiteTopo(ctx)}
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s, 54)}
    ${caixas}
    ${s.rodape ? bloco(1196, M - 14, `<p class="sub" style="font-size:28px;">${s.rodape}</p>`) : ''}
    ${logo(ctx)}`, 30);
}

// COROA DE PINHEIRO (contagem/mensagem de Natal): galhos ao longo de um
// círculo, bolas e o laço embaixo — o mesmo desenho do quadro natalino.
function coroaSvg(ctx, cx, cy, r) {
  const rng = T.criarRng(`coroa-${ctx.semente}`);
  const camadas = { fundo: [], meio: [], frente: [] };
  const n = Math.round((2 * Math.PI * r) / 15);
  for (const [cam, dr, comp] of [['fundo', 14, 92], ['meio', 0, 84], ['frente', -12, 70]]) {
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + rng() * 0.08;
      const x = cx + Math.cos(a) * (r + dr); const y = cy + Math.sin(a) * (r + dr);
      const tang = (a * 180) / Math.PI + 90 + (rng() - 0.5) * 70 + (rng() < 0.5 ? 180 : 0);
      camadas[cam].push(N.galhoSvg(x, y, comp * (0.75 + rng() * 0.4), tang, rng, 0.78, cam));
    }
  }
  const cores = N.TEMAS[ctx.tema].bolas;
  const bolas = [0.15, 0.32, 0.55, 0.7, 0.88].map((f, i) => {
    const a = -Math.PI / 2 + f * Math.PI * 2 * 0.86 + 0.42;
    return N.bolaSvg(cx + Math.cos(a) * r, cy + Math.sin(a) * r - 26, 0, 24 + (i % 2) * 6, cores[i % cores.length], rng, i % 2 === 0);
  }).join('');
  return `${N.defsGlobais()}<g filter="url(#sombraGuirlanda)">${camadas.fundo.join('')}${camadas.meio.join('')}</g>${bolas}<g filter="url(#sombraGuirlanda)">${camadas.frente.join('')}</g>${N.lacoSvg(cx, cy + r + 4, 230, N.TEMAS[ctx.tema].laco)}`;
}

// CONTAGEM REGRESSIVA — número em folha de ouro dentro da coroa + 3 fotos.
function slideContagem(ctx, s) {
  const cx = 540; const cy = 420; const r = 180;
  const fotos = s.fotos.map((f, i) => moldS(ctx, M + i * 322, 1040, 292, 236, f.foto, f.pos, f.zoom)).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    <svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:4; overflow:visible;">${coroaSvg(ctx, cx, cy, r)}</svg>
    <div style="position:absolute; left:${cx - 150}px; top:${cy - 170}px; width:300px; height:300px; display:flex; flex-direction:column; align-items:center; justify-content:center; z-index:6;">
      <span class="numero-foil" style="font-size:250px;">${esc(s.numero)}</span>
    </div>
    <div style="position:absolute; left:0; right:0; top:${cy + 92}px; display:flex; justify-content:center; z-index:6;"><span class="eyebrow" style="font-size:25px;">${esc(s.rotulo)}</span></div>
    ${bloco(820, H - 1010, `${titulo(s.titulo, 56)}<p class="sub" style="font-size:28px;">${s.sub}</p>`, 10)}
    ${fotos}
    ${logo(ctx)}`, 40);
}

// MENSAGEM — slide de afeto (véspera, Natal, Ano Novo). Ornamento:
// 'coroa' (com a ilustração da Anasor ou uma foto de peça no meio) ou
// 'ano' (número do ano em folha de ouro com fogos).
function slideMensagem(ctx, s) {
  const t = tk(ctx.tema);
  let orn = '';
  if (s.ornamento === 'coroa') {
    const cx = 540; const cy = 400; const r = 170;
    const miolo = s.fotoCentro
      ? `<div style="position:absolute; left:${cx - 128}px; top:${cy - 128}px; width:256px; height:256px; border-radius:50%; overflow:hidden; z-index:4; box-shadow: 0 0 0 8px #E8C27A, 0 14px 30px rgba(0,0,0,0.5);" class="foto-peca"><img src="${ctx.uri(s.fotoCentro)}" alt="" style="width:100%; height:100%; object-fit:cover; object-position:${s.posCentro || '50% 50%'}; transform:scale(${s.zoomCentro || 1}); transform-origin:${s.posCentro || '50% 50%'};"></div>`
      : `<div style="position:absolute; left:${cx - 125}px; top:${cy - 125}px; z-index:4;">${rosto(ctx, 250)}</div>`;
    orn = `${miolo}<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:5; overflow:visible;">${coroaSvg(ctx, cx, cy, r)}</svg>`;
  } else {
    const rng = T.criarRng(`ano-${ctx.semente}`);
    const cor = t.claro ? '#C9A35A' : '#F3DDA8';
    orn = `<svg width="${W}" height="${H}" style="position:absolute; left:0; top:0; z-index:3;">${A.defsAn()}${A.fogosSvg(260, 300, 170, rng, cor, 0.85)}${A.fogosSvg(830, 250, 140, rng, cor, 0.75)}${A.fogosSvg(560, 150, 80, rng, cor, 0.6)}${A.confeteSvg(60, 120, W - 60, 620, rng, 40)}</svg>
      <div style="position:absolute; left:0; right:0; top:250px; display:flex; justify-content:center; z-index:6;"><span class="numero-foil" style="font-size:270px;">${esc(s.ano)}</span></div>`;
  }
  return pagina(ctx, `
    ${orn}
    ${bloco(660, M + 10, `${titulo(s.titulo, 66)}<p class="sub" style="font-size:31px; max-width:860px;">${s.texto}</p>${s.assinatura ? `<span class="txt-forte" style="font-size:32px; color:${t.acento}; margin-top:8px;">${esc(s.assinatura)}</span>` : ''}`, 22)}
    ${logo(ctx)}`, 55);
}

// DICAS — 4 cartões 2x2 com ícone (post útil, "salvável").
function slideDicas(ctx, s) {
  const cw = (W - 2 * M - 32) / 2;
  const ch = 418;
  const cards = s.itens.map((it, i) => {
    const x = M + (i % 2) * (cw + 32); const y = 372 + Math.floor(i / 2) * (ch + 30);
    return `<div class="cartao" style="left:${x}px; width:${cw}px; top:${y}px; height:${ch}px; padding:30px 30px; z-index:7; display:flex; flex-direction:column; gap:16px;">
      <div class="med-ic" style="width:76px; height:76px;">${icone(it.icone, 36, '#FFF8EE')}</div>
      <span class="txt-forte" style="font-size:35px;">${esc(it.titulo)}</span>
      <span class="txt-corpo" style="font-size:25px;">${esc(it.texto)}</span>
    </div>`;
  }).join('');
  return pagina(ctx, `
    ${etqTopo(ctx, s.chip)}
    ${cabecalho(ctx, s, 54)}
    ${cards}
    ${logo(ctx)}`, 25);
}

// CTA — o fecho de TODO carrossel: valores no link da bio, direct,
// selos 3D da loja e Pix/cartão.
function slideCta(ctx, s) {
  const t = tk(ctx.tema);
  const medalhao = s.rosto === false
    ? `<div class="chip-logo" style="position:relative; width:170px; height:170px;"><div class="miolo"><img src="${t.claro ? ctx.logoUri : ctx.medalhaoUri}" alt="Anasor Sobreira"></div></div>`
    : rosto(ctx, 176);
  return pagina(ctx, `
    ${enfeiteTopo(ctx, 60, 0.9, [0.1, 0.24, 0.76, 0.9])}
    ${bloco(236, M - 10, `
      ${medalhao}
      ${titulo(s.titulo, 64)}
      <p class="sub" style="color:${t.texto}; font-size:33px;">Valores e compra no <b>link da bio</b></p>
      <div class="botao">${ESTRELA('#FFF')}<span>Link na bio</span></div>
      <span class="linha-direct">${icone('message', 30, t.acento)}<span>${esc(s.direct || 'Dúvidas? Chama no direct')}</span></span>
      <div style="height:6px;"></div>
      ${selos(!!s.anjo)}
      <span class="fita">Pix, crédito ou débito</span>`, 18)}`, 40);
}

const SLIDES = {
  capa: slideCapa, vitrine: slideVitrine, zoom: slideZoom, praQuem: slidePraQuem, tresJeitos: slideTresJeitos,
  combina: slideCombina, checklist: slideChecklist, ficha: slideFicha, passos: slidePassos, antesDepois: slideAntesDepois,
  mosaico: slideMosaico, contagem: slideContagem, mensagem: slideMensagem, dicas: slideDicas, cta: slideCta,
};

module.exports = { SLIDES, W, H, M, tk };
