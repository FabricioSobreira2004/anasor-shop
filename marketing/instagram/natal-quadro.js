#!/usr/bin/env node
// ============================================================
// "QUADRO DE NATAL" — moldura natalina compartilhada pelos stories,
// posts e capas dos Reels do pacote "Natal feito à mão" (pedido do
// Fabrício, 2026-12-06).
//
// Por que tudo em SVG/CSS próprio (e não PNG baixado): o pedido aceitava
// imagens com licença livre, mas cada asset baixado exigiria conferir a
// licença comercial uma a uma, e banco de imagem de Natal é cheio de
// arte com personagem/marca misturada. Desenhando aqui, NÃO existe
// questão de licença nenhuma (é nosso), a paleta casa exatamente com a
// da Anasor e o mesmo enfeite pode ser reposicionado por peça.
//
// Realismo (o que evita cara de clip-art chapado):
//  - galho de pinheiro = centenas de AGULHAS (traços finos) em 3 camadas
//    de verde (fundo escuro → frente clara, pontas mais claras, algumas
//    "geadas"), com sombra projetada embaixo da guirlanda;
//  - bola de Natal = gradiente radial deslocado (luz vindo de cima-
//    esquerda) + borda escura + reflexo especular + contraluz + tampinha
//    metálica e fio;
//  - laço de cetim = alças e pontas com gradiente em faixas (brilho de
//    cetim), nó com volume e pontas cortadas em V;
//  - pisca-pisca = fio + lâmpadas com núcleo quente e halo (bokeh);
//  - pinha = escamas em fileiras com gradiente; azevinho = folhas
//    serrilhadas com nervura + frutinhas vermelhas com brilho;
//  - moldura = madeira dourada com chanfro (gradientes cruzados),
//    filete interno e sombra em camadas (luz vindo de cima);
//  - glitter dourado/neve fina por cima de tudo, bem dosado.
//
// 3 estilos (pedido): 'noite' (NOITE DOURADA escuro), 'creme' (claro,
// pinheiro + fita vermelho-terracota) e 'oliva' (verde-oliva com ouro).
// Tudo determinístico (semente por peça) — re-render dá a mesma arte.
// ============================================================

const T = require('./tema-escuro-dezembro.js');

const TEMAS = {
  noite: {
    nome: 'Noite Dourada',
    fundo: 'radial-gradient(ellipse 900px 700px at 50% 30%, #3A2516 0%, #22160D 55%, #120C07 100%)',
    texto: '#F6EBDD', acento: '#E8C27A', acentoEscuro: '#9C7434', sub: '#E3A572',
    moldura: 'ouro', laco: 'terracota',
    bolas: ['ouro', 'terracota', 'creme', 'ouro', 'vinho'],
    luzForte: 1, glitter: 'ouro',
  },
  creme: {
    nome: 'Creme e Pinheiro',
    fundo: 'radial-gradient(ellipse 900px 800px at 50% 28%, #FFFBF4 0%, #F6EDE0 55%, #EADCC8 100%)',
    texto: '#3E2E22', acento: '#A8402A', acentoEscuro: '#7A2C1C', sub: '#8C5A3A',
    moldura: 'creme', laco: 'terracota',
    bolas: ['terracota', 'ouro', 'verde', 'terracota', 'ouro'],
    luzForte: 0.55, glitter: 'neve',
  },
  oliva: {
    nome: 'Verde-Oliva e Ouro',
    fundo: 'radial-gradient(ellipse 900px 760px at 50% 30%, #4A5530 0%, #2F3820 55%, #1A2013 100%)',
    texto: '#F4EEDC', acento: '#E2C37A', acentoEscuro: '#94783A', sub: '#D9C08A',
    moldura: 'ouro', laco: 'vinho',
    bolas: ['ouro', 'creme', 'vinho', 'ouro', 'terracota'],
    luzForte: 0.85, glitter: 'ouro',
  },
};

// Cores das bolas: [luz, base, sombra]
const COR_BOLA = {
  ouro: ['#FFF1C4', '#D4A547', '#6E4E16'],
  terracota: ['#F2A585', '#B5502F', '#4E1A0C'],
  creme: ['#FFFFFF', '#EFE4D2', '#9C8A70'],
  verde: ['#8FC49A', '#2F6B43', '#0E2A18'],
  vinho: ['#E08A8A', '#8A2430', '#30080D'],
};
const COR_LACO = {
  terracota: ['#E0866A', '#B04A30', '#7A2C1C', '#F4B8A0'],
  vinho: ['#C2545E', '#8A2430', '#4E1018', '#E89AA0'],
};

