// ============================================================
// ENCAIXE DA FOTO NO QUADRO — cálculo + checagem automática.
// Regra do Fabrício (2026-12-18): toda foto PREENCHE 100% do quadro e a
// peça aparece INTEIRA e CENTRALIZADA, com respiro em volta.
//
// enquadrar(): acha a escala/posição a partir da caixa da peça
//   (fotos-caixas.js). Se a foto não tem fundo suficiente em volta da
//   peça, devolve quanto falta de cada lado (ext) — aí o fundo da PRÓPRIA
//   foto é prolongado e desfocado (estenderFoto). A peça nunca é cortada.
// medirEncaixe(): roda no navegador, DEPOIS de renderizar, e mede os
//   retângulos reais (não confia na conta acima).
// ============================================================
const path = require('path');
const { CAIXAS, SO_LUPA } = require('./fotos-caixas.js');

function caixaDa(foto) {
  const nome = path.basename(foto);
  if (SO_LUPA.includes(nome)) throw new Error(`"${nome}" tem a peça cortada na própria foto: só pode ir na lupa (fotos-caixas.js)`);
  const v = CAIXAS[nome];
  if (!v) throw new Error(`falta a caixa da peça de "${nome}" em fotos-caixas.js`);
  const o = Array.isArray(v) ? { c: v } : v;
  return { caixa: o.c.map((n) => n / 100), luz: o.luz || 1, cena: !!o.cena };
}

// bw,bh = quadro; W,H = foto; ocupa = fração do quadro que a peça usa.
function enquadrar({ bw, bh, W, H, caixa, ocupa = 0.82 }) {
  const [x0, y0, x1, y1] = caixa;
  const pw = (x1 - x0) * W; const ph = (y1 - y0) * H;
  const cx = ((x0 + x1) / 2) * W; const cy = ((y0 + y1) / 2) * H;
  const escala = (oc) => Math.min((bw * oc) / pw, (bh * oc) / ph);
  const cobre = Math.max(bw / W, bh / H);
  // posiciona pelo centro da peça; desliza no máximo 5% do quadro se isso
  // bastar pra não faltar fundo (5% não se percebe como "deslocada")
  const posicionar = (s) => {
    const eixo = (tam, quadro, centro, peca) => {
      let o = quadro / 2 - centro * s;
      const ideal = Math.min(0, Math.max(quadro - tam * s, o));
      // o deslize nunca come o respiro: sobram ao menos 4,5% até a borda
      const max = Math.min(0.05 * quadro, Math.max(0, (quadro - peca * s) / 2 - 0.045 * quadro));
      const passo = Math.max(-max, Math.min(max, ideal - o));
      o += passo;
      return { o, antes: Math.max(0, o), depois: Math.max(0, quadro - (o + tam * s)) };
    };
    const ex = eixo(W, bw, cx, pw); const ey = eixo(H, bh, cy, ph);
    return { s, x: ex.o, y: ey.o, falta: { l: ex.antes, r: ex.depois, t: ey.antes, b: ey.depois } };
  };
  const semFalta = (p) => Math.max(...Object.values(p.falta)) < 0.5;
  // da escala ideal até 90% do quadro: prefere crescer um pouco a peça a
  // ter que prolongar o fundo
  for (let oc = ocupa; oc <= 0.9001; oc += 0.01) {
    const s = oc === ocupa ? Math.max(cobre, Math.min(escala(oc), 1.9)) : escala(oc);
    if (s + 1e-6 < cobre || s > escala(0.9) + 1e-6) continue;
    const p = posicionar(s);
    if (semFalta(p)) return { ...p, ext: null };
  }
  const p = posicionar(Math.min(escala(ocupa), 1.9));
  const ext = {};
  for (const k of ['l', 'r', 't', 'b']) ext[k] = p.falta[k] > 0 ? Math.ceil(p.falta[k] / p.s) + 3 : 0;
  return { ...p, ext };
}

