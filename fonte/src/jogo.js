// Fase de teste do jogo do fliperama: prova de conceito jogável dentro do slide.
// Corrida automática, dois comandos (pular e rebater), 30 segundos, sem vidas e sem inimigos.
import Q from './jogo-atlas.json';

const W = 1344, H = 752;                      // tela lógica, a mesma proporção da simulação do slide
const CHAO = 700, VEL = 300, G = 2600, PULO = -1120, DUR = 30, XJOG = 300;
const ESC = { tenista: 0.8, alvo: 0.75, ouro: 0.6, trofeu: 0.6, bola: 0.42, toldo: 0.62 };
const LARG_TOLDO = Q.toldo_v[2] * ESC.toldo, RAIO_ALVO = 65;
const PONTOS = { ouro: 50, trofeu: 300, poste: 100, balao_v: 200, balao_d: 200 };

// x no mundo (a fase tem VEL × DUR = 9000 px). Toldo: y é o tampo. Alvo de poste: y é a base. Balão: y é o centro do alvo.
const FASE = [
  ['ouro', 800, 640], ['ouro', 900, 640], ['ouro', 1000, 640],
  ['ouro', 1350, 520], ['ouro', 1440, 450], ['ouro', 1530, 520],
  ['alvo', 2050, 700, 'poste'],
  ['toldo', 2500, 490, 'v'], ['ouro', 2560, 430], ['trofeu', 2655, 420], ['ouro', 2750, 430],
  ['alvo', 3250, 330, 'balao_v'],
  ['ouro', 3600, 640], ['ouro', 3700, 640], ['alvo', 4000, 700, 'poste'],
  ['toldo', 4350, 490, 'a'], ['ouro', 4440, 430], ['ouro', 4540, 430],
  ['toldo', 4700, 290, 'v'], ['trofeu', 4860, 220],
  ['alvo', 5300, 200, 'balao_d'],
  ['ouro', 5800, 640], ['ouro', 5900, 640], ['ouro', 6000, 640],
  ['alvo', 6350, 700, 'poste'],
  ['toldo', 6700, 490, 'a'], ['ouro', 6760, 430], ['ouro', 6855, 430], ['alvo', 6965, 490, 'poste'],
  ['alvo', 7500, 330, 'balao_v'], ['alvo', 7850, 320, 'balao_d'],
  ['toldo', 8150, 490, 'v'], ['ouro', 8210, 430], ['trofeu', 8305, 420], ['ouro', 8400, 430],
  ['alvo', 8750, 700, 'poste'],
];