let contadorId = 0;
function novoId(prefixo) { contadorId += 1; return `${prefixo}${contadorId}`; }

// ---------------------------------------------------------------
// GALHO DE PINHEIRO — stem + agulhas dos 2 lados, 3 camadas de verde.
// ---------------------------------------------------------------
const VERDES = {
  fundo: ['#14301C', '#1A3A22', '#173520'],
  meio: ['#24502F', '#2B5A35', '#2F6238'],
  frente: ['#3D7446', '#4A8251', '#3F7A49'],
  ponta: ['#6FA06A', '#86B47A', '#5E9460'],
};
function galhoSvg(x, y, comprimento, anguloGraus, rng, escala = 1, camada = 'meio') {
  const a = (anguloGraus * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const partes = [];
  // haste levemente curva
  const cx = x + dx * comprimento * 0.5 - dy * 8 * escala;
  const cy = y + dy * comprimento * 0.5 + dx * 8 * escala;
  const fx = x + dx * comprimento;
  const fy = y + dy * comprimento;
  partes.push(`<path d="M${x.toFixed(1)},${y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${fx.toFixed(1)},${fy.toFixed(1)}" stroke="#3B2A18" stroke-width="${(3.2 * escala).toFixed(1)}" fill="none" stroke-linecap="round"/>`);
  const passos = Math.max(8, Math.round(comprimento / (5.5 * escala)));
  const cores = VERDES[camada];
  for (let i = 1; i <= passos; i += 1) {
    const t = i / passos;
    // ponto na curva quadrática
    const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * fx;
    const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * fy;
    // agulhas menores perto da ponta (galho afunila)
    const tam = (26 + rng() * 12) * escala * (1 - t * 0.45);
    for (const lado of [-1, 1]) {
      const ang = a + lado * ((38 + rng() * 26) * Math.PI / 180) + (rng() - 0.5) * 0.25;
      const ex = px + Math.cos(ang) * tam;
      const ey = py + Math.sin(ang) * tam;
      const cor = cores[Math.floor(rng() * cores.length)];
      partes.push(`<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${cor}" stroke-width="${((2.1 + rng() * 1.3) * escala).toFixed(2)}" stroke-linecap="round"/>`);
      // ponta mais clara (luz batendo na agulha nova)
      if (camada !== 'fundo' && rng() < 0.55) {
        const mx = px + Math.cos(ang) * tam * 0.62;
        const my = py + Math.sin(ang) * tam * 0.62;
        const corPonta = VERDES.ponta[Math.floor(rng() * VERDES.ponta.length)];
        partes.push(`<line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${corPonta}" stroke-width="${(1.6 * escala).toFixed(2)}" stroke-linecap="round" opacity="0.9"/>`);
      }
    }
  }
  // agulha central na ponta
  partes.push(`<line x1="${fx.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${(fx + dx * 16 * escala).toFixed(1)}" y2="${(fy + dy * 16 * escala).toFixed(1)}" stroke="${VERDES.ponta[0]}" stroke-width="${(2 * escala).toFixed(1)}" stroke-linecap="round"/>`);
  return partes.join('');
}

// ---------------------------------------------------------------
// BOLA DE NATAL — com fio, tampinha metálica, reflexo e contraluz.
// ---------------------------------------------------------------
function bolaSvg(x, yTopoFio, comprimentoFio, raio, tipoCor, rng, comFaixa = false) {
  const [luz, base, sombra] = COR_BOLA[tipoCor];
  const g = novoId('bola');
  const gTampa = novoId('tampa');
  const cy = yTopoFio + comprimentoFio + raio * 0.18 + raio;
  const tampaW = raio * 0.42;
  const tampaH = raio * 0.26;
  const tampaY = yTopoFio + comprimentoFio;
  const inclina = (rng() - 0.5) * 8;
  return `<g transform="rotate(${inclina.toFixed(1)} ${x} ${yTopoFio})">
    <defs>
      <radialGradient id="${g}" cx="36%" cy="30%" r="78%">
        <stop offset="0%" stop-color="${luz}"/>
        <stop offset="28%" stop-color="${base}"/>
        <stop offset="78%" stop-color="${sombra}"/>
        <stop offset="100%" stop-color="${sombra}"/>
      </radialGradient>
      <linearGradient id="${gTampa}" x1="0" x2="1">
        <stop offset="0%" stop-color="#7A5A2A"/><stop offset="35%" stop-color="#F4DDA6"/><stop offset="60%" stop-color="#C99A4A"/><stop offset="100%" stop-color="#6E4E16"/>
      </linearGradient>
    </defs>
    <line x1="${x}" y1="${yTopoFio}" x2="${x}" y2="${tampaY}" stroke="#C99A4A" stroke-width="2.2"/>
    <ellipse cx="${x}" cy="${(cy + raio * 0.95).toFixed(1)}" rx="${(raio * 0.8).toFixed(1)}" ry="${(raio * 0.16).toFixed(1)}" fill="rgba(0,0,0,0.22)" filter="url(#desfoque6)"/>
    <circle cx="${x}" cy="${cy.toFixed(1)}" r="${raio}" fill="url(#${g})"/>
    ${comFaixa ? `<path d="M${(x - raio * 0.98).toFixed(1)},${(cy + raio * 0.08).toFixed(1)} Q${x},${(cy + raio * 0.34).toFixed(1)} ${(x + raio * 0.98).toFixed(1)},${(cy + raio * 0.08).toFixed(1)}" stroke="url(#${gTampa})" stroke-width="${(raio * 0.13).toFixed(1)}" fill="none" opacity="0.9"/>` : ''}
    <ellipse cx="${(x - raio * 0.34).toFixed(1)}" cy="${(cy - raio * 0.4).toFixed(1)}" rx="${(raio * 0.26).toFixed(1)}" ry="${(raio * 0.15).toFixed(1)}" fill="#FFFFFF" opacity="0.85" transform="rotate(-32 ${(x - raio * 0.34).toFixed(1)} ${(cy - raio * 0.4).toFixed(1)})" filter="url(#desfoque1)"/>
    <circle cx="${(x - raio * 0.12).toFixed(1)}" cy="${(cy - raio * 0.56).toFixed(1)}" r="${(raio * 0.06).toFixed(1)}" fill="#FFFFFF" opacity="0.9"/>
    <path d="M${(x + raio * 0.55).toFixed(1)},${(cy + raio * 0.55).toFixed(1)} A${raio},${raio} 0 0 1 ${(x - raio * 0.3).toFixed(1)},${(cy + raio * 0.93).toFixed(1)}" stroke="${luz}" stroke-width="${(raio * 0.07).toFixed(1)}" fill="none" opacity="0.45" filter="url(#desfoque1)"/>
    <rect x="${(x - tampaW / 2).toFixed(1)}" y="${tampaY.toFixed(1)}" width="${tampaW.toFixed(1)}" height="${tampaH.toFixed(1)}" rx="${(tampaH * 0.25).toFixed(1)}" fill="url(#${gTampa})"/>
    <path d="M${(x - tampaW / 2).toFixed(1)},${(tampaY + tampaH * 0.5).toFixed(1)} h${tampaW.toFixed(1)}" stroke="rgba(60,40,10,0.45)" stroke-width="1.2"/>
  </g>`;
}

// ---------------------------------------------------------------
// LAÇO DE CETIM — alças, nó e pontas com corte em V.
// ---------------------------------------------------------------
function lacoSvg(x, y, largura, tipo) {
  const [claro, base, escuro, brilho] = COR_LACO[tipo];
  const g = novoId('laco');
  const gN = novoId('no');
  const s = largura / 240;
  return `<g transform="translate(${x} ${y}) scale(${s.toFixed(3)})" filter="url(#sombraLaco)">
    <defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${escuro}"/><stop offset="22%" stop-color="${base}"/><stop offset="38%" stop-color="${brilho}"/>
        <stop offset="50%" stop-color="${claro}"/><stop offset="66%" stop-color="${base}"/><stop offset="100%" stop-color="${escuro}"/>
      </linearGradient>
      <radialGradient id="${gN}" cx="40%" cy="35%" r="70%"><stop offset="0%" stop-color="${brilho}"/><stop offset="45%" stop-color="${base}"/><stop offset="100%" stop-color="${escuro}"/></radialGradient>
    </defs>
    <path d="M-10,14 C-30,60 -52,110 -70,150 L-48,138 L-40,166 C-22,120 -6,70 8,18 Z" fill="url(#${g})"/>
    <path d="M10,14 C30,60 54,108 76,146 L53,136 L48,164 C26,118 8,70 -6,18 Z" fill="url(#${g})"/>
    <path d="M-8,0 C-50,-62 -128,-78 -118,-22 C-112,18 -58,30 -8,10 Z" fill="url(#${g})"/>
    <path d="M-20,-4 C-56,-40 -100,-50 -100,-22 C-98,0 -60,8 -22,4 Z" fill="${escuro}" opacity="0.35"/>
    <path d="M8,0 C50,-62 128,-78 118,-22 C112,18 58,30 8,10 Z" fill="url(#${g})"/>
    <path d="M20,-4 C56,-40 100,-50 100,-22 C98,0 60,8 22,4 Z" fill="${escuro}" opacity="0.35"/>
    <path d="M-96,-36 C-80,-56 -50,-52 -30,-30" stroke="${brilho}" stroke-width="5" fill="none" opacity="0.7" stroke-linecap="round"/>
    <path d="M96,-36 C80,-56 50,-52 30,-30" stroke="${brilho}" stroke-width="5" fill="none" opacity="0.55" stroke-linecap="round"/>
    <rect x="-24" y="-20" width="48" height="40" rx="14" fill="url(#${gN})"/>
    <path d="M-16,-12 Q0,-18 16,-12" stroke="${brilho}" stroke-width="3" fill="none" opacity="0.8"/>
  </g>`;
}

// ---------------------------------------------------------------
// PINHA — escamas em fileiras.
// ---------------------------------------------------------------
function pinhaSvg(x, y, altura, angulo) {
  const g = novoId('pinha');
  const linhas = [];
  const fileiras = 9;
  for (let r = 0; r < fileiras; r += 1) {
    const t = r / (fileiras - 1);
    const larguraFileira = Math.sin(Math.PI * (0.15 + t * 0.8)) * altura * 0.42;
    const yy = -altura / 2 + t * altura;
    const n = 4 + Math.round(larguraFileira / 16);
    for (let k = 0; k < n; k += 1) {
      const xx = -larguraFileira + (k + (r % 2) * 0.5) * (2 * larguraFileira / n);
      const w = altura * 0.13;
      linhas.push(`<path d="M${(xx - w / 2).toFixed(1)},${yy.toFixed(1)} Q${xx.toFixed(1)},${(yy + w * 1.25).toFixed(1)} ${(xx + w / 2).toFixed(1)},${yy.toFixed(1)} Z" fill="url(#${g})" stroke="#2A170A" stroke-width="1.1"/>`);
    }
  }
  return `<g transform="translate(${x} ${y}) rotate(${angulo})" filter="url(#sombraPeq)">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#B07A48"/><stop offset="55%" stop-color="#7A4A26"/><stop offset="100%" stop-color="#3E220F"/></linearGradient></defs>
    <ellipse cx="0" cy="0" rx="${(altura * 0.36).toFixed(1)}" ry="${(altura * 0.52).toFixed(1)}" fill="#4A2C16"/>
    ${linhas.join('')}
  </g>`;
}

// ---------------------------------------------------------------
// AZEVINHO — 2-3 folhas serrilhadas + frutinhas vermelhas.
// ---------------------------------------------------------------
function folhaAzevinho(x, y, comp, ang) {
  const g = novoId('folha');
  const pts = [];
  const n = 5;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const w = Math.sin(Math.PI * t) * comp * 0.24;
    pts.push([t * comp, -w - (i % 2 ? comp * 0.06 : 0)]);
  }
  const baixo = pts.slice().reverse().map(([px, py], i) => [px, -py + (i % 2 ? comp * 0.06 : 0)]);
  const d = `M0,0 ${pts.map(([px, py]) => `L${px.toFixed(1)},${py.toFixed(1)}`).join(' ')} ${baixo.map(([px, py]) => `L${px.toFixed(1)},${py.toFixed(1)}`).join(' ')} Z`;
  return `<g transform="translate(${x} ${y}) rotate(${ang})"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4E8A52"/><stop offset="50%" stop-color="#2A5E33"/><stop offset="100%" stop-color="#143820"/></linearGradient></defs>
    <path d="${d}" fill="url(#${g})" stroke="#0F2A17" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M2,0 L${(comp * 0.95).toFixed(1)},0" stroke="#8DBE84" stroke-width="1.6" opacity="0.7"/></g>`;
}
function frutinhas(x, y, r) {
  const g = novoId('fruta');
  const pos = [[0, 0], [r * 1.7, r * 0.5], [r * 0.7, r * 1.6]];
  return `<g><defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FF9A8A"/><stop offset="35%" stop-color="#C8202C"/><stop offset="100%" stop-color="#4E0810"/></radialGradient></defs>
    ${pos.map(([dx, dy]) => `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${r}" fill="url(#${g})" filter="url(#sombraPeq)"/><circle cx="${(x + dx - r * 0.32).toFixed(1)}" cy="${(y + dy - r * 0.35).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="#FFF" opacity="0.85"/>`).join('')}</g>`;
}
function azevinho(x, y, escala, espelhar = false) {
  const m = espelhar ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${m * escala} ${escala})">
    ${folhaAzevinho(0, 0, 92, -158)}${folhaAzevinho(0, 0, 88, -28)}${folhaAzevinho(0, 0, 80, 70)}
    ${frutinhas(-8, -10, 13)}
  </g>`;
}

// ---------------------------------------------------------------
// PISCA-PISCA — fio + lâmpadas quentes com halo (bokeh).
// Retorna também as posições (os Reels usam pra piscar por cima).
// ---------------------------------------------------------------
function piscaPisca(x0, x1, yBase, amplitude, espacamento, rng, forca) {
  const lampadas = [];
  const pontos = [];
  const n = Math.max(2, Math.round((x1 - x0) / 12));
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const xx = x0 + t * (x1 - x0);
    const yy = yBase + Math.sin(t * Math.PI * 3.2) * amplitude + Math.sin(t * Math.PI) * amplitude * 0.8;
    pontos.push([xx, yy]);
  }
  const fio = `<path d="M${pontos.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L')}" stroke="#1E1A12" stroke-width="2.4" fill="none" opacity="0.85"/>`;
  const qtd = Math.round((x1 - x0) / espacamento);
  const halos = [];
  const bulbos = [];
  for (let k = 0; k <= qtd; k += 1) {
    const idx = Math.round((k / qtd) * n);
    const [bx, by] = pontos[Math.min(idx, pontos.length - 1)];
    const cor = rng() < 0.7 ? '#FFE3A0' : '#FFC37A';
    lampadas.push({ x: bx, y: by + 9, cor });
    halos.push(`<circle cx="${bx.toFixed(1)}" cy="${(by + 9).toFixed(1)}" r="${(30 + rng() * 14).toFixed(1)}" fill="url(#haloLuz)" opacity="${(0.55 * forca + 0.25).toFixed(2)}"/>`);
    bulbos.push(`<rect x="${(bx - 2.5).toFixed(1)}" y="${(by - 2).toFixed(1)}" width="5" height="6" rx="1" fill="#3A3020"/><ellipse cx="${bx.toFixed(1)}" cy="${(by + 9).toFixed(1)}" rx="5.2" ry="8.5" fill="${cor}"/><ellipse cx="${(bx - 1.4).toFixed(1)}" cy="${(by + 6).toFixed(1)}" rx="1.6" ry="3" fill="#FFFDF4"/>`);
  }
  return { svg: `${halos.join('')}${fio}${bulbos.join('')}`, lampadas };
}

// ---------------------------------------------------------------
// GLITTER / NEVE — pontinhos e estrelinhas de 4 pontas.
// ---------------------------------------------------------------
function glitterSvg(largura, altura, rng, tipo, qtd = 90) {
  const cor = tipo === 'neve' ? '#FFFFFF' : '#F4D99A';
  const pontos = [];
  for (let i = 0; i < qtd; i += 1) {
    const x = rng() * largura;
    const y = rng() * altura;
    const r = 0.8 + rng() * 2.4;
    pontos.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${cor}" opacity="${(0.25 + rng() * 0.5).toFixed(2)}"/>`);
  }
  for (let i = 0; i < Math.round(qtd / 9); i += 1) {
    pontos.push(estrelinha(rng() * largura, rng() * altura, 7 + rng() * 12, cor, 0.5 + rng() * 0.45));
  }
  return pontos.join('');
}
function estrelinha(x, y, r, cor, op) {
  const k = r * 0.22;
  return `<path d="M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r} Z" fill="${cor}" opacity="${op.toFixed(2)}" filter="url(#brilhoEstrela)"/>`;
}

