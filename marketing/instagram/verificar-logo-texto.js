#!/usr/bin/env node
// ============================================================
// Verificação automática "logo × texto" (pedido explícito do Fabrício,
// 2026-12-04, modo autônomo, Parte 1): mede o retângulo real (bounding
// box), já renderizado no Chromium, de cada bloco de texto visível e de
// cada badge/medalhão da logo, e confirma que NÃO se sobrepõem. Usado
// tanto pelos stories quanto pelos posts novos desta rodada.
//
// Achado real (causa da leva anterior): gerar-stories-dezembro.js
// colocava o badge da logo (via P.marcaDaguaHtml(...,true), que embute
// "position:absolute;right:72px;bottom:72px") DENTRO de outra div já
// position:absolute (ex.: o bloco de texto do gancho) — o badge não
// ancora no canto da TELA como parece à primeira vista, ancora no canto
// daquele bloco de texto, caindo em cima das últimas linhas. A correção
// (ver gerar-stories-dezembro.js) parou de aninhar o badge dentro de
// outra div posicionada: ele agora é sempre um irmão de nível solto no
// <body>, com left/top explícitos em pixels da tela inteira.
// ============================================================

// Seletores: qualquer coisa que SEJA (ou contenha só) a arte da logo —
// nunca a marca d'água de fundo (.marca-dagua solto, sem chip, é o
// padrão tiled/baixa opacidade do site, intencional atrás do texto).
const SELETOR_LOGO = '.badge-logo-claro, .badge-logo-escuro, .medalhao-assinatura, .rosto-escuro, .rosto-anasor, .chip-logo-escuro, .chip, .chip-logo, .marca-dagua-chip';
// Texto: elementos "folha" (sem filho-elemento que já carregue o mesmo
// texto) com conteúdo visível — evita contar a <div> embrulho 2x.
const SELETOR_TEXTO = 'h1, h2, h3, p, span, .eyebrow, .sub, .legenda, .pergunta, .rotulo';

const FUNCAO_MEDIR = ([seletorLogo, seletorTexto]) => {
  function folhaComTexto(el) {
    const texto = (el.textContent || '').trim();
    if (!texto) return false;
    const filhoComTexto = Array.from(el.children).some((c) => (c.textContent || '').trim().length > 0);
    return !filhoComTexto;
  }
  function visivel(el) {
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.05;
  }
  function intersecta(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
  const logos = Array.from(document.querySelectorAll(seletorLogo))
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 4 && r.height > 4);
  const textos = Array.from(document.querySelectorAll(seletorTexto))
    .filter((el) => folhaComTexto(el) && visivel(el))
    .map((el) => ({ texto: el.textContent.trim().slice(0, 48), rect: el.getBoundingClientRect() }))
    .filter((o) => o.rect.width > 0 && o.rect.height > 0);

  const colisoes = [];
  for (const logoRect of logos) {
    for (const t of textos) {
      if (intersecta(logoRect, t.rect)) {
        colisoes.push({
          texto: t.texto,
          logo: { x: Math.round(logoRect.left), y: Math.round(logoRect.top), w: Math.round(logoRect.width), h: Math.round(logoRect.height) },
          textoRect: { x: Math.round(t.rect.left), y: Math.round(t.rect.top), w: Math.round(t.rect.width), h: Math.round(t.rect.height) },
        });
      }
    }
  }

  // Centralização: título/eyebrow/sub/legenda/pergunta/rótulo devem ter
  // centro-x em 540 ±6px (tolerância um pouco maior que os 4px pedidos,
  // pra não acusar falso-positivo por 1px de subpixel do navegador).
  const centralizaveis = Array.from(document.querySelectorAll('.titulo, .eyebrow, .sub, .legenda, .pergunta, .rotulo'))
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0);
  const desalinhados = centralizaveis
    .map((r) => Math.round((r.left + r.right) / 2))
    .filter((centroX) => Math.abs(centroX - 540) > 6);

  return { colisoes, desalinhados };
};

async function medirPagina(pagina) {
  return pagina.evaluate(FUNCAO_MEDIR, [SELETOR_LOGO, SELETOR_TEXTO]);
}

// Reduz a fonte de QUALQUER elemento id="titulo" até caber em
// data-max-linhas linhas (padrão 2) — mesma receita de P.renderizar
// (gerar-posts.js), só generalizada pra rodar em toda página, não só na
// capa de peça: os títulos dos stories/posts desta rodada também
// precisam desse amortecedor (texto variável por sequência).
async function encolherTitulo(pagina) {
  await pagina.evaluate(async () => {
    await document.fonts.ready;
    const t = document.getElementById('titulo');
    if (!t) return;
    const maxLinhas = Number(t.dataset.maxLinhas) || 2;
    let tamanho = parseFloat(getComputedStyle(t).fontSize);
    const alturaLinhaLida = parseFloat(getComputedStyle(t).lineHeight);
    // "normal" (sem line-height explícito no CSS) não converte em px —
    // 1.1 é a mesma proporção-fallback usada nos títulos desta rodada.
    const proporcaoLinha = Number.isFinite(alturaLinhaLida) ? alturaLinhaLida / tamanho : 1.1;
    t.style.maxHeight = `${tamanho * proporcaoLinha * maxLinhas + 4}px`;
    t.style.overflow = 'hidden';
    while (t.scrollHeight > t.clientHeight + 2 && tamanho > 28) {
      tamanho -= 2;
      t.style.fontSize = `${tamanho}px`;
      t.style.maxHeight = `${tamanho * proporcaoLinha * maxLinhas + 4}px`;
    }
  });
}

// Wrapper de renderização que mede ANTES do screenshot (mesmos passos de
// P.renderizar — setViewportSize/setContent/fonts.ready — + o encolhe-
// título + a medição).
async function renderizarVerificado(pagina, html, arquivo, largura, altura) {
  await pagina.setViewportSize({ width: largura, height: altura });
  await pagina.setContent(html, { waitUntil: 'networkidle' });
  await encolherTitulo(pagina);
  const medicao = await medirPagina(pagina);
  const png = await pagina.screenshot({ clip: { x: 0, y: 0, width: largura, height: altura } });
  await gravarComRetentativa(arquivo, png);
  return medicao;
}

// E:\projetos\site-mae sincroniza com o Google Drive: o cliente do Drive
// às vezes segura o PNG antigo aberto por um instante (achado real
// 2026-12-06: "UNKNOWN: unknown error, open ....png", errno -4094) e a
// gravação direta pelo Playwright derrubava o lote inteiro. Agora o
// screenshot vem em memória e a gravação tenta de novo algumas vezes.
async function gravarComRetentativa(arquivo, conteudo, tentativas = 8) {
  const fs = require('fs');
  for (let i = 1; ; i += 1) {
    try { fs.writeFileSync(arquivo, conteudo); return; } catch (erro) {
      if (i >= tentativas) throw erro;
      await new Promise((r) => setTimeout(r, 400 * i));
    }
  }
}

module.exports = { medirPagina, renderizarVerificado, gravarComRetentativa, SELETOR_LOGO, SELETOR_TEXTO };
