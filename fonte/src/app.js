import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { AREAS, GERAL, QUADROS, FASES, RENDERS, LINHAS, IG } from './dados.js';
import { montaJogo } from './jogo.js';
import { PAREDES, montaParede } from './paredes.js';
import { MAPA } from './mapa.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => t * t * (3 - 2 * t);
const saida = t => 1 - Math.pow(1 - t, 3);
const meio = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ palco 16:9 */
// A apresentação inteira é desenhada em 1440 × 810 e escalada para caber na janela, com faixas pretas no que sobrar.
const palco = $('#palco'), LW = 1440, LH = 810; let escala = 1;
function ajustaPalco() { escala = Math.min(innerWidth / LW, innerHeight / LH); palco.style.setProperty('--s', escala.toFixed(5)); }
ajustaPalco(); addEventListener('resize', ajustaPalco);

/* ------------------------------------------------------------------ senha */
function sha256(texto) {
  const K = []; let n = 2, i = 0;
  const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
  while (i < 64) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) K[i++] = frac(Math.cbrt(n)); n++; }
  const H = []; n = 2; i = 0;
  while (i < 8) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) H[i++] = frac(Math.sqrt(n)); n++; }
  const b = [...new TextEncoder().encode(texto)]; const bits = b.length * 8; b.push(0x80);
  while (b.length % 64 !== 56) b.push(0);
  for (let s = 56; s >= 0; s -= 8) b.push(s >= 32 ? 0 : (bits >>> s) & 255);
  const r = (x, k) => (x >>> k) | (x << (32 - k)); const w = new Array(64);
  for (let o = 0; o < b.length; o += 64) {
    for (let t = 0; t < 16; t++) w[t] = (b[o + 4 * t] << 24) | (b[o + 4 * t + 1] << 16) | (b[o + 4 * t + 2] << 8) | b[o + 4 * t + 3];
    for (let t = 16; t < 64; t++) { const a = w[t - 15], c = w[t - 2]; w[t] = (w[t - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[t - 7] + (r(c, 17) ^ r(c, 19) ^ (c >>> 10))) | 0; }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const CHAVE = 'hastro-rioopen';
function portao(aoAbrir) {
  const gate = $('#gate'); let aberto = false;
  try { aberto = sessionStorage.getItem(CHAVE) === __HASH__; } catch (e) { /* sem armazenamento */ }
  const abre = () => { gate.classList.add('aberto'); gate.setAttribute('aria-hidden', 'true'); setTimeout(() => gate.remove(), 800); aoAbrir(); };
  if (aberto) { abre(); return; }
  $('#gate-form').addEventListener('submit', ev => {
    ev.preventDefault();
    const h = sha256($('#senha').value.trim().toLowerCase());
    if (h === __HASH__) { try { sessionStorage.setItem(CHAVE, h); } catch (e) { /* segue */ } abre(); } else { $('#erro').textContent = 'Senha incorreta. Confira com a Hastro.'; $('#senha').select(); }
  });
}

/* ------------------------------------------------------------------ estado compartilhado */
const estado = { opcao: 'garra', area: 'skee', p: 0, atual: 0, animando: false };
const ouvintes = [];
function defineOpcao(o) {
  estado.opcao = o;
  $$('[data-troca] button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.opcao === o)));
  ouvintes.forEach(f => f());
}
function dadosArea(id) {
  const a = id === 'geral' ? GERAL : AREAS.find(x => x.id === id);
  return a.variante ? { ...a, ...a.variante[estado.opcao] } : a;
}

/* ------------------------------------------------------------------ trilho */
const deck = $('#deck'); const paineis = $$('.painel'); const N = paineis.length;
const ehPasso = p => p.classList.contains('passo') && !p.classList.contains('ig') && !p.classList.contains('x');
const ehPassoIG = p => p.classList.contains('passo') && p.classList.contains('ig') && !p.classList.contains('x');
const iPrimeiroPasso = paineis.findIndex(ehPasso);
const iVisor = paineis.findIndex(p => p.id === 'explorar');
const nPassos = paineis.filter(ehPasso).length;
const iPrimeiroIG = paineis.findIndex(ehPassoIG), nPassosIG = paineis.filter(ehPassoIG).length;

function montaTrilho() {
  const trilha = $('#trilha');
  // prévia de cada painel ao passar o mouse na bolinha: recorte de uma folha de miniaturas (img/miniaturas.jpg, gerada por fonte/miniaturas.py)
  const previa = document.createElement('div'); previa.id = 'previa'; previa.setAttribute('aria-hidden', 'true'); previa.innerHTML = '<i></i><span></span>'; $('#base').appendChild(previa);
  const MC = 8, MW = 240, MH = 135;
  const mostraPrevia = (b, i) => {
    const im = previa.firstChild, base = $('#base'), x = b.offsetLeft + b.offsetWidth / 2;
    im.style.backgroundImage = 'url(img/miniaturas.jpg)'; im.style.backgroundPosition = `${-(i % MC) * MW}px ${-Math.floor(i / MC) * MH}px`;
    previa.lastChild.textContent = `${String(i + 1).padStart(2, '0')} · ${paineis[i].dataset.secao}`;
    previa.style.left = Math.max(MW / 2 + 9, Math.min(base.clientWidth - MW / 2 - 9, x)) + 'px'; previa.classList.add('visivel');
  };
  const escondePrevia = () => previa.classList.remove('visivel');
  paineis.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Ir para ${p.dataset.secao}`);
    b.addEventListener('click', () => { vaiPara(i); b.blur(); });
    b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') mostraPrevia(b, i); }); b.addEventListener('pointerleave', escondePrevia);
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) mostraPrevia(b, i); }); b.addEventListener('blur', escondePrevia);
    trilha.appendChild(b);
  });
  // índice lateral: lista de todos os painéis, com os atos como cabeçalho
  const lista = $('#indice-lista'), abre = $('#abre-indice'), gaveta = $('#indice');
  const indice = aberto => {
    document.body.classList.toggle('indice-aberto', aberto); abre.setAttribute('aria-expanded', aberto); gaveta.setAttribute('aria-hidden', !aberto);
    if (aberto) { const at = lista.querySelector('.atual'); if (at) lista.scrollTop = at.offsetTop - lista.offsetTop - lista.clientHeight / 2 + at.offsetHeight / 2; $('#fecha-indice').focus({ preventScroll: true }); } else abre.blur();
  };
  paineis.forEach((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('span');
    if (/^ato-\d/.test(p.id)) li.className = 'ato';
    b.type = 'button'; n.textContent = String(i + 1).padStart(2, '0'); b.append(n, p.dataset.secao);
    b.addEventListener('click', () => { indice(false); vaiPara(i); }); li.appendChild(b); lista.appendChild(li);
  });
  abre.addEventListener('click', () => indice(!document.body.classList.contains('indice-aberto')));
  $('#fecha-indice').addEventListener('click', () => indice(false)); $('#indice-fundo').addEventListener('click', () => indice(false));
  $('#antes').addEventListener('click', () => vaiPara(estado.atual - 1));
  $('#depois').addEventListener('click', () => vaiPara(estado.atual + 1));
  addEventListener('keydown', ev => {
    if (document.body.classList.contains('indice-aberto')) { if (ev.key === 'Escape') indice(false); return; }
    if (ev.target.closest('input, textarea') || $('#luz').classList.contains('aberta')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(ev.key)) { ev.preventDefault(); vaiPara(estado.atual + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(ev.key)) { ev.preventDefault(); vaiPara(estado.atual - 1); }
    else if (ev.key === 'Home') vaiPara(0); else if (ev.key === 'End') vaiPara(N - 1);
  });
  let acumulado = 0, ultimo = 0;
  deck.addEventListener('wheel', ev => {
    if (ev.target.closest('#toque')) return;                       // no visor a roda aproxima o 3D
    const rolavel = ev.target.closest('.painel');
    if (rolavel && rolavel.scrollHeight > rolavel.clientHeight + 4 && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) {
      const noTopo = rolavel.scrollTop <= 0 && ev.deltaY < 0, noFim = rolavel.scrollTop + rolavel.clientHeight >= rolavel.scrollHeight - 2 && ev.deltaY > 0;
      if (!noTopo && !noFim) return;
    }
    ev.preventDefault();
    const agora = performance.now(); if (agora - ultimo > 220) acumulado = 0; ultimo = agora;
    acumulado += Math.abs(ev.deltaY) > Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX;
    if (estado.animando || Math.abs(acumulado) < 40) return;
    vaiPara(estado.atual + (acumulado > 0 ? 1 : -1)); acumulado = 0;
  }, { passive: false });
  deck.addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', () => { deck.scrollLeft = estado.atual * deck.clientWidth; aoRolar(); });
  aoRolar();
}
function vaiPara(i) {
  i = clamp(i, 0, N - 1); if (estado.animando) return;
  const de = deck.scrollLeft, para = i * deck.clientWidth; if (Math.abs(de - para) < 2) return;
  if (calmo) { deck.scrollLeft = para; return; }
  estado.animando = true; deck.style.scrollSnapType = 'none';
  const dur = 850 + 140 * Math.min(3, Math.abs(para - de) / deck.clientWidth - 1), t0 = performance.now();
  const passo = agora => {
    const t = clamp((agora - t0) / dur); deck.scrollLeft = de + (para - de) * meio(t);
    if (t < 1) requestAnimationFrame(passo); else { deck.style.scrollSnapType = ''; estado.animando = false; aoRolar(); }
  };
  requestAnimationFrame(passo);
}
// números que contam até o valor na primeira vez em que o painel aparece
function contagem(p) {
  if (calmo) return;
  $$('[data-conta]', p).forEach(el => {
    const fim = +el.dataset.conta, t0 = performance.now() + 450, dur = 1400; el.textContent = '0';
    const f = a => { const t = clamp((a - t0) / dur); el.textContent = String(Math.round(fim * saida(t))); if (t < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
}
const video = $('#capa-video');
function tocaCapa() {
  if (!video) return;
  if (calmo) { const fim = () => { video.currentTime = Math.max(0, video.duration - 0.05); }; if (video.readyState >= 1) fim(); else video.addEventListener('loadedmetadata', fim, { once: true }); return; }
  try { video.currentTime = 0; const r = video.play(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* fica no pôster */ }
}
function aoRolar() {
  estado.p = deck.scrollLeft / Math.max(1, deck.clientWidth);
  const i = clamp(Math.round(estado.p), 0, N - 1);
  if (i !== estado.atual || !paineis[i].classList.contains('visto')) {
    if (i === 0 && estado.atual !== 0) tocaCapa();
    estado.atual = i; const p = paineis[i]; if (!p.classList.contains('visto')) contagem(p); p.classList.add('visto');
    document.body.classList.toggle('tema-escuro', p.dataset.tema === 'escuro');
    $('#secao').textContent = p.dataset.secao;
    $('#conta').textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    $$('#trilha button').forEach((b, k) => { b.classList.toggle('atual', k === i); b.classList.toggle('passou', k < i); });
    $$('#indice-lista button').forEach((b, k) => b.classList.toggle('atual', k === i));
    $('#antes').disabled = i === 0; $('#depois').disabled = i === N - 1;
  }
}

/* ------------------------------------------------------------------ planta */
function montaPlanta() {
  const E = 60, X0 = -8.1, Z0 = -3.15, W = 16.2, Hh = 6.6;
  const X = x => ((x - X0) * E).toFixed(1), Z = z => ((z - Z0) * E).toFixed(1);
  const ret = (x0, x1, z0, z1, attr) => `<rect x="${X(x0)}" y="${Z(z0)}" width="${((x1 - x0) * E).toFixed(1)}" height="${((z1 - z0) * E).toFixed(1)}" ${attr}/>`;
  const lin = (x0, z0, x1, z1, attr) => `<line x1="${X(x0)}" y1="${Z(z0)}" x2="${X(x1)}" y2="${Z(z1)}" ${attr}/>`;
  const svg = $('#svg-planta'); svg.setAttribute('viewBox', `0 0 ${W * E} ${Hh * E}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const desenha = () => {
    const ink = '#0a0a0a', am = '#ffc600', vm = '#dd1d21'; let s = '';
    s += ret(-7.435, 7.435, -2.425, 2.5, 'fill="#f4eee0"');
    s += LINHAS.map(l => lin(l[0], l[1], l[2], l[3], 'stroke="#fff" stroke-width="3.2" stroke-linecap="square"')).join('');
    s += ret(5.16, 7.435, -2.425, 0.9, 'fill="#e9e9e9"');                                                   // depósito
    s += ret(-7.4, -3.98, -2.425, -0.97, `fill="${am}"`) + ret(-7.4, -3.98, -0.9, 0.545, `fill="${am}"`);     // pistas
    for (const zc of [-1.7, 0.18]) for (const [i, xc] of [-7.05, -6.72, -6.3].entries()) s += `<circle cx="${X(xc)}" cy="${Z(zc)}" r="${5 + i * 2.2}" fill="none" stroke="#fff" stroke-width="2.2"/>`;
    s += ret(-7.4, -1.37, -2.425, -2.34, 'fill="#d9c21a"');                                                 // bolas
    s += ret(-1.37, 2.97, -2.425, -2.08, 'fill="#e4dcc6"');                                                 // TVs
    for (let k = 0; k < 4; k++) s += ret(-1.37 + 0.14 + k * 1.085, -1.37 + 0.14 + k * 1.085 + 0.8, -2.36, -2.14, 'fill="#bfb69c"');
    s += ret(2.97, 5.16, -2.425, -2.36, 'fill="#b98b5e"');                                                  // cortiça
    s += ret(-7.409, -6.002, 1.285, 2.036, `fill="${vm}"`);                                                 // pinball
    s += ret(4.33, 5.08, -0.84, -0.17, `fill="${vm}"`) + ret(4.33, 5.08, -0.17, 0.5, `fill="${vm}"`) + lin(4.33, -0.17, 5.08, -0.17, 'stroke="#fff" stroke-width="1.5"');
    s += `<path d="M ${X(5.16)} ${Z(0.9)} L ${X(6.6)} ${Z(0.9)} Q ${X(7.41)} ${Z(0.9)} ${X(7.41)} ${Z(1.65)} L ${X(7.41)} ${Z(2.5)}" fill="none" stroke="${am}" stroke-width="7"/>`;   // parede curva da loja
    s += ret(5.1, 7.435, 1.92, 2.5, `fill="#fff" stroke="${ink}" stroke-width="1.2"`);                       // balcão
    if (estado.opcao === 'garra') s += ret(-0.554, 0.554, 1.036, 2.31, `fill="${am}" stroke="${ink}" stroke-width="1.2"`);
    else s += ret(-0.098, 1.684, 0.433, 1.443, `fill="#d9743a" stroke="${am}" stroke-width="5"`) + lin(0.793, 0.433, 0.793, 1.443, 'stroke="#fff" stroke-width="2"');
    s += lin(-7.42, 0.545, -3.98, 0.545, `stroke="${ink}" stroke-width="1.4" stroke-dasharray="5 4"`);      // rede
    s += lin(-7.4, 0.62, -7.4, 2.37, `stroke="${am}" stroke-width="6"`);                                    // raquetes
    const parede = `stroke="${ink}" stroke-width="5" stroke-linecap="square" fill="none"`;
    s += `<path d="M ${X(-7.435)} ${Z(2.5)} L ${X(-7.435)} ${Z(-2.425)} L ${X(7.435)} ${Z(-2.425)} L ${X(7.435)} ${Z(2.5)}" ${parede}/>`;
    s += lin(5.16, -2.425, 5.16, -1.93, parede) + lin(5.16, -1.11, 5.16, 0.9, parede) + lin(5.16, 0.9, 7.435, 0.9, parede);
    s += `<path d="M ${X(5.16)} ${Z(-1.11)} A ${0.82 * E} ${0.82 * E} 0 0 0 ${X(4.34)} ${Z(-1.93)}" fill="none" stroke="${ink}" stroke-width="1" stroke-dasharray="3 3"/>` + lin(5.16, -1.93, 4.34, -1.93, `stroke="${ink}" stroke-width="1"`);
    s += ret(-0.08, 0.08, 2.32, 2.5, `fill="${ink}"`);                                                      // coluna
    s += lin(-7.435, 2.5, 7.435, 2.5, `stroke="${ink}" stroke-width="1.2" stroke-dasharray="2 5"`);          // projeção da testeira
    const txt = (x, z, t, extra = '') => `<text x="${X(x)}" y="${Z(z)}" font-size="13" fill="${ink}" text-anchor="middle" dominant-baseline="middle" ${extra}>${t}</text>`;
    s += txt(6.3, -0.8, 'Depósito', 'fill-opacity=".6"') + txt(0, 2.86, 'Corredor', 'fill-opacity=".6"');
    s += lin(-7.435, -2.82, 7.435, -2.82, `stroke="${ink}" stroke-width="1"`) + lin(-7.435, -2.9, -7.435, -2.74, `stroke="${ink}" stroke-width="1"`) + lin(7.435, -2.9, 7.435, -2.74, `stroke="${ink}" stroke-width="1"`);
    s += `<rect x="${X(-0.75)}" y="${Z(-2.94)}" width="${1.5 * E}" height="${0.24 * E}" fill="#fff"/>` + txt(0, -2.82, '14,87 m');
    AREAS.forEach((a0, i) => {
      const a = dadosArea(a0.id), [x0, x1, z0, z1] = a.planta, [rx, rz] = a.rotulo;
      s += `<g class="alvo" data-area="${a.id}">` + ret(x0, x1, z0, z1, `class="area${estado.area === a.id ? ' ativa' : ''}" fill="${ink}" fill-opacity="0" stroke="transparent" stroke-width="1.5" tabindex="0" role="button" aria-label="${a.nome}"`);
      s += `<circle cx="${X(rx)}" cy="${Z(rz)}" r="11" fill="${estado.area === a.id ? '#e0070f' : ink}" pointer-events="none"/><text x="${X(rx)}" y="${Z(rz)}" font-size="11" font-weight="500" fill="#fff" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
    });
    svg.innerHTML = s;
    $('#legenda').innerHTML = AREAS.map((a0, i) => { const a = dadosArea(a0.id); return `<button type="button" data-area="${a.id}" aria-pressed="${estado.area === a.id}"><span>${String(i + 1).padStart(2, '0')}</span>${a.nome}</button>`; }).join('');
  };
  const ficha = () => {
    const a = dadosArea(estado.area), i = AREAS.findIndex(x => x.id === estado.area);
    $('#ficha').innerHTML = `<p class="num">${String(i + 1).padStart(2, '0')} de ${String(AREAS.length).padStart(2, '0')}</p><h3>${a.nome}</h3><p class="corpo">${a.texto}</p><p class="medida">${a.medida}</p>`;
  };
  const escolhe = id => { estado.area = id; desenha(); ficha(); };
  svg.addEventListener('click', ev => { const g = ev.target.closest('[data-area]'); if (g) escolhe(g.dataset.area); });
  $('#legenda').addEventListener('click', ev => { const g = ev.target.closest('[data-area]'); if (g) escolhe(g.dataset.area); });
  svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { const g = ev.target.closest('[data-area]'); if (g) { ev.preventDefault(); escolhe(g.dataset.area); } } });
  ouvintes.push(() => { desenha(); ficha(); });
  desenha(); ficha();
}

/* ------------------------------------------------------------------ planta do instagramável */
function montaPlantaIG() {
  const svg = $('#svg-ig'); if (!svg) return;
  const E = 110, X0 = -2.25, Z0 = -1.62, W = 4.8, Hh = 4.1; let atual = IG.itens[0].id;
  const X = x => ((x - X0) * E).toFixed(1), Z = z => ((z - Z0) * E).toFixed(1);
  const ret = (x0, x1, z0, z1, attr) => `<rect x="${X(x0)}" y="${Z(z0)}" width="${((x1 - x0) * E).toFixed(1)}" height="${((z1 - z0) * E).toFixed(1)}" ${attr}/>`;
  const lin = (x0, z0, x1, z1, attr) => `<line x1="${X(x0)}" y1="${Z(z0)}" x2="${X(x1)}" y2="${Z(z1)}" ${attr}/>`;
  svg.setAttribute('viewBox', `0 0 ${W * E} ${Hh * E}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const desenha = () => {
    const ink = '#0a0a0a', am = '#ffc600', saibro = '#c9683a'; let s = '';
    s += ret(-1.649, 1.656, -1.004, 0.996, `fill="${saibro}"`);                                             // base
    s += ret(-1.55, -0.05, 0.996, 1.996, 'fill="#dc9470"');                                                 // rampa
    s += lin(-1.525, 0.996, -1.525, 1.996, 'stroke="#fff" stroke-width="5"') + lin(-0.075, 0.996, -0.075, 1.996, 'stroke="#fff" stroke-width="5"');
    s += `<path d="M ${X(-0.8)} ${Z(1.82)} L ${X(-0.8)} ${Z(1.22)} M ${X(-0.93)} ${Z(1.38)} L ${X(-0.8)} ${Z(1.22)} L ${X(-0.67)} ${Z(1.38)}" fill="none" stroke="#fff" stroke-width="2"/>`;
    s += IG.linhas.map(l => lin(l[0], l[1], l[2], l[3], 'stroke="#fff" stroke-width="3" stroke-linecap="square"')).join('');
    s += ret(-0.301, 2.075, -0.215, -0.08, `fill="${am}" fill-opacity=".35" stroke="${am}" stroke-width="1.6" stroke-dasharray="6 4"`);   // projeção da cabeça da raquete
    s += `<circle cx="${X(1.461)}" cy="${Z(0.313)}" r="${(0.425 * E).toFixed(1)}" fill="${am}" fill-opacity=".3" stroke="${am}" stroke-width="1.6" stroke-dasharray="6 4"/>`;   // projeção da bola
    s += lin(-0.93, -0.103, -0.3, -0.103, `stroke="${ink}" stroke-width="1.2" stroke-dasharray="3 4"`);    // travessa do arco, no alto
    s += ret(-1.43, -0.93, -0.14, -0.066, `fill="${ink}"`) + ret(0.96, 1.44, -0.14, -0.066, `fill="${ink}"`);   // as duas peças da rede
    s += ret(-0.03, 0.285, -0.305, 0.005, `fill="#fff" stroke="${ink}" stroke-width="1.4"`);                 // pé do cabo
    const txt = (x, z, t, extra = '') => `<text x="${X(x)}" y="${Z(z)}" font-size="12" fill="${ink}" text-anchor="middle" dominant-baseline="middle" ${extra}>${t}</text>`;
    s += lin(-1.649, -1.3, 1.656, -1.3, `stroke="${ink}" stroke-width="1"`) + lin(-1.649, -1.37, -1.649, -1.23, `stroke="${ink}" stroke-width="1"`) + lin(1.656, -1.37, 1.656, -1.23, `stroke="${ink}" stroke-width="1"`);
    s += `<rect x="${X(-0.36)}" y="${Z(-1.4)}" width="${0.72 * E}" height="${0.2 * E}" fill="#fff"/>` + txt(0, -1.3, '3,30 m');
    s += lin(-1.95, -1.004, -1.95, 0.996, `stroke="${ink}" stroke-width="1"`) + lin(-2.02, -1.004, -1.88, -1.004, `stroke="${ink}" stroke-width="1"`) + lin(-2.02, 0.996, -1.88, 0.996, `stroke="${ink}" stroke-width="1"`);
    s += `<rect x="${X(-2.05)}" y="${Z(-0.28)}" width="${0.2 * E}" height="${0.56 * E}" fill="#fff"/>` + `<text x="${X(-1.95)}" y="${Z(0)}" font-size="12" fill="${ink}" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 ${X(-1.95)} ${Z(0)})">2,00 m</text>`;
    s += txt(0.9, 2.25, 'Frente, de onde se fotografa', 'fill-opacity=".6"');
    IG.itens.forEach((a, i) => {
      const [x0, x1, z0, z1] = a.planta, [rx, rz] = a.rotulo;
      s += `<g class="alvo" data-area="${a.id}">` + ret(x0, x1, z0, z1, `class="area${atual === a.id ? ' ativa' : ''}" fill="${ink}" fill-opacity="0" stroke="transparent" stroke-width="1.5" tabindex="0" role="button" aria-label="${a.nome}"`);
      s += `<circle cx="${X(rx)}" cy="${Z(rz)}" r="11" fill="${atual === a.id ? '#e0070f' : ink}" pointer-events="none"/><text x="${X(rx)}" y="${Z(rz)}" font-size="11" font-weight="500" fill="#fff" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
    });
    svg.innerHTML = s;
    $('#legenda-ig').innerHTML = IG.itens.map((a, i) => `<button type="button" data-area="${a.id}" aria-pressed="${atual === a.id}"><span>${String(i + 1).padStart(2, '0')}</span>${a.nome}</button>`).join('');
    const a = IG.itens.find(x => x.id === atual), i = IG.itens.indexOf(a);
    $('#ficha-ig').innerHTML = `<p class="num">${String(i + 1).padStart(2, '0')} de ${String(IG.itens.length).padStart(2, '0')}</p><h3>${a.nome}</h3><p class="corpo">${a.texto}</p><p class="medida">${a.medida}</p>`;
  };
  const escolhe = id => { atual = id; desenha(); };
  svg.addEventListener('click', ev => { const g = ev.target.closest('[data-area]'); if (g) escolhe(g.dataset.area); });
  $('#legenda-ig').addEventListener('click', ev => { const g = ev.target.closest('[data-area]'); if (g) escolhe(g.dataset.area); });
  svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { const g = ev.target.closest('[data-area]'); if (g) { ev.preventDefault(); escolhe(g.dataset.area); } } });
  desenha();
}

/* ------------------------------------------------------------------ renders */
function montaRenders() {
  const grade = $('#grade'), luz = $('#luz');
  RENDERS.forEach(([arq, nome]) => {
    const b = document.createElement('button'); b.type = 'button';
    b.innerHTML = `<img src="img/${arq}.jpg" alt="${nome}" loading="lazy"><span>${nome}</span>`;
    b.addEventListener('click', () => { $('img', luz).src = `img/${arq}.jpg`; $('img', luz).alt = nome; $('figcaption', luz).textContent = nome; luz.classList.add('aberta'); luz.setAttribute('aria-hidden', 'false'); });
    grade.appendChild(b);
  });
  const fecha = () => { luz.classList.remove('aberta'); luz.setAttribute('aria-hidden', 'true'); };
  luz.addEventListener('click', ev => { if (ev.target === luz || ev.target.id === 'luz-fechar') fecha(); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape') fecha(); });
}

/* ------------------------------------------------------------------ 3D */
let foca = () => {};
function monta3D() {
  const canvas = $('#gl'), revela = $('#revela');
  revela.style.backgroundImage = 'url(img/render-frontal.jpg)';
  const aviso = document.createElement('div'); aviso.textContent = 'Carregando o 3D';
  aviso.style.cssText = 'position:absolute;z-index:3;left:var(--m);top:calc(var(--chrome) + 14px);font-size:12.5px;color:#b4b4b4;pointer-events:none;opacity:0;transition:opacity .4s';
  palco.appendChild(aviso);

  const pedido = new URLSearchParams(location.search).get('q');
  let q = pedido !== null ? clamp(parseInt(pedido, 10) || 0, 0, 2) : 2, precisa = 3;   // q: 2 completo, 1 sem sombra, 0 sem brilho
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x0a0a0a, 1); renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x0a0a0a); cena.fog = new THREE.Fog(0x0a0a0a, 22, 60);
  const pmrem = new THREE.PMREMGenerator(renderer); cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9cdb8, 1); cena.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff4e2, 2); sol.position.set(-7, 14, 12); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  cena.add(sol);
  const internas = [-5.6, -2.2, 1.0, 3.8, 6.3].map(x => { const l = new THREE.PointLight(0xffe6c4, 0, 9, 1.6); l.position.set(x, 3.05, 0.4); cena.add(l); return l; });
  const chao = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.92, metalness: 0 }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = -0.052; chao.receiveShadow = true; cena.add(chao);

  let composer, bloom, passe, cenaAtual = cena, solI = null, extras = [];
  const tamanho = () => {
    const w = Math.max(2, Math.round(LW * escala)), h = Math.max(2, Math.round(LH * escala)), dpr = Math.min(devicePixelRatio || 1, q === 0 ? 1 : q === 1 ? 1.25 : innerWidth < 820 ? 1.5 : 2);
    sol.castShadow = q === 2; if (solI) solI.castShadow = q === 2; extras.forEach(S => { S.sol.castShadow = q === 2; }); precisa = 3;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = LW / LH; camera.updateProjectionMatrix();
    const alvo = new THREE.WebGLRenderTarget(w * dpr, h * dpr, { type: THREE.HalfFloatType, samples: q === 2 ? 4 : 0 });
    if (composer) composer.dispose();
    composer = new EffectComposer(renderer, alvo); composer.setPixelRatio(1); composer.setSize(w * dpr, h * dpr);
    passe = new RenderPass(cenaAtual, camera); composer.addPass(passe);
    bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.0, 0.5, 1.0); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  };
  tamanho(); addEventListener('resize', tamanho);

  const controles = new OrbitControls(camera, $('#toque'));
  Object.assign(controles, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 1.4, maxDistance: 24, minPolarAngle: 0.25, maxPolarAngle: 1.52, minAzimuthAngle: -1.7, maxAzimuthAngle: 1.7, zoomSpeed: 0.8, rotateSpeed: 0.6, enabled: false });
  // Guia dos controles: na primeira chegada ao visor o estande balança devagar e um quadro mostra os gestos; o primeiro gesto encerra os dois.
  const guia = $('#guia'); let interagiu = false;
  const fimDoGuia = () => { if (interagiu) return; interagiu = true; controles.autoRotate = false; guia.classList.add('parado'); };     // o guia dos controles fica sempre à vista; só para de animar
  controles.addEventListener('start', () => { voo = null; marcaPonto(null); fimDoGuia(); });
  controles.addEventListener('change', () => { precisa = 2; });
  deck.addEventListener('scroll', () => { precisa = 2; }, { passive: true });

  /* --- peças por fase --- */
  const pecas = [], emissivos = []; let forro = [], pronto = false, sombra = true, aquecer = false;
  const JANELA = 0.6;                                              // fração do passo que cada peça leva para entrar
  // Transparência só durante a entrada: cada peça ganha cópias translúcidas dos seus materiais e devolve os originais ao terminar.
  function esmaece(pc, alfa) {
    if (!pc.malhas) { pc.malhas = []; pc.copias = new Map(); pc.g.traverse(o => { if (o.isMesh) pc.malhas.push({ o, orig: o.material, sombra: o.castShadow }); }); pc.cheio = true; }
    const cheio = alfa > 0.997; if (cheio && pc.cheio) return; pc.cheio = cheio;
    const copia = m => { let c = pc.copias.get(m); if (!c) { c = m.clone(); c.transparent = true; pc.copias.set(m, c); } c.opacity = m.opacity * alfa; if (c.emissive) c.emissiveIntensity = m.emissiveIntensity; return c; };
    for (const m of pc.malhas) {
      if (cheio) { m.o.material = m.orig; m.o.castShadow = m.sombra; }
      else { m.o.material = Array.isArray(m.orig) ? m.orig.map(copia) : copia(m.orig); m.o.castShadow = m.sombra && alfa > 0.6; }
    }
  }
  const faseDe = (nome, lista = FASES) => { for (const [pre, f, modo] of lista) if (nome.startsWith(pre)) return [f, modo]; return [3, 'surge']; };
  function recebe(gltf) {
    const raiz = gltf.scene; raiz.updateMatrixWorld(true);
    const madeira = texturaMadeira();
    raiz.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (m.userData.visto) return; m.userData.visto = true;
        const e = m.emissive ? Math.max(m.emissive.r, m.emissive.g, m.emissive.b) : 0;
        if (e > 0.01) { m.userData.base = m.emissiveIntensity; emissivos.push(m); }
        if (m.name === 'HA_Piso_Madeira_Clara') { m.map = madeira; m.color.set(0xffffff); m.roughness = 0.55; }
        if (m.name === 'HA_Cinza_700') m.color.set(0x4a4a4a);
        m.envMapIntensity = 0.55;
      });
      const brilha = mats.some(m => m.userData.base), vidro = mats.some(m => m.transparent);
      o.castShadow = !brilha && !vidro; o.receiveShadow = !brilha;
      if (mats.some(m => m.name === 'HA_Piso_Madeira_Clara')) uvDoPiso(o);
    });
    const filhos = [...raiz.children];
    filhos.forEach(o => {
      let nome = o.name; if (!nome) o.traverse(c => { if (!nome && c.name) nome = c.name; });
      const [fase, modo] = faseDe(nome || '');
      const caixa = new THREE.Box3().setFromObject(o), centro = caixa.getCenter(new THREE.Vector3()), alt = caixa.max.y - caixa.min.y;
      const g = new THREE.Group(); g.position.copy(centro); g.name = 'peca:' + nome; cena.add(g); g.attach(o);
      const peca = { g, nome, fase, modo, y: centro.y, alt, x: centro.x, atraso: 0, e: -1 };
      pecas.push(peca);
      if (nome.startsWith('V2_Teto') || nome.startsWith('V2_Luminarias')) forro.push(peca);
    });
    for (let f = 0; f <= 5; f++) { const grupo = pecas.filter(p => p.fase === f).sort((a, b) => a.x - b.x); grupo.forEach((p, i) => { p.atraso = grupo.length > 1 ? (i / (grupo.length - 1)) * (1 - JANELA) : 0; }); }
    pronto = true; aquecer = true; aviso.style.opacity = 0; renderer.shadowMap.needsUpdate = true; precisa = 3;
  }
  function texturaMadeira() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const cores = ['#d8b685', '#cba672', '#c39d68', '#d2ae7c', '#ad8a59', '#cfa972']; let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const linhas = 12, hl = 1024 / linhas;
    for (let i = 0; i < linhas; i++) { let px = -rnd() * 300; while (px < 1024) { const w = 260 + rnd() * 240; x.fillStyle = cores[Math.floor(rnd() * cores.length)]; x.fillRect(px, i * hl, w, hl); x.fillStyle = 'rgba(70,45,20,.22)'; x.fillRect(px, i * hl, 2, hl); px += w; } x.fillStyle = 'rgba(70,45,20,.2)'; x.fillRect(0, i * hl, 1024, 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function uvDoPiso(mesh) {
    const g = mesh.geometry, pos = g.attributes.position, uv = new Float32Array(pos.count * 2), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld); uv[2 * i] = v.x / 3.4; uv[2 * i + 1] = v.z / 3.4; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  const bytes = b64 => { const bin = atob(b64), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); return buf.buffer; };
  function carrega() {
    aviso.style.opacity = 1;
    const s = document.createElement('script'); s.src = 'js/modelo.js'; s.async = true;
    s.onload = () => {
      const b64 = window.__ESTANDE_GLB; window.__ESTANDE_GLB = null;
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(bytes(b64), '', recebe, () => { aviso.textContent = 'O 3D não carregou neste aparelho.'; });
    };
    s.onerror = () => { aviso.textContent = 'O 3D não carregou. Recarregue a página.'; };
    document.head.appendChild(s);
  }

  /* --- câmera --- */
  const pose = { pos: new THREE.Vector3(), alvo: new THREE.Vector3(), fov: 45, dx: 0, dy: 0, s: 1 };
  const visor = { pos: new THREE.Vector3(...GERAL.cam.pos), alvo: new THREE.Vector3(...GERAL.cam.alvo), fov: GERAL.cam.fov };
  const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  const fovPara = q => {
    const asp = camera.aspect, rad = THREE.MathUtils.degToRad, grau = THREE.MathUtils.radToDeg;
    if (q.render) { const h = 2 * Math.atan(18 / (q.lente || 16)); return asp >= 16 / 9 ? grau(2 * Math.atan(Math.tan(h / 2) / asp)) : q.fov; }
    return asp < 1.5 ? Math.min(100, grau(2 * Math.atan(Math.tan(rad(q.fov) / 2) * 1.5 / asp))) : q.fov;
  };
  // A câmera percorre uma curva que passa por todos os quadros (Catmull-Rom), sem quebrar a direção em cada um.
  const cr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - 3 * c + d - a) * k * k * k);
  const curva = (l, i, k, out) => { const n = l.length - 1, a = l[Math.max(0, i - 1)], b = l[i], c = l[Math.min(n, i + 1)], d = l[Math.min(n, i + 2)]; out.set(cr(a.x, b.x, c.x, d.x, k), cr(a.y, b.y, c.y, d.y, k), cr(a.z, b.z, c.z, d.z, k)); };
  // Enquadramento: em cada quadro, mede onde a caixa do conjunto cai na tela. Se não couber na área livre (entre o cabeçalho e o texto),
  // a câmera recua; depois a imagem é deslocada para a caixa ficar no centro dessa área.
  // Quadro do render final: a imagem ocupa a tela toda (RS = 1). Um RS menor encolhe imagem e câmera juntas, sem mudar a perspectiva.
  // Modo de captura (?semmarca na URL): as peças de marca somem, para gerar a base dos renders.
  const SEMMARCA = /[?&]semmarca/.test(location.search);
  const RS = 1, RTOPO = 0, RDY = (LH / 2 - (RTOPO + LH * RS / 2)) / LH;
  const camT = new THREE.PerspectiveCamera(45, LW / LH, 0.1, 200), LIVRE = { topo: 88 / LH, base: 500 / LH, larg: 0.88 };
  function percurso(quadros, cx, livre = LIVRE) {
    const P = quadros.map(q => v3(q.pos)), A = quadros.map(q => v3(q.alvo)), DX = [], DY = [], SC = quadros.map(() => 1), NQ = quadros.length - 1;
    const mede = (qd, i) => {
      camT.position.copy(P[i]); camT.fov = fovPara(qd); camT.lookAt(A[i]); camT.updateProjectionMatrix(); camT.updateMatrixWorld();
      const m = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      const c = qd.caixa || cx;
      for (const x of c.x) for (const y of c.y) for (const z of c.z) { const v = new THREE.Vector3(x, y, z).project(camT); m.x0 = Math.min(m.x0, v.x); m.x1 = Math.max(m.x1, v.x); m.y0 = Math.min(m.y0, v.y); m.y1 = Math.max(m.y1, v.y); }
      return m;
    };
    quadros.forEach((qd, i) => {
      if (qd.render) { DX[i] = 0; DY[i] = RDY; SC[i] = RS; return; }      // a câmera do render não recua: a imagem inteira encolhe para dentro do quadro
      let m = mede(qd, i);
      for (let k = 0; k < 4; k++) {
        const f = Math.max((m.y1 - m.y0) / 2 / (livre.base - livre.topo), (m.x1 - m.x0) / 2 / livre.larg);
        if (f <= 1.005) break;
        P[i].sub(A[i]).multiplyScalar(f).add(A[i]); m = mede(qd, i);
      }
      DX[i] = ((livre.cx || 0) - (m.x0 + m.x1) / 2) / 2; DY[i] = (1 - (livre.topo + livre.base) - (m.y0 + m.y1) / 2) / 2;
    });
    return (t, alvoPose) => {
      const i = clamp(Math.floor(t), 0, NQ), a = quadros[i], b = quadros[Math.min(NQ, i + 1)], k = clamp(t - i);
      curva(P, i, k, alvoPose.pos); curva(A, i, k, alvoPose.alvo); alvoPose.fov = fovPara(a) + (fovPara(b) - fovPara(a)) * suave(k);
      const j = Math.min(NQ, i + 1), ax = DX[i], bx = DX[j], ay = DY[i], by = DY[j];
      alvoPose.dx = ax + (bx - ax) * k; alvoPose.dy = ay + (by - ay) * k; alvoPose.s = SC[i] + (SC[j] - SC[i]) * k;
    };
  }
  const poseDaConstrucao = percurso(QUADROS, { x: [-7.44, 7.44], y: [0, 3.5], z: [-2.43, 2.5] });
  let voo = null;
  let pendente = null;
  foca = id => {
    fimDoGuia();
    if (!noVisor) { pendente = id; marcaPonto(id); return; }
    const a = dadosArea(id), c = a.cam;
    voo = { t0: performance.now(), dur: calmo ? 1 : 1900, dePos: camera.position.clone(), deAlvo: controles.target.clone(), deFov: camera.fov, pos: v3(c.pos), alvo: v3(c.alvo), fov: fovPara(c) };
    marcaPonto(id); precisa = 2;
  };
  const nota = $('#nota'), pontos = $('#pontos'); let pontoAtual = null;
  function marcaPonto(id) {
    pontoAtual = id; $$('button', pontos).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    if (!id || id === 'geral') { nota.classList.remove('visivel'); return; }
    const a = dadosArea(id); nota.innerHTML = `<h3>${a.nome}</h3><p>${a.texto}</p><p class="medida">${a.medida}</p>`; nota.classList.add('visivel');
  }
  [GERAL, ...AREAS].forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = a.id; b.textContent = a.id === 'centro' ? 'Jogo central' : a.nome; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => foca(a.id)); pontos.appendChild(b); });
  ouvintes.push(() => { sombra = true; precisa = 3; if (pontoAtual === 'centro') marcaPonto('centro'); });

  /* --- instagramável: segunda cena, desenhada no mesmo canvas --- */
  const BI = iPrimeiroIG, ULTI = BI + nPassosIG - 1;
  const cenaI = new THREE.Scene(); cenaI.background = cena.background; cenaI.fog = new THREE.Fog(0x0a0a0a, 16, 46); cenaI.environment = cena.environment;
  const hemiI = new THREE.HemisphereLight(0xffffff, 0xd9cdb8, 1); cenaI.add(hemiI);
  solI = new THREE.DirectionalLight(0xfff4e2, 2); solI.position.set(-4, 9, 7); solI.castShadow = q === 2;
  solI.shadow.mapSize.set(2048, 2048); Object.assign(solI.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 30 }); solI.shadow.bias = -0.0004; solI.shadow.normalBias = 0.03;
  cenaI.add(solI);
  const internasI = [[-1.5, 2.3, 1.7], [1.7, 2.6, 1.7]].map(c => { const l = new THREE.PointLight(0xffe6c4, 0, 8, 1.6); l.position.set(c[0], c[1], c[2]); cenaI.add(l); return l; });
  const chaoI = chao.clone(); cenaI.add(chaoI);
  const pecasI = [], emissivosI = []; let prontoI = false, aquecerI = false, sombraI = true;
  function recebeIG(gltf) {
    const raiz = new THREE.Group(); raiz.position.set(-IG.centro[0], 0, -IG.centro[1]); raiz.add(gltf.scene); cenaI.add(raiz); raiz.updateMatrixWorld(true);
    raiz.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (m.userData.visto) return; m.userData.visto = true;
        const e = m.emissive ? Math.max(m.emissive.r, m.emissive.g, m.emissive.b) : 0;
        if (e > 0.01) { m.userData.base = m.emissiveIntensity; emissivosI.push(m); }
        if (m.name === 'HA_Cinza_700') m.color.set(0x4a4a4a);
        m.envMapIntensity = 0.55;
      });
      const brilha = mats.some(m => m.userData.base);
      o.castShadow = !brilha; o.receiveShadow = !brilha;
    });
    // a frase em neon sai de dentro do portal para entrar na sua própria fase
    const soltos = [];
    [...gltf.scene.children].forEach(o => { o.children.filter(c => /Frase_neon/.test(c.name)).forEach(c => soltos.push(c)); soltos.push(o); });
    soltos.forEach(o => {
      const nome = o.name || '', [fase, modo] = faseDe(nome, IG.fases);
      const caixa = new THREE.Box3().setFromObject(o), centro = caixa.getCenter(new THREE.Vector3()), alt = caixa.max.y - caixa.min.y;
      const g = new THREE.Group(); g.position.copy(centro); g.name = 'peca:' + nome; cenaI.add(g); g.attach(o);
      pecasI.push({ g, nome, fase, modo, y: centro.y, alt, x: centro.x, atraso: 0, e: -1 });
    });
    for (let f = 0; f <= 3; f++) { const grupo = pecasI.filter(pc => pc.fase === f).sort((x, y) => x.x - y.x); grupo.forEach((pc, i) => { pc.atraso = grupo.length > 1 ? (i / (grupo.length - 1)) * (1 - JANELA) : 0; }); }
    prontoI = true; aquecerI = true; aviso.style.opacity = 0; renderer.shadowMap.needsUpdate = true; precisa = 3;
  }
  function carregaIG() {
    aviso.style.opacity = 1;
    const s = document.createElement('script'); s.src = 'js/modelo-ig.js'; s.async = true;
    s.onload = () => { const b64 = window.__IG_GLB; window.__IG_GLB = null; new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(bytes(b64), '', recebeIG, () => { aviso.textContent = 'O 3D não carregou neste aparelho.'; }); };
    s.onerror = () => { aviso.textContent = 'O 3D não carregou. Recarregue a página.'; };
    document.head.appendChild(s);
  }
  const poseDoIG = BI >= 0 ? percurso(IG.quadros, IG.caixa, { topo: 96 / LH, base: 724 / LH, larg: 0.5, cx: 0.4 }) : null;

  /* --- paredes do Corcovado Club: cenas geradas por código, uma por versão --- */
  extras = [MAPA, ...PAREDES].map(def => {
    const meu = p => p.classList.contains('passo') && p.classList.contains(def.classe);
    const b = paineis.findIndex(meu), n = paineis.filter(meu).length; if (b < 0) return null;
    const c = new THREE.Scene(); c.background = cena.background; c.fog = def.nevoa === false ? null : new THREE.Fog(0x0a0a0a, 18, 50); c.environment = cena.environment;
    const hm = new THREE.HemisphereLight(0xffffff, 0xd9cdb8, 1); c.add(hm);
    const sl = new THREE.DirectionalLight(0xfff4e2, 2); sl.position.set(-7, 6, 6); sl.castShadow = q === 2;
    sl.shadow.mapSize.set(2048, 2048); Object.assign(sl.shadow.camera, { left: -5, right: 5, top: 5, bottom: -1, near: 1, far: 30 }); sl.shadow.bias = -0.0004; sl.shadow.normalBias = 0.02;
    if (def.luz) { sl.position.set(...def.luz.pos); const k = def.luz.cam; Object.assign(sl.shadow.camera, { left: k[0], right: k[1], top: k[2], bottom: k[3], far: 60 }); }
    c.add(sl); c.add(chao.clone());
    const luzes = [-2.4, 2.4].map(x => { const l = new THREE.PointLight(0xffe6c4, 0, 9, 1.6); l.position.set(x, 2.6, 2.4); c.add(l); return l; });
    return { def, b, n, ult: b + n - 1, cena: c, hemi: hm, sol: sl, luzes, pecas: [], acende: [], pronto: false, aquecer: false, sombra: true, pose: percurso(def.quadros, def.caixa, def.livre ? { topo: def.livre[0] / LH, base: def.livre[1] / LH, larg: def.livre[2], cx: def.livre[3] } : undefined) };
  }).filter(Boolean);
  function constroi(S) {
    const ajuda = { madeira: texturaMadeira, textura: url => { const t = new THREE.TextureLoader().load(url, () => { precisa = 3; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; } };
    const r = (S.def.monta || montaParede)(THREE, S.def, ajuda); S.acende = r.acende;
    r.pecas.forEach(({ nome, fase, modo, obj }) => {
      S.cena.add(obj); obj.updateMatrixWorld(true);
      const cx = new THREE.Box3().setFromObject(obj), centro = cx.getCenter(new THREE.Vector3()), alt = cx.max.y - cx.min.y;
      const g = new THREE.Group(); g.position.copy(centro); g.name = 'peca:' + nome; S.cena.add(g); g.attach(obj);
      S.pecas.push({ g, nome, fase, modo, y: centro.y, alt, x: centro.x, atraso: 0, e: -1 });
    });
    for (let f = 1; f <= 4; f++) { const grupo = S.pecas.filter(pc => pc.fase === f); grupo.forEach((pc, i) => { pc.atraso = grupo.length > 1 ? (i / (grupo.length - 1)) * (1 - JANELA) : 0; }); }
    S.pronto = true; S.aquecer = true; S.sombra = true; precisa = 3;
  }
  const extraEm = x => { const l = extras.filter(S => x > S.b - 0.999 && x < S.ult + 0.999); return l.length > 1 ? (x < l[0].ult + 0.5 ? l[0] : l[1]) : l[0] || null; };

  /* --- quadro a quadro --- */
  const B0 = iPrimeiroPasso, V = iVisor, ULT = B0 + nPassos - 1, TEMPO = 0.85;
  let noVisor = false, lentos = 0, antes = 0, pv = null, vel = 0, tAnt = 0, conjunto = 'estande';
  const dentro = x => x > B0 - 0.999 && x < V + 0.999;
  const dentroIG = x => BI >= 0 && x > BI - 0.999 && x < ULTI + 0.999;
  // O 3D segue a posição do trilho com amortecimento crítico: acelera e freia sem tranco e aceita mudança de destino no meio do caminho.
  function amortece(alvo, dt) {
    const om = 2 / TEMPO, x = om * dt, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = pv - alvo, tmp = (vel + om * d) * dt;
    vel = (vel - om * tmp) * ex; let s = alvo + (d + tmp) * ex;
    if ((alvo - pv > 0) === (s > alvo)) { s = alvo; vel = 0; }
    pv = s;
  }
  const desenha = () => { if (q === 0) renderer.render(cenaAtual, camera); else composer.render(); };
  // compila os materiais translúcidos antes da primeira entrada, para não engasgar
  function aquece(lista, pos, alvo) {
    const gp = camera.position.clone(), gq = camera.quaternion.clone();
    camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(v3(alvo)); camera.updateMatrixWorld();
    for (const pc of lista) if (pc.modo === 'surge' || pc.modo === 'desce') { pc.g.visible = true; pc.g.scale.setScalar(1); pc.g.position.y = pc.y; esmaece(pc, 0.5); }
    desenha();
    for (const pc of lista) { if (pc.malhas) esmaece(pc, 1); pc.e = -1; }
    camera.position.copy(gp); camera.quaternion.copy(gq); camera.updateMatrixWorld();
  }
  // entrada das peças de um conjunto; base é o índice do primeiro painel da construção
  function anima(lista, base, dt, oculta) {
    let mudou = false;
    for (const pc of lista) {
      const a = pc.fase === 0 ? 1 : clamp(pv - (base + pc.fase - 1));
      const lin = pc.modo === 'fixo' ? 1 : clamp((a - pc.atraso) / JANELA), e = saida(lin), some = pc.modo === 'surge' || pc.modo === 'desce';
      const alvoK = oculta && oculta(pc) ? 0 : 1;
      if (pc.k === undefined || calmo) pc.k = alvoK; else if (pc.k !== alvoK) pc.k = clamp(pc.k + Math.sign(alvoK - pc.k) * dt / 0.5);
      const alfa = (some ? suave(clamp(lin / 0.55)) : 1) * suave(pc.k);
      if (Math.abs(e - pc.e) < 1e-4 && Math.abs(alfa - pc.alfa) < 1e-3) continue;
      pc.e = e; pc.alfa = alfa; mudou = true; precisa = 2;
      pc.g.visible = e > 0.002 && alfa > 0.004;
      if (!pc.g.visible) continue;
      if (alfa < 0.997 || pc.cheio === false) esmaece(pc, alfa);
      if (pc.modo === 'sobe') { pc.g.scale.set(1, Math.max(e, 0.0001), 1); pc.g.position.y = pc.y - (1 - e) * pc.alt / 2; }
      else if (pc.modo === 'desce') { pc.g.position.y = pc.y + (1 - e) * 1.1; }
      else if (pc.modo === 'surge') { pc.g.scale.setScalar(0.94 + 0.06 * e); pc.g.position.y = pc.y - (1 - e) * 0.16; }
    }
    return mudou;
  }
  const MARCA = /^(V2_Pecten|V2_Testeira_frase|V2_Texto|V2_Neon|V2_Cortica_frase|V2_Skee_pontos)/;
  const ocultaNoEstande = pc => (SEMMARCA && MARCA.test(pc.nome)) || (pc.nome.startsWith('V2_Garra') && estado.opcao !== 'garra') || (pc.nome.startsWith('V2_Air_hockey') && estado.opcao !== 'hockey') || (forro.includes(pc) && camera.position.y > 3.42);
  // respiro: a câmera nunca fica parada durante a construção; some ao chegar no enquadramento do render
  function respira(peso, agora) {
    if (peso <= 0.001) return;
    const ang = 0.02 * Math.sin(agora / 4400) * peso, dx = pose.pos.x - pose.alvo.x, dz = pose.pos.z - pose.alvo.z, c = Math.cos(ang), s = Math.sin(ang);
    pose.pos.x = pose.alvo.x + dx * c - dz * s; pose.pos.z = pose.alvo.z + dx * s + dz * c; pose.pos.y += 0.05 * Math.sin(agora / 6300) * peso;
    precisa = Math.max(precisa, 1);
  }
  function aplicaPose() {
    camera.position.copy(pose.pos); camera.lookAt(pose.alvo); camera.fov = pose.fov;
    const s = pose.s || 1;
    if (Math.abs(pose.dx) > 0.0005 || Math.abs(pose.dy) > 0.0005 || Math.abs(s - 1) > 0.0005) {
      // o quadro inteiro da câmera ocupa um retângulo de LW·s por LH·s, deslocado por dx e dy
      const esq = LW / 2 + pose.dx * LW - LW * s / 2, topo = LH / 2 - pose.dy * LH - LH * s / 2;
      camera.setViewOffset(LW, LH, -esq / s, -topo / s, LW / s, LH / s);
    } else if (camera.view) camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function saiDoVisor() {
    noVisor = false; controles.enabled = false; controles.autoRotate = false; guia.classList.remove('visivel'); voo = null;
    visor.pos.copy(camera.position); visor.alvo.copy(controles.target); visor.fov = camera.fov; visor.mexido = true;
  }
  function quadroIG(agora, dt) {
    if (!prontoI && !carregaIG.feito) { carregaIG.feito = true; carregaIG(); }
    const t = clamp(pv - BI, 0, nPassosIG - 1);
    if (prontoI) {
      if (aquecerI) { aquecerI = false; aquece(pecasI, IG.quadros[1].pos, IG.quadros[1].alvo); }
      if (anima(pecasI, BI, dt) || sombraI) { renderer.shadowMap.needsUpdate = true; sombraI = false; }
    }
    // noite: sobe na chegada ao passo da marca, quando o neon acende
    const n = suave(clamp(pv - (ULTI - 2)));
    hemiI.intensity = 0.62 - 0.32 * n; solI.intensity = 1.55 - 1.0 * n; cenaI.environmentIntensity = 0.5 - 0.3 * n;
    internasI.forEach(l => { l.intensity = 7 * n; });
    for (const m of emissivosI) m.emissiveIntensity = Math.min(m.userData.base, 3.2) * (0.3 + 0.55 * n);
    bloom.strength = 0.03 + 0.3 * n; renderer.toneMappingExposure = 1.0;
    const sobe = suave(clamp((pv - (ULTI - 0.2)) / 0.185)), some = 1 - suave(clamp((pv - ULTI) / 0.14));
    revela.style.opacity = (sobe * some).toFixed(3);
    poseDoIG(t, pose);
    respira(calmo || !prontoI ? 0 : 1 - clamp(pv - (ULTI - 1)), agora);
    aplicaPose();
    if (estado.animando) precisa = 2;
    if (precisa <= 0) return;
    precisa--;
    desenha();
  }
  function quadroX(S, agora, dt) {
    if (!S.pronto) constroi(S);
    const t = clamp(pv - S.b, 0, S.n - 1);
    if (S.aquecer) { S.aquecer = false; aquece(S.pecas, S.def.quadros[1].pos, S.def.quadros[1].alvo); }
    if (anima(S.pecas, S.b, dt) || S.sombra) { renderer.shadowMap.needsUpdate = true; S.sombra = false; }
    // a luz entre os planos e o neon acendem na chegada ao passo da marca
    const n = S.def.noite === false ? 0 : suave(clamp(pv - (S.ult - 2))), lz = S.def.luz;
    S.hemi.intensity = lz ? lz.hemi : 0.6 - 0.24 * n; S.sol.intensity = lz ? lz.sol : 1.7 - 1.15 * n; S.cena.environmentIntensity = 0.5 - 0.25 * n;
    S.luzes.forEach(l => { l.intensity = 5 * n; });
    for (const m of S.acende) m.emissiveIntensity = m.userData.base * (0.38 + 0.62 * n);
    bloom.strength = 0.03 + 0.34 * n; renderer.toneMappingExposure = 1.0;
    // render final: entra quando a câmera já quase parou no último enquadramento, como no estande e no instagramável
    if (S.def.render) { const sobe = suave(clamp((pv - (S.ult - 0.2)) / 0.185)), some = 1 - suave(clamp((pv - S.ult) / 0.14)); revela.style.opacity = (sobe * some).toFixed(3); } else revela.style.opacity = 0;
    S.pose(t, pose);
    respira(calmo ? 0 : 1 - clamp(pv - (S.ult - 1)), agora);
    aplicaPose();
    if (estado.animando) precisa = 2;
    if (precisa <= 0) return;
    precisa--;
    desenha();
  }
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const p = estado.p, X = extraEm(p), noIG = !X && dentroIG(p), ativo = dentro(p) || noIG || !!X;
    canvas.style.visibility = ativo ? 'visible' : 'hidden';
    const dt = Math.min(0.05, tAnt ? (agora - tAnt) / 1000 : 0.016); tAnt = agora;
    if (!ativo || pv === null || calmo) { pv = p; vel = 0; }
    if (!ativo) return;
    const qual = X ? X.def.classe : noIG ? 'ig' : 'estande';
    if (qual !== conjunto) {                                         // troca de cena no mesmo canvas
      conjunto = qual; cenaAtual = X ? X.cena : noIG ? cenaI : cena; passe.scene = cenaAtual; if (X) X.sombra = true;
      revela.style.backgroundImage = `url(img/${X && X.def.render ? X.def.render : noIG ? 'ig-final' : 'render-frontal'}.jpg)`; revela.style.opacity = 0;
      if (noVisor) saiDoVisor();
      pv = p; vel = 0; renderer.shadowMap.needsUpdate = true; sombra = true; sombraI = true; precisa = 3;
    }
    if (pv !== p) {
      if (Math.abs(p - pv) < 0.0004 && Math.abs(vel) < 0.002 && !estado.animando) { pv = p; vel = 0; } else amortece(p, dt);
      precisa = 2;
    }
    if (X) { quadroX(X, agora, dt); return; }
    if (noIG) { quadroIG(agora, dt); return; }
    if (!pronto && !carrega.feito) { carrega.feito = true; carrega(); }
    const t = clamp(pv - B0, 0, nPassos - 1);
    // fases
    if (pronto) {
      if (aquecer) { aquecer = false; aquece(pecas, GERAL.cam.pos, GERAL.cam.alvo); }
      const mudou = anima(pecas, B0, dt, ocultaNoEstande);
      if (mudou || sombra) { renderer.shadowMap.needsUpdate = true; sombra = false; }
    }
    // noite: sobe na chegada ao passo "luz"
    const n = suave(clamp(pv - (B0 + 4)));
    hemi.intensity = 0.62 - 0.3 * n; sol.intensity = 1.55 - 0.95 * n; cena.environmentIntensity = 0.5 - 0.3 * n;
    internas.forEach(l => { l.intensity = 9 * n; });
    for (const m of emissivos) m.emissiveIntensity = Math.min(m.userData.base, 3.2) * (0.3 + 0.55 * n);
    bloom.strength = 0.03 + 0.3 * n; renderer.toneMappingExposure = 1.0;
    // revelação do render: só depois que a câmera já quase parou no enquadramento final
    const sobe = suave(clamp((pv - (ULT - 0.2)) / 0.185)), some = 1 - suave(clamp((pv - ULT) / 0.14));   // sai antes de a câmera se afastar, para não dobrar a imagem
    revela.style.opacity = (sobe * some).toFixed(3);
    // câmera
    const chegou = Math.abs(p - V) < 0.015 && !estado.animando && pv > V - 0.02;
    if (chegou && !noVisor) {
      noVisor = true; pv = p; vel = 0; if (camera.view) camera.clearViewOffset(); if (!visor.mexido) visor.fov = fovPara(GERAL.cam);
      controles.target.copy(visor.alvo); camera.position.copy(visor.pos); camera.fov = visor.fov; camera.updateProjectionMatrix(); controles.enabled = true;
      if (pendente) { const id = pendente; pendente = null; foca(id); } else if (!pontoAtual) marcaPonto('geral');
      guia.classList.add('visivel'); if (!interagiu) { controles.autoRotate = !calmo; controles.autoRotateSpeed = 1.3; }
    }
    if (!chegou && noVisor) saiDoVisor();
    if (noVisor) {
      if (voo) { precisa = 2; const k = meio(clamp((agora - voo.t0) / voo.dur)); camera.position.lerpVectors(voo.dePos, voo.pos, k); controles.target.lerpVectors(voo.deAlvo, voo.alvo, k); camera.fov = voo.deFov + (voo.fov - voo.deFov) * k; camera.updateProjectionMatrix(); if (k >= 1) voo = null; }
      if (controles.autoRotate) { const az = controles.getAzimuthalAngle(); if (az > 0.2) controles.autoRotateSpeed = 1.3; else if (az < -0.2) controles.autoRotateSpeed = -1.3; precisa = 2; }
      controles.update(dt);
    } else {
      if (pv <= ULT) poseDaConstrucao(t, pose);
      else { poseDaConstrucao(nPassos - 1, pose); const k = meio(clamp(pv - ULT)); pose.pos.lerp(visor.pos, k); pose.alvo.lerp(visor.alvo, k); pose.fov += (visor.fov - pose.fov) * k; pose.dx *= 1 - k; pose.dy *= 1 - k; pose.s += (1 - pose.s) * k; }
      respira(calmo || !pronto ? 0 : 1 - clamp(pv - (ULT - 1)), agora);
      aplicaPose();
    }
    if (estado.animando) precisa = 2;
    if (precisa <= 0) { antes = 0; return; }
    precisa--;
    desenha();
    // aparelho lento: baixa a qualidade sozinho
    if (pedido === null && pronto && q > 0) {
      if (antes && agora - antes > 60) lentos++; else if (antes) lentos = Math.max(0, lentos - 1);
      if (lentos > 14) { q--; lentos = 0; tamanho(); }
    }
    antes = agora;
  }
  requestAnimationFrame(quadro);
}

/* ------------------------------------------------------------------ início */
function inicia() {
  $$('[data-troca] button').forEach(b => b.addEventListener('click', () => defineOpcao(b.dataset.opcao)));
  montaTrilho(); montaPlanta(); montaPlantaIG(); montaRenders(); const jogo = montaJogo(); if (new URLSearchParams(location.search).has('teste')) window.__jogo = jogo; tocaCapa();
  try { monta3D(); } catch (e) { console.error(e); }
}
portao(inicia);