// <defs> globais usados por vários enfeites (filtros e halo de luz).
function defsGlobais() {
  return `<defs>
    <filter id="desfoque1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter>
    <filter id="desfoque6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="sombraGuirlanda" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/></filter>
    <filter id="sombraLaco" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#1A0804" flood-opacity="0.5"/></filter>
    <filter id="sombraPeq" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000" flood-opacity="0.45"/></filter>
    <filter id="brilhoEstrela" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="haloLuz"><stop offset="0%" stop-color="#FFE9B0" stop-opacity="0.95"/><stop offset="35%" stop-color="#FFC76E" stop-opacity="0.45"/><stop offset="100%" stop-color="#FFB050" stop-opacity="0"/></radialGradient>
  </defs>`;
}

// ---------------------------------------------------------------
// GUIRLANDA no topo da moldura: galhos (3 camadas) + pisca-pisca +
// bolas penduradas + laço central. Coordenadas em px da TELA.
// ---------------------------------------------------------------
function guirlandaTopo(x0, x1, y, rng, tema, opcoes = {}) {
  const escala = opcoes.escala || 1;
  const camadas = { fundo: [], meio: [], frente: [] };
  const largura = x1 - x0;
  const nGalhos = Math.round(largura / (26 * escala));
  // 1ª versão era uma "linha" fina de galhos (achado no teste visual): a
  // guirlanda agora tem 4 faixas de altura (volume de verdade) e cai
  // pelas 2 laterais da moldura (ver "caimento" abaixo), como guirlanda
  // pendurada num quadro de verdade.
  for (const [camada, dy, comp] of [['fundo', -26, 132], ['fundo', -6, 126], ['meio', 6, 116], ['frente', 18, 98]]) {
    for (let i = 0; i <= nGalhos; i += 1) {
      const t = i / nGalhos;
      const gx = x0 + t * largura + (rng() - 0.5) * 22;
      const gy = y + dy * escala + Math.sin(t * Math.PI) * 10 * escala + (rng() - 0.5) * 16;
      const base = t < 0.5 ? 180 : 0;
      const ang = base + (t < 0.5 ? 1 : -1) * (rng() * 80 - 30) + (rng() < 0.4 ? (t < 0.5 ? -1 : 1) * 65 : 0);
      camadas[camada].push(galhoSvg(gx, gy, comp * escala * (0.75 + rng() * 0.45), ang, rng, escala, camada));
    }
  }
  // caimento lateral: galhos descendo uns 26% da altura pedida
  const caimento = (opcoes.caimento != null ? opcoes.caimento : 260) * escala;
  for (const [lado, xl] of [[-1, x0 + 34 * escala], [1, x1 - 34 * escala]]) {
    const n = Math.round(caimento / (24 * escala));
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const gy = y + 10 * escala + t * caimento;
      const gx = xl + (rng() - 0.5) * 18;
      const ang = 90 + lado * (-20 + rng() * 60) + (rng() - 0.5) * 30;
      const comp = (110 - t * 50) * escala * (0.8 + rng() * 0.4);
      camadas[i % 3 === 0 ? 'fundo' : (i % 3 === 1 ? 'meio' : 'frente')].push(galhoSvg(gx, gy, comp, ang, rng, escala * (1 - t * 0.25), i % 3 === 0 ? 'fundo' : (i % 3 === 1 ? 'meio' : 'frente')));
    }
  }
  const luzes = piscaPisca(x0 + 20, x1 - 20, y + 18 * escala, 14 * escala, 58 * escala, rng, TEMAS[tema].luzForte);
  // bolas: posições fixas proporcionais (evita o laço no centro)
  const cores = TEMAS[tema].bolas;
  const posBolas = opcoes.posBolas || [0.12, 0.27, 0.73, 0.88];
  const bolas = posBolas.map((t, i) => bolaSvg(
    x0 + t * largura, y + 22 * escala, (30 + (i % 2) * 46) * escala, (44 + ((i * 7) % 3) * 10) * escala,
    cores[i % cores.length], rng, i % 2 === 0
  ));
  const laco = opcoes.semLaco ? '' : lacoSvg(x0 + largura / 2, y + 2 * escala, 320 * escala, TEMAS[tema].laco);
  return {
    svg: `<g filter="url(#sombraGuirlanda)">${camadas.fundo.join('')}${camadas.meio.join('')}</g>${bolas.join('')}<g filter="url(#sombraGuirlanda)">${camadas.frente.join('')}</g>${luzes.svg}${laco}`,
    lampadas: luzes.lampadas,
  };
}