// Prolonga o fundo da própria foto. A faixa LIVRE entre a peça e a borda
// é espelhada em vai-e-vem: emenda sem degrau e nunca repete a peça. O
// desfoque cresce conforme se afasta da foto nítida.
async function estenderFoto(pagina, uri, ext, caixa) {
  return pagina.evaluate(async ([src, e, cx]) => {
    const im = new Image(); im.src = src; await im.decode();
    const W = im.naturalWidth; const H = im.naturalHeight;
    const novo = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return [k, k.getContext('2d')]; };
    const [c, g] = novo(W + e.l + e.r, H + e.t + e.b);
    g.drawImage(im, e.l, e.t);
    // largura útil de cada margem (no mínimo 2,5% da foto)
    const mg = (f, t) => Math.max(0.025 * t, Math.min(0.3 * t, f * t * 0.9));
    const faixa = (lado, falta, m, hor) => {
      const tam = Math.ceil(m); let feito = 0; let espelha = true;
      while (feito < falta) {
        const n = Math.min(tam, falta - feito);
        const [p, q] = hor ? novo(tam, H) : novo(c.width, tam);
        const fim = lado === 'r' || lado === 'b';
        if (hor) q.drawImage(im, fim ? W - tam : 0, 0, tam, H, 0, 0, tam, H);
        else q.drawImage(c, 0, fim ? e.t + H - tam : e.t, c.width, tam, 0, 0, c.width, tam);
        g.save();
        if (hor) {
          g.translate(fim ? e.l + W + feito : e.l - feito - tam, e.t);
          if (espelha) { g.translate(tam, 0); g.scale(-1, 1); }
        } else {
          g.translate(0, fim ? e.t + H + feito : e.t - feito - tam);
          if (espelha) { g.translate(0, tam); g.scale(1, -1); }
        }
        g.drawImage(p, 0, 0); g.restore();
        feito += n; espelha = !espelha;
      }
    };
    if (e.l) faixa('l', e.l, mg(cx[0], W), true);
    if (e.r) faixa('r', e.r, mg(1 - cx[2], W), true);
    if (e.t) faixa('t', e.t, mg(cx[1], H), false);
    if (e.b) faixa('b', e.b, mg(1 - cx[3], H), false);
    const [copia] = [novo(c.width, c.height)]; copia[1].drawImage(c, 0, 0);
    const menor = Math.min(W, H);
    // 2 camadas de desfoque, cada uma entrando aos poucos a partir da emenda
    for (const [raio, dist] of [[0.012, 0.02], [0.04, 0.075]]) {
      const [b, k] = novo(c.width, c.height);
      k.filter = `blur(${Math.round(menor * raio)}px)`;
      k.drawImage(copia[0], 0, 0); k.filter = 'none';
      const [mk, km] = novo(c.width, c.height);
      const d = menor * dist;
      const gr = (x0, y0, x1, y1, r) => { const a = km.createLinearGradient(x0, y0, x1, y1); a.addColorStop(0, 'rgba(0,0,0,0)'); a.addColorStop(1, '#000'); km.fillStyle = a; km.fillRect(...r); };
      if (e.l) gr(e.l, 0, e.l - d, 0, [0, 0, e.l, c.height]);
      if (e.r) gr(e.l + W, 0, e.l + W + d, 0, [e.l + W, 0, e.r, c.height]);
      if (e.t) gr(0, e.t, 0, e.t - d, [0, 0, c.width, e.t]);
      if (e.b) gr(0, e.t + H, 0, e.t + H + d, [0, e.t + H, c.width, e.b]);
      k.globalCompositeOperation = 'destination-in'; k.drawImage(mk, 0, 0);
      g.drawImage(b, 0, 0);
    }
    return c.toDataURL('image/jpeg', 0.95);
  }, [uri, ext, caixa]);
}

// Checagem real, no DOM já renderizado.
async function medirEncaixe(pagina) {
  return pagina.evaluate(() => {
    const arred = (n) => Math.round(n * 10) / 10;
    const slots = Array.from(document.querySelectorAll('.janela')).map((j) => {
      const r = j.getBoundingClientRect();
      const i = j.querySelector('img').getBoundingClientRect();
      const [a, b, c, d] = j.dataset.caixa.split(',').map(Number);
      const cx = { l: i.left + a * i.width, t: i.top + b * i.height, r: i.left + c * i.width, b: i.top + d * i.height };
      const cobre = i.left <= r.left + 0.5 && i.top <= r.top + 0.5 && i.right >= r.right - 0.5 && i.bottom >= r.bottom - 0.5;
      const folga = { esq: arred(((cx.l - r.left) / r.width) * 100), dir: arred(((r.right - cx.r) / r.width) * 100), topo: arred(((cx.t - r.top) / r.height) * 100), base: arred(((r.bottom - cx.b) / r.height) * 100) };
      const desvio = { x: arred((((cx.l + cx.r) / 2 - (r.left + r.right) / 2) / r.width) * 100), y: arred((((cx.t + cx.b) / 2 - (r.top + r.bottom) / 2) / r.height) * 100) };
      // nada de enfeite/texto por cima da peça (laço, guirlanda, faixa...)
      const porCima = Array.from(document.querySelectorAll('.enfeite, .faixa, .apoio, .cartao, .lente, .chip-logo, .etq-topo, .num-3d, .fita'))
        .filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left < cx.r && q.right > cx.l && q.top < cx.b && q.bottom > cx.t; })
        .map((e) => e.className.baseVal || e.className);
      let redondo = true;
      if (j.dataset.redondo) { // quadro redondo: o meio de cada lado da caixa precisa cair dentro do círculo
        const R = r.width / 2; const ox = r.left + R; const oy = r.top + R;
        const mx = (cx.l + cx.r) / 2; const my = (cx.t + cx.b) / 2;
        redondo = [[cx.l, my], [cx.r, my], [mx, cx.t], [mx, cx.b]].every(([x, y]) => Math.hypot(x - ox, y - oy) < R * 0.96);
      }
      const minimo = Math.min(...Object.values(folga));
      const ok = cobre && minimo >= 3 && Math.abs(desvio.x) <= 6 && Math.abs(desvio.y) <= 6 && porCima.length === 0 && redondo;
      return { foto: j.dataset.foto, tipo: j.dataset.cena ? 'cena' : 'peça', fundoProlongado: !!j.dataset.ext, quadro: `${Math.round(r.width)}x${Math.round(r.height)}`, cobreTudo: cobre, folgaPct: folga, desvioCentroPct: desvio, porCima, ok };
    });
    const lupas = Array.from(document.querySelectorAll('.lente-foto')).map((l) => {
      const r = l.getBoundingClientRect(); const [bw, bh] = getComputedStyle(l).backgroundSize.split(' ').map(parseFloat);
      const cobre = bw >= r.width && bh >= r.height;
      return { foto: l.dataset.foto, tipo: 'lupa', cobreTudo: cobre, ok: cobre };
    });
    // Regra "nada de texto solto": todo texto precisa de um apoio.
    const APOIO = '.apoio, .cartao, .painel, .faixa, .etq-topo, .fita, .botao, .num-3d, .numero-foil, .plaqueta, .chip-logo';
    const soltos = Array.from(document.querySelectorAll('body h1, body h2, body p, body span, body div'))
      .filter((e) => Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) && !e.closest(APOIO))
      .map((e) => e.textContent.trim().slice(0, 50));
    return { slots: [...slots, ...lupas], soltos };
  });
}

module.exports = { caixaDa, enquadrar, estenderFoto, medirEncaixe };