const carrega = url => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
const dobra = img => {                        // [imagem | imagem espelhada]: repete sem emenda aparente
  const c = document.createElement('canvas'); c.width = img.width * 2; c.height = img.height; const x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(img, 0, 0); return c;
};
const milhar = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function montaJogo({ aoAbrir, aoFechar } = {}) {
  const secao = document.getElementById('jogo-fliperama'), abre = document.getElementById('abre-jogo');
  if (!secao || !abre) return;
  const caixa = document.createElement('div'); caixa.id = 'jogo-demo'; caixa.hidden = true; caixa.dataset.estado = 'fechado';
  caixa.innerHTML = `
    <canvas width="${W}" height="${H}" tabindex="-1" aria-label="Fase de teste do jogo do fliperama"></canvas>
    <div class="jd-topo"><button type="button" class="jd-som" aria-pressed="true">Som ligado</button><button type="button" class="jd-fecha">Fechar</button></div>
    <div class="jd-painel jd-inicio">
      <p class="num">Fliperama · prova de conceito</p>
      <h3>Copacabana, fase de teste</h3>
      <p class="jd-texto">O tenista corre sozinho. Você pula para pegar bolas douradas e troféus e rebate para acertar os alvos. A fase dura 30 segundos.</p>
      <ul class="jd-teclas"><li><b>Pular</b><span>Espaço ou ↑. No toque, lado esquerdo da tela.</span></li><li><b>Rebater</b><span>X ou →. No toque, lado direito da tela.</span></li><li><b>Sair</b><span>Esc.</span></li></ul>
      <p class="jd-nota">Arte, pontuação e comandos são provisórios.</p>
      <button type="button" class="jd-botao jd-comeca" disabled>Carregando</button>
    </div>
    <div class="jd-painel jd-fim" hidden>
      <p class="num">Fim da fase</p>
      <h3><span class="jd-total">0</span> pontos</h3>
      <ul class="jd-teclas"><li><b>Alvos</b><span class="jd-r-alvos"></span></li><li><b>Bolas douradas</b><span class="jd-r-ouro"></span></li><li><b>Troféus</b><span class="jd-r-trofeus"></span></li><li><b>Máximo da fase</b><span class="jd-r-max"></span></li></ul>
      <div class="jd-acoes"><button type="button" class="jd-botao jd-denovo">Jogar de novo</button><button type="button" class="jd-botao jd-volta vazio">Voltar à apresentação</button></div>
    </div>`;
  secao.appendChild(caixa);
  const $ = s => caixa.querySelector(s), tela = $('canvas'), ctx = tela.getContext('2d');
  const pInicio = $('.jd-inicio'), pFim = $('.jd-fim'), bComeca = $('.jd-comeca'), bSom = $('.jd-som');

  let img = null, pronto = false, estado = 'fechado', raf = 0, antes = 0, som = true, audio = null;
  let t, jog, bolas, itens, efeitos, placar, segura;

  // ---------- som: bipes curtos, sem arquivos
  const bipe = (f0, f1, dur, tipo = 'square', vol = 0.05, atraso = 0) => {
    if (!som) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain(), i = audio.currentTime + atraso;
      o.type = tipo; o.frequency.setValueAtTime(f0, i); o.frequency.exponentialRampToValueAtTime(f1, i + dur);
      g.gain.setValueAtTime(vol, i); g.gain.exponentialRampToValueAtTime(0.0001, i + dur);
      o.connect(g); g.connect(audio.destination); o.start(i); o.stop(i + dur + 0.02);
    } catch (e) { /* sem áudio, o jogo segue */ }
  };
  const SONS = {
    pulo: () => bipe(300, 620, 0.16), bate: () => bipe(180, 90, 0.07, 'triangle', 0.09),
    ouro: () => { bipe(988, 988, 0.06); bipe(1319, 1319, 0.12, 'square', 0.05, 0.06); },
    alvo: () => { bipe(660, 660, 0.07); bipe(880, 880, 0.07, 'square', 0.05, 0.07); bipe(1175, 1175, 0.14, 'square', 0.05, 0.14); },
    trofeu: () => [523, 659, 784, 1047].forEach((f, i) => bipe(f, f, 0.11, 'square', 0.05, i * 0.08)),
    fim: () => [392, 523, 659, 784].forEach((f, i) => bipe(f, f, 0.22, 'triangle', 0.07, i * 0.13)),
  };

  // ---------- desenho
  const des = (n, x, y, s = 1) => { const q = Q[n]; ctx.drawImage(img.atlas, q[0], q[1], q[2], q[3], Math.round(x - q[4] * s), Math.round(y - q[5] * s), q[2] * s, q[3] * s); };
  const larguraTexto = (txt, cor, s) => { let w = 0; for (const ch of txt) w += (Q[`n${cor}_${ch}`][2] - 10) * s; return w; };
  const escreve = (txt, x, y, cor = 'b', s = 0.6, alinha = 'esq') => {
    if (alinha !== 'esq') x -= larguraTexto(txt, cor, s) * (alinha === 'dir' ? 1 : 0.5);
    for (const ch of txt) { const q = Q[`n${cor}_${ch}`]; ctx.drawImage(img.atlas, q[0], q[1], q[2], q[3], Math.round(x), Math.round(y), q[2] * s, q[3] * s); x += (q[2] - 10) * s; }
  };
  const camada = (c, desloca, y, h) => { const larg = c.width, x = -(((desloca % larg) + larg) % larg); ctx.drawImage(c, x, y, larg, h); if (x + larg < W) ctx.drawImage(c, x + larg, y, larg, h); };

  function nova() {
    t = 0; segura = false;
    jog = { x: 0, y: CHAO, vy: 0, chao: true, bate: 0, quadro: 0 };
    bolas = []; efeitos = [];
    itens = FASE.map(([tipo, x, y, v]) => ({ tipo, x, y, v, ok: true, fase: Math.random() * 6 }));
    placar = { pontos: 0, mostra: 0, alvos: 0, ouro: 0, trofeus: 0,
      totAlvos: FASE.filter(f => f[0] === 'alvo').length, totOuro: FASE.filter(f => f[0] === 'ouro').length, totTrofeus: FASE.filter(f => f[0] === 'trofeu').length };
  }
  const soma = (n, x, y) => { placar.pontos += n; efeitos.push({ tipo: 'texto', txt: '+' + n, x, y, t: 0 }); caixa.dataset.pontos = placar.pontos; };

  const pula = () => { if (estado !== 'jogando') return; segura = true; if (jog.chao) { jog.vy = PULO; jog.chao = false; SONS.pulo(); } };
  const solta = () => { segura = false; if (jog && jog.vy < -420) jog.vy = -420; };            // soltar cedo encurta o pulo
  const rebate = () => { if (estado !== 'jogando' || jog.bate > 0.12) return; jog.bate = 0.3; jog.lancou = false; SONS.bate(); };

  function passo(dt) {
    t += dt; jog.x += VEL * dt; jog.quadro += dt * 10;
    // pulo e queda, com pouso no chão ou no tampo de um toldo
    const yAntes = jog.y; jog.vy += G * dt; jog.y += jog.vy * dt;
    let piso = CHAO;
    for (const it of itens) if (it.tipo === 'toldo' && jog.x > it.x - 14 && jog.x < it.x + LARG_TOLDO + 14 && yAntes <= it.y + 1 && jog.vy >= 0) piso = Math.min(piso, it.y);
    if (jog.y >= piso) { jog.y = piso; jog.vy = 0; if (!jog.chao && segura) segura = false; jog.chao = true; } else jog.chao = false;
    // rebatida: a bola sai quando a raquete passa à frente
    if (jog.bate > 0) { jog.bate -= dt; if (!jog.lancou && jog.bate <= 0.24) { jog.lancou = true; bolas.push({ x: jog.x + 62, y: jog.y - 95, vx: 900, vy: -180, t: 0, gira: 0 }); } }
    for (const b of bolas) { b.t += dt; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.gira += dt * 14; }
    // acertos
    for (const it of itens) {
      if (!it.ok) continue;
      if (it.tipo === 'alvo') {
        const cy = it.v === 'poste' ? it.y - (Q.alvo_poste[3] - Q.alvo_poste[5]) * ESC.alvo : it.y;
        for (const b of bolas) if (!b.fim && Math.hypot(b.x - it.x, b.y - cy) < RAIO_ALVO) { b.fim = true; it.ok = false; placar.alvos++; soma(PONTOS[it.v], it.x, cy - 70); efeitos.push({ tipo: 'impacto', x: it.x, y: cy, t: 0 }); SONS.alvo(); break; }
      } else if (it.tipo === 'ouro' || it.tipo === 'trofeu') {
        if (Math.abs(jog.x - it.x) < 52 && it.y > jog.y - 150 && it.y < jog.y + 14) {
          it.ok = false; if (it.tipo === 'ouro') { placar.ouro++; SONS.ouro(); } else { placar.trofeus++; SONS.trofeu(); }
          soma(PONTOS[it.tipo], it.x, it.y - 46); efeitos.push({ tipo: 'brilho', x: it.x, y: it.y, t: 0 });
        }
      }
    }
    bolas = bolas.filter(b => !b.fim && b.t < 1.5 && b.y < CHAO + 20);
    for (const e of efeitos) e.t += dt; efeitos = efeitos.filter(e => e.t < (e.tipo === 'texto' ? 0.8 : 0.32));
    placar.mostra += (placar.pontos - placar.mostra) * Math.min(1, dt * 12); if (placar.pontos - placar.mostra < 1) placar.mostra = placar.pontos;
    if (t >= DUR) termina();
  }

  function desenha() {
    const cam = jog.x - XJOG;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.fundo, -Math.round(Math.min(img.fundo.width - W, Math.max(0, cam * 0.045))), -40);          // panorama largo, sem repetição
    camada(img.praia, cam * 0.42, 660 - 576, 576); camada(img.chao, cam, 644, 108);
    for (const it of itens) {
      const x = it.x - cam; if (x < -400 || x > W + 200) continue;
      if (it.tipo === 'toldo') des(it.v === 'v' ? 'toldo_v' : 'toldo_a', x, it.y, ESC.toldo);
    }
    for (const it of itens) {
      const x = it.x - cam; if (!it.ok || x < -200 || x > W + 200) continue;
      const boia = Math.sin(t * 3.2 + it.fase) * 5;
      if (it.tipo === 'alvo') { if (it.v === 'poste') des('alvo_poste', x, it.y - (Q.alvo_poste[3] - Q.alvo_poste[5]) * ESC.alvo, ESC.alvo); else des('alvo_' + it.v, x, it.y + boia, ESC.alvo); }
      else if (it.tipo === 'ouro') des('bola_ouro', x, it.y + boia, ESC.ouro);
      else if (it.tipo === 'trofeu') des('trofeu', x, it.y + boia, ESC.trofeu);
    }
    // sombra e tenista
    const alt = CHAO - jog.y, sombraNoChao = !itens.some(it => it.tipo === 'toldo' && jog.x > it.x - 14 && jog.x < it.x + LARG_TOLDO + 14 && jog.y <= it.y + 1);
    if (sombraNoChao) { ctx.fillStyle = `rgba(0,0,0,${0.22 * Math.max(0.25, 1 - alt / 420)})`; ctx.beginPath(); ctx.ellipse(XJOG, CHAO + 4, 46 * Math.max(0.45, 1 - alt / 520), 9, 0, 0, 6.3); ctx.fill(); }
    const pose = jog.bate > 0 ? (jog.bate > 0.24 ? 'arma' : 'bate') : !jog.chao ? (jog.vy < 0 ? 'sobe' : 'cai') : 'corre' + (Math.floor(Math.max(0, jog.quadro)) % 4);
    des(pose, XJOG, jog.y + 2, ESC.tenista);
    for (const b of bolas) { ctx.save(); ctx.translate(b.x - cam, b.y); ctx.rotate(b.gira); des('bola', 0, 0, ESC.bola); ctx.restore(); }
    for (const e of efeitos) {
      const x = e.x - cam;
      if (e.tipo === 'impacto') { ctx.globalAlpha = 1 - e.t / 0.32; des('impacto', x, e.y, 0.6 + e.t * 2.2); ctx.globalAlpha = 1; }
      else if (e.tipo === 'brilho') { ctx.globalAlpha = 1 - e.t / 0.32; des('brilho', x, e.y, 0.8 + e.t * 3); ctx.globalAlpha = 1; }
      else { ctx.globalAlpha = Math.min(1, (0.8 - e.t) * 4); escreve(e.txt, x, e.y - e.t * 70, 'a', 0.5, 'meio'); ctx.globalAlpha = 1; }
    }
    // placar
    const g = ctx.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, 'rgba(10,10,10,.6)'); g.addColorStop(0.62, 'rgba(10,10,10,.3)'); g.addColorStop(1, 'rgba(10,10,10,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 96);
    des('r_pontos', 28, 10, 0.62); escreve(milhar(placar.mostra), 26, 30, 'a', 0.62);
    const resta = Math.max(0, Math.ceil(DUR - t)), rel = '0:' + String(resta).padStart(2, '0');
    des('r_tempo', W - 28 - Q.r_tempo[2] * 0.62, 10, 0.62); escreve(rel, W - 26, 30, resta <= 5 ? 'a' : 'b', 0.62, 'dir');
    des('r_fase', W / 2 - Q.r_fase[2] * 0.3, 16, 0.6);
  }

  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    const dt = Math.max(0, Math.min(0.05, (agora - antes) / 1000 || 0)); antes = agora;        // o relógio do quadro pode vir um pouco atrás do performance.now()
    if (estado === 'jogando') { let r = dt; while (r > 0.0001 && estado === 'jogando') { const p = Math.min(r, 1 / 120); passo(p); r -= p; } }
    else if (estado === 'inicio') { jog.quadro += dt * 10; }
    if (pronto) desenha();
  }

  function comeca() { if (!pronto) return; nova(); estado = 'jogando'; caixa.dataset.estado = estado; caixa.dataset.pontos = 0; pInicio.hidden = true; pFim.hidden = true; tela.focus({ preventScroll: true }); }
  function termina() {
    estado = 'fim'; caixa.dataset.estado = estado; placar.mostra = placar.pontos; SONS.fim();
    $('.jd-total').textContent = milhar(placar.pontos);
    $('.jd-r-alvos').textContent = `${placar.alvos} de ${placar.totAlvos}`; $('.jd-r-ouro').textContent = `${placar.ouro} de ${placar.totOuro}`; $('.jd-r-trofeus').textContent = `${placar.trofeus} de ${placar.totTrofeus}`;
    $('.jd-r-max').textContent = milhar(FASE.reduce((n, f) => n + (PONTOS[f[0] === 'alvo' ? f[3] : f[0]] || 0), 0)) + ' pontos';
    pFim.hidden = false; $('.jd-denovo').focus({ preventScroll: true });
  }

  async function abreJogo() {
    caixa.hidden = false; document.body.classList.add('jogando'); estado = 'inicio'; caixa.dataset.estado = estado; pInicio.hidden = false; pFim.hidden = true; nova();
    aoAbrir && aoAbrir();
    if (!img) {
      try {
        const [fundo, praia, chao, atlas] = await Promise.all(['img/jogo/fundo.jpg?v=2', 'img/jogo/praia.webp?v=2', 'img/jogo/chao.jpg?v=2', 'img/jogo/atlas.webp?v=2'].map(carrega));
        img = { fundo, praia: dobra(praia), chao: dobra(chao), atlas };
      } catch (e) { bComeca.textContent = 'Não foi possível carregar o jogo'; return; }
    }
    pronto = true; bComeca.disabled = false; bComeca.textContent = 'Começar'; bComeca.focus({ preventScroll: true });
    cancelAnimationFrame(raf); antes = performance.now(); raf = requestAnimationFrame(quadro);
  }
  function fechaJogo() {
    if (estado === 'fechado') return;
    cancelAnimationFrame(raf); estado = 'fechado'; caixa.dataset.estado = estado; caixa.hidden = true; document.body.classList.remove('jogando');
    aoFechar && aoFechar(); abre.focus({ preventScroll: true });
  }

  // ---------- comandos. Com o jogo aberto, as teclas não chegam à navegação da apresentação
  const TECLAS_PULO = [' ', 'ArrowUp', 'w', 'W'], TECLAS_BATE = ['x', 'X', 'ArrowRight', 'd', 'D'], PRESAS = ['ArrowLeft', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
  addEventListener('keydown', ev => {
    if (estado === 'fechado') return;
    const noBotao = ev.target.closest && ev.target.closest('button');
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); fechaJogo(); return; }
    if (estado === 'jogando') {
      if (TECLAS_PULO.includes(ev.key)) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) pula(); return; }
      if (TECLAS_BATE.includes(ev.key)) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) rebate(); return; }
    } else if ((ev.key === 'Enter' || ev.key === ' ') && !noBotao) { ev.preventDefault(); ev.stopImmediatePropagation(); comeca(); return; }
    if (TECLAS_PULO.includes(ev.key) || TECLAS_BATE.includes(ev.key) || PRESAS.includes(ev.key)) { ev.stopImmediatePropagation(); if (!noBotao || ev.key !== ' ') ev.preventDefault(); }
  }, true);
  addEventListener('keyup', ev => { if (estado === 'jogando' && TECLAS_PULO.includes(ev.key)) solta(); }, true);
  tela.addEventListener('pointerdown', ev => {
    if (estado !== 'jogando') return; ev.preventDefault();
    const r = tela.getBoundingClientRect(); if (ev.clientX - r.left < r.width / 2) pula(); else rebate();
  });
  tela.addEventListener('pointerup', () => solta()); tela.addEventListener('pointercancel', () => solta());
  caixa.addEventListener('wheel', ev => { ev.preventDefault(); ev.stopPropagation(); }, { passive: false });
  caixa.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
  abre.addEventListener('click', abreJogo); bComeca.addEventListener('click', comeca);
  $('.jd-denovo').addEventListener('click', comeca); $('.jd-volta').addEventListener('click', fechaJogo); $('.jd-fecha').addEventListener('click', fechaJogo);
  bSom.addEventListener('click', () => { som = !som; bSom.setAttribute('aria-pressed', som); bSom.textContent = som ? 'Som ligado' : 'Som desligado'; });
  document.addEventListener('visibilitychange', () => { antes = performance.now(); });
  return { fecha: fechaJogo, aberto: () => estado !== 'fechado', leitura: () => ({ estado, t, x: jog ? jog.x : 0, y: jog ? jog.y : 0, ...placar }) };
}