// Canto de baixo: pinhas + azevinho + raminho — fecha a composição na
// diagonal oposta ao laço (equilíbrio visual).
function cantoBaixo(x, y, rng, espelhar = false, escala = 1) {
  const m = espelhar ? -1 : 1;
  const galhos = [];
  for (let i = 0; i < 12; i += 1) {
    const ang = (espelhar ? 180 : 0) + m * (-170 + i * 17 + (rng() - 0.5) * 12);
    galhos.push(galhoSvg(x, y, (110 + rng() * 50) * escala, ang, rng, escala, i % 3 === 0 ? 'fundo' : (i % 2 ? 'meio' : 'frente')));
  }
  return `<g filter="url(#sombraGuirlanda)">${galhos.join('')}</g>
    ${pinhaSvg(x - m * 64 * escala, y - 22 * escala, 118 * escala, m * -28)}
    ${pinhaSvg(x + m * 22 * escala, y + 16 * escala, 100 * escala, m * 22)}
    ${bolaSvg(x - m * 120 * escala, y - 40 * escala, 0, 30 * escala, 'ouro', rng, true)}
    ${azevinho(x - m * 14 * escala, y - 54 * escala, 1.15 * escala, espelhar)}`;
}

// ---------------------------------------------------------------
// QUADRO COMPLETO (moldura + foto + enfeites), posicionado em px.
//   q = { x, y, w, h, fotoUri, posicao, tema, semente, escala, borda,
//         semCanto, cantoEsquerdo, semLaco, zoom }
// `zoom` (opcional, leva de posts 18/12–01/01): as fotos do catálogo
// são 9:16 com a peça pequena no meio do cenário; ampliar a partir do
// ponto de `posicao` deixa a peça protagonista sem esticar nem deformar
// (escala uniforme). Sem `zoom`, o HTML sai igual ao de antes.
// ---------------------------------------------------------------
function cssQuadro() {
  return `
    .qn-moldura { position: absolute; box-sizing: border-box; border-radius: 10px; }
    .qn-moldura--ouro {
      background:
        linear-gradient(135deg, rgba(255,255,255,0.0) 40%, rgba(255,250,230,0.35) 50%, rgba(255,255,255,0) 60%),
        linear-gradient(90deg, #6E4E16 0%, #C99A4A 8%, #F4DDA6 16%, #B8873E 30%, #E8C27A 50%, #A07434 70%, #F0D08A 86%, #6E4E16 100%);
      box-shadow: 0 2px 0 rgba(255,255,255,0.5) inset, 0 -3px 6px rgba(60,30,5,0.6) inset, 0 30px 60px rgba(0,0,0,0.5), 0 10px 18px rgba(0,0,0,0.35);
    }
    .qn-moldura--creme {
      background:
        linear-gradient(135deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 60%),
        linear-gradient(90deg, #D9CBB4 0%, #F7F0E4 14%, #FFFDF8 40%, #EFE4D2 70%, #CDBDA2 100%);
      box-shadow: 0 2px 0 rgba(255,255,255,0.9) inset, 0 -3px 6px rgba(120,90,50,0.35) inset, 0 30px 60px rgba(62,46,34,0.32), 0 10px 18px rgba(62,46,34,0.2);
    }
    .qn-filete { position: absolute; box-sizing: border-box; border-radius: 4px;
      background: linear-gradient(90deg, #7A5A2A, #F4DDA6 30%, #B8873E 60%, #F0D08A 85%, #7A5A2A);
      box-shadow: 0 0 0 1px rgba(40,20,5,0.5); }
    .qn-foto { position: absolute; overflow: hidden; border-radius: 2px; background: #1A120C;
      box-shadow: inset 0 10px 22px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(0,0,0,0.5); }
    .qn-foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .qn-foto::after { content: ''; position: absolute; inset: 0; box-shadow: inset 0 14px 26px rgba(0,0,0,0.45), inset 0 -6px 14px rgba(0,0,0,0.25); pointer-events: none; }
    .qn-enfeites { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
  `;
}

function quadroHtml(q, largura, altura) {
  const rng = T.criarRng(q.semente || `q-${q.x}-${q.y}`);
  const tema = TEMAS[q.tema];
  const borda = q.borda || 44;
  const escala = q.escala || 1;
  const filete = Math.max(6, Math.round(borda * 0.2));
  // guirlanda um pouco ACIMA da borda (-16): na 1ª leva o laço caía
  // em cima do topo da peça em algumas fotos (ex.: cabeça do anjo).
  const guir = guirlandaTopo(q.x - 30 * escala, q.x + q.w + 30 * escala, q.y - 16 * escala, rng, q.tema, { escala, semLaco: q.semLaco, posBolas: q.posBolas });
  const canto = q.semCanto ? '' : cantoBaixo(q.cantoEsquerdo ? q.x + 30 * escala : q.x + q.w - 30 * escala, q.y + q.h - 10 * escala, rng, !!q.cantoEsquerdo, escala * 0.95);
  const html = `
    <div class="qn-moldura qn-moldura--${tema.moldura}" style="left:${q.x}px; top:${q.y}px; width:${q.w}px; height:${q.h}px;"></div>
    <div class="qn-filete" style="left:${q.x + borda - filete}px; top:${q.y + borda - filete}px; width:${q.w - 2 * (borda - filete)}px; height:${q.h - 2 * (borda - filete)}px;"></div>
    <div class="qn-foto foto-peca" style="left:${q.x + borda}px; top:${q.y + borda}px; width:${q.w - 2 * borda}px; height:${q.h - 2 * borda}px;"><img src="${q.fotoUri}" alt="" style="object-position:${q.posicao || '50% 50%'};${q.zoom ? ` transform:scale(${q.zoom}); transform-origin:${q.posicao || '50% 50%'};` : ''}"></div>
    <svg class="qn-enfeites" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">${defsGlobais()}${guir.svg}${canto}</svg>`;
  return { html, lampadas: guir.lampadas };
}

// Fundo do tema (gradiente + bokeh quente + glitter), tela inteira.
function fundoTemaHtml(tema, largura, altura, semente) {
  const t = TEMAS[tema];
  const rng = T.criarRng(`fundo-${semente}`);
  const bokeh = [];
  const qtd = tema === 'creme' ? 10 : 18;
  for (let i = 0; i < qtd; i += 1) {
    const d = 60 + rng() * 220;
    const cor = tema === 'creme' ? 'rgba(217,176,106,0.35)' : 'rgba(255,200,120,0.55)';
    bokeh.push(`<div style="position:absolute; left:${(rng() * largura).toFixed(0)}px; top:${(rng() * altura).toFixed(0)}px; width:${d.toFixed(0)}px; height:${d.toFixed(0)}px; border-radius:50%; transform:translate(-50%,-50%); background:radial-gradient(circle, ${cor} 0%, rgba(0,0,0,0) 70%); opacity:${(0.25 + rng() * 0.5).toFixed(2)}; filter:blur(3px);"></div>`);
  }
  return `<div style="position:absolute; inset:0; background:${t.fundo};"></div>
    <div style="position:absolute; inset:0; background-image:${T.GRAO_ESCURO}; background-size:140px; opacity:${tema === 'creme' ? 0.5 : 1};"></div>
    <div style="position:absolute; inset:0; overflow:hidden;">${bokeh.join('')}</div>`;
}
function glitterHtml(tema, largura, altura, semente, qtd) {
  const rng = T.criarRng(`glitter-${semente}`);
  return `<svg style="position:absolute; left:0; top:0; pointer-events:none; z-index:6;" width="${largura}" height="${altura}">${defsGlobais()}${glitterSvg(largura, altura, rng, TEMAS[tema].glitter, qtd)}</svg>`;
}

module.exports = {
  TEMAS, COR_BOLA, quadroHtml, cssQuadro, fundoTemaHtml, glitterHtml,
  guirlandaTopo, cantoBaixo, bolaSvg, lacoSvg, galhoSvg, pinhaSvg, azevinho, piscaPisca, estrelinha, defsGlobais,
};
