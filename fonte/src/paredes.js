// Paredes de fundo do Corcovado Club: duas versões geradas por código, sem arquivo de modelo. Medidas em metros.
// x cresce para a direita, y para cima, z = 0 na face da parede e negativo para o fundo.
export const W = 7.4, H = 3.5, PASSO = 0.12, ESP = 0.018, FUNDO = -5 * PASSO;
// Contorno oficial do Pecten (arquivo da marca), amostrado: largura da arte = 1, centro na origem.
export const CONTORNO = [[0.0,-0.4655],[-0.0176,-0.4641],[-0.0348,-0.4599],[-0.0511,-0.4529],[-0.066,-0.4433],[-0.0835,-0.4426],[-0.1012,-0.4426],[-0.1189,-0.4426],[-0.1367,-0.4426],[-0.1544,-0.4426],[-0.1721,-0.4426],[-0.1898,-0.4426],[-0.2076,-0.4426],[-0.2253,-0.4426],[-0.243,-0.4426],[-0.2607,-0.4426],[-0.2785,-0.4426],[-0.2962,-0.4426],[-0.3139,-0.4426],[-0.324,-0.4339],[-0.3262,-0.4163],[-0.3284,-0.3987],[-0.3306,-0.3811],[-0.3328,-0.3635],[-0.335,-0.3459],[-0.3372,-0.3283],[-0.3394,-0.3108],[-0.3416,-0.2932],[-0.3438,-0.2756],[-0.346,-0.258],[-0.3559,-0.245],[-0.3703,-0.2346],[-0.3846,-0.2241],[-0.3989,-0.2137],[-0.4133,-0.2033],[-0.4276,-0.1929],[-0.4419,-0.1824],[-0.4563,-0.172],[-0.4706,-0.1616],[-0.4849,-0.1512],[-0.4899,-0.1347],[-0.4931,-0.1173],[-0.4957,-0.0997],[-0.4977,-0.0821],[-0.4991,-0.0645],[-0.4999,-0.0467],[-0.5,-0.029],[-0.4995,-0.0113],[-0.4984,0.0064],[-0.4966,0.024],[-0.4943,0.0416],[-0.4913,0.0591],[-0.4876,0.0764],[-0.4834,0.0936],[-0.4786,0.1107],[-0.4731,0.1275],[-0.467,0.1442],[-0.4604,0.1606],[-0.4532,0.1768],[-0.4454,0.1927],[-0.437,0.2083],[-0.4281,0.2237],[-0.4187,0.2387],[-0.4087,0.2533],[-0.3982,0.2676],[-0.3872,0.2815],[-0.3758,0.2951],[-0.3639,0.3082],[-0.3515,0.3209],[-0.3387,0.3331],[-0.3254,0.3449],[-0.3118,0.3562],[-0.2977,0.367],[-0.2833,0.3773],[-0.2686,0.3871],[-0.2535,0.3964],[-0.238,0.4052],[-0.2223,0.4134],[-0.2063,0.421],[-0.1901,0.428],[-0.1736,0.4345],[-0.1568,0.4404],[-0.1399,0.4456],[-0.1228,0.4503],[-0.1056,0.4543],[-0.0882,0.4578],[-0.0707,0.4606],[-0.0531,0.4628],[-0.0354,0.4643],[-0.0177,0.4652],[0.0,0.4655],[0.0177,0.4652],[0.0354,0.4643],[0.0531,0.4628],[0.0707,0.4606],[0.0882,0.4578],[0.1056,0.4543],[0.1228,0.4503],[0.1399,0.4456],[0.1568,0.4404],[0.1736,0.4345],[0.1901,0.428],[0.2063,0.421],[0.2223,0.4134],[0.238,0.4052],[0.2535,0.3964],[0.2686,0.3871],[0.2833,0.3773],[0.2977,0.367],[0.3118,0.3562],[0.3254,0.3449],[0.3387,0.3331],[0.3515,0.3209],[0.3639,0.3082],[0.3758,0.2951],[0.3872,0.2815],[0.3982,0.2676],[0.4087,0.2533],[0.4187,0.2387],[0.4281,0.2237],[0.437,0.2083],[0.4454,0.1927],[0.4532,0.1768],[0.4604,0.1606],[0.467,0.1442],[0.4731,0.1275],[0.4786,0.1107],[0.4834,0.0936],[0.4876,0.0764],[0.4913,0.0591],[0.4943,0.0416],[0.4966,0.024],[0.4984,0.0064],[0.4995,-0.0113],[0.5,-0.029],[0.4999,-0.0467],[0.4991,-0.0645],[0.4978,-0.0821],[0.4958,-0.0997],[0.4931,-0.1173],[0.4899,-0.1347],[0.485,-0.1512],[0.4706,-0.1616],[0.4563,-0.172],[0.442,-0.1824],[0.4276,-0.1929],[0.4133,-0.2033],[0.399,-0.2137],[0.3846,-0.2241],[0.3703,-0.2346],[0.3559,-0.245],[0.346,-0.258],[0.3438,-0.2756],[0.3416,-0.2932],[0.3394,-0.3108],[0.3372,-0.3283],[0.335,-0.3459],[0.3328,-0.3635],[0.3306,-0.3811],[0.3284,-0.3987],[0.3262,-0.4163],[0.324,-0.4339],[0.3139,-0.4426],[0.2962,-0.4426],[0.2785,-0.4426],[0.2607,-0.4426],[0.243,-0.4426],[0.2253,-0.4426],[0.2076,-0.4426],[0.1898,-0.4426],[0.1721,-0.4426],[0.1544,-0.4426],[0.1367,-0.4426],[0.1189,-0.4426],[0.1012,-0.4426],[0.0835,-0.4426],[0.066,-0.4434],[0.0511,-0.4529],[0.0348,-0.4599],[0.0177,-0.4641]];
const ALT_PECTEN = 0.9311;                                        // altura da arte sobre a largura

export const QUADRA = {
  classe: 'pa', nome: 'Quadra em perspectiva', render: 'parede-a-final',
  aberturas: [[6.68, 2.87], [5.92, 2.59], [5.12, 2.36], [4.32, 2.14], [3.4, 1.97]],   // largura e altura livre de cada moldura, da frente para o fundo
  rampa: 0.25, rede: 0.21,                                        // altura da rampa no fundo e altura da rede
  pecten: 0.5, linhas: { n: 6, passo: 0.62, raio: 0.011 },        // largura da arte e linhas de energia em neon
  frase: { larg: 2.7, y: H - 0.315 },
  caixa: { x: [-3.7, 3.7], y: [0, 3.5], z: [-0.62, 0.3] },
  quadros: [
    { pos: [-5.4, 2.5, 8.6], alvo: [0, 1.7, -0.3], fov: 40 },
    { pos: [-3.6, 2.0, 9.2], alvo: [0, 1.7, -0.3], fov: 40 },
    { pos: [4.2, 1.5, 8.6], alvo: [0, 1.6, -0.3], fov: 40 },
    { pos: [1.8, 1.7, 9.2], alvo: [0, 1.7, -0.3], fov: 40 },
    { pos: [0, 1.47, 7.6], alvo: [0, 1.47, -0.3], fov: 38, render: true, lente: 29.4 },   // enquadramento do render final
  ],
};

export const MORROS = {
  classe: 'pb', nome: 'Morros do Rio', render: 'parede-b-final',
  bola: { d: 2.6, x: 0, y: 1.55 },
  rede: 0.914,
  pecten: 0.5, margem: 0.3,
  frase: { larg: 2.7 },
  // quatro planos, do fundo para a frente; [x, y] e 1 no terceiro campo marca quina viva
  planos: [
    // Pedra da Gávea (maciço de topo chato), Corcovado, Morro da Urca e Pão de Açúcar: flancos convexos e topos arredondados, sem quinas
    { cor: 'creme', z: -3 * PASSO, pts: [[-3.7, 1.7], [-3.55, 1.95], [-3.42, 2.14], [-3.25, 2.22], [-2.95, 2.26], [-2.65, 2.27], [-2.5, 2.22], [-2.42, 2.08], [-2.34, 1.88], [-2.2, 1.72], [-2.02, 1.66], [-1.9, 1.72], [-1.8, 1.88], [-1.72, 2.08], [-1.66, 2.24], [-1.6, 2.32], [-1.53, 2.3], [-1.47, 2.16], [-1.4, 1.98], [-1.28, 1.84], [-1.1, 1.72], [-0.8, 1.6], [0, 1.5], [0.7, 1.52], [0.95, 1.6], [1.08, 1.76], [1.22, 1.86], [1.38, 1.88], [1.52, 1.82], [1.6, 1.8], [1.68, 1.96], [1.76, 2.2], [1.86, 2.4], [1.98, 2.47], [2.1, 2.43], [2.2, 2.28], [2.3, 2.06], [2.42, 1.84], [2.6, 1.68], [3.0, 1.58], [3.4, 1.62], [3.7, 1.56]] },
    // Dois Irmãos: dois cones de topo arredondado, o maior à esquerda
    { cor: 'branco', z: -2 * PASSO, pts: [[-3.7, 1.5], [-3.2, 1.56], [-2.9, 1.54], [-2.72, 1.6], [-2.6, 1.74], [-2.52, 1.9], [-2.45, 1.98], [-2.38, 1.96], [-2.32, 1.84], [-2.27, 1.77], [-2.22, 1.8], [-2.17, 1.86], [-2.12, 1.84], [-2.05, 1.7], [-1.94, 1.56], [-1.75, 1.47], [-1.4, 1.42], [-0.8, 1.36], [-0.2, 1.3], [0.5, 1.34], [1.2, 1.44], [1.9, 1.5], [2.6, 1.44], [3.2, 1.36], [3.7, 1.4]] },
    { cor: 'amarelo', z: -PASSO, pts: [[-3.7, 1.22], [-3.0, 1.34], [-2.3, 1.4], [-1.6, 1.26], [-0.9, 1.14], [-0.2, 1.1], [0.6, 1.16], [1.4, 1.3], [2.2, 1.34], [3.0, 1.24], [3.7, 1.28]] },
    { cor: 'madeira', z: 0, pts: [[-3.7, 1.0], [-2.9, 1.1], [-2.0, 1.18], [-1.1, 1.06], [-0.2, 0.98], [0.8, 1.0], [1.8, 1.12], [2.7, 1.16], [3.7, 1.04]] },
  ],
  caixa: { x: [-3.7, 3.7], y: [0, 3.5], z: [-0.62, 0.3] },
  quadros: [
    { pos: [5.4, 2.5, 8.6], alvo: [0, 1.7, -0.3], fov: 40 },
    { pos: [3.6, 2.0, 9.2], alvo: [0, 1.7, -0.3], fov: 40 },
    { pos: [-4.2, 1.5, 8.6], alvo: [0, 1.6, -0.3], fov: 40 },
    { pos: [-1.8, 1.7, 9.2], alvo: [0, 1.7, -0.3], fov: 40 },
    { pos: [0, 1.47, 7.6], alvo: [0, 1.47, -0.3], fov: 38, render: true, lente: 29.4 },   // enquadramento do render final
  ],
};
export const PAREDES = [QUADRA, MORROS];

/* ---------- geometria em 2D, usada pelo 3D e pela planilha de quantitativos ---------- */
const cr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - 3 * c + d - a) * k * k * k);
export function silhueta(pts, n = 8) {
  const out = []; let i0 = 0;
  const trecho = seg => {
    for (let i = 0; i < seg.length - 1; i++) {
      const a = seg[Math.max(0, i - 1)], b = seg[i], c = seg[i + 1], d = seg[Math.min(seg.length - 1, i + 2)];
      for (let k = 0; k < n; k++) out.push([cr(a[0], b[0], c[0], d[0], k / n), cr(a[1], b[1], c[1], d[1], k / n)]);
    }
  };
  for (let i = 1; i < pts.length; i++) if (pts[i][2] || i === pts.length - 1) { trecho(pts.slice(i0, i + 1)); i0 = i; }
  const u = pts[pts.length - 1]; out.push([u[0], u[1]]); return out;
}
export const comprimento = l => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
export const areaSob = l => { let s = 0; for (let i = 1; i < l.length; i++) s += (l[i][0] - l[i - 1][0]) * (l[i][1] + l[i - 1][1]) / 2; return s; };
// Linhas de energia: cópias ampliadas do contorno oficial, cortadas pelo retângulo livre. Devolve trechos de pontos [x, y].
export function linhasEnergia(cx, cy, larg, cfg, ret) {
  const linhas = [];
  for (let j = 1; j <= cfg.n; j++) {
    const s = larg * (1 + j * cfg.passo), pts = CONTORNO.map(p => [cx + p[0] * s, cy + p[1] * s]);
    const dentro = p => !ret || (p[0] >= ret.x0 && p[0] <= ret.x1 && p[1] >= ret.y0 && p[1] <= ret.y1);
    const n = pts.length; let ini = pts.findIndex((p, i) => dentro(p) && !dentro(pts[(i + n - 1) % n]));
    if (ini < 0) { if (dentro(pts[0])) linhas.push({ j, fechada: true, pts }); continue; }
    let run = [];
    for (let k = 0; k < n; k++) { const p = pts[(ini + k) % n]; if (dentro(p)) run.push(p); else if (run.length) { if (run.length > 2) linhas.push({ j, fechada: false, pts: run }); run = []; } }
    if (run.length > 2) linhas.push({ j, fechada: false, pts: run });
  }
  return linhas;
}
export const retanguloDoFundo = () => { const a = QUADRA.aberturas[4]; return { x0: -a[0] / 2, x1: a[0] / 2, y0: QUADRA.rampa + QUADRA.rede + 0.03, y1: a[1] - 0.03 }; };
export const centroDoFundo = () => { const r = retanguloDoFundo(); return [0, (r.y0 + r.y1) / 2]; };
export const posPectenMorros = () => { const a = MORROS.pecten, m = MORROS.margem; return [-W / 2 + m + a / 2, H - m - a * ALT_PECTEN / 2]; };

/* ---------- 3D ---------- */
// T é o THREE; ajuda traz { madeira(), textura(url, aoCarregar) }. Devolve as peças com fase e modo de entrada e os materiais que acendem.
export function montaParede(T, def, ajuda) {
  const pecas = [], acende = [];
  const cores = { amarelo: 0xffc600, branco: 0xf6f3ec, creme: 0xeadcc0, feltro: 0xf0c000 };
  const fosco = (cor, extra = {}) => new T.MeshStandardMaterial({ color: cor, roughness: 0.78, metalness: 0, envMapIntensity: 0.4, ...extra });
  const brilho = (cor, forca) => { const m = new T.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: forca, roughness: 0.4 }); m.userData.base = forca; acende.push(m); return m; };
  // lâmina de madeira clara para a parede: folha contínua, sem réguas nem emendas, com veio fino na horizontal
  const veio = () => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); let s = 23;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    x.fillStyle = '#d9b988'; x.fillRect(0, 0, 1024, 512);
    for (let k = 0; k < 420; k++) {                                // cada veio atravessa a largura inteira e fecha no mesmo ponto, para a textura repetir sem costura
      const y = rnd() * 512, amp = 1 + rnd() * 5, f1 = 1 + Math.floor(rnd() * 2), f2 = 2 + Math.floor(rnd() * 3), ph = rnd() * 6.28;
      x.strokeStyle = rnd() > 0.3 ? `rgba(118,78,34,${0.03 + rnd() * 0.07})` : `rgba(255,238,205,${0.04 + rnd() * 0.07})`; x.lineWidth = 0.5 + rnd() * 1.3;
      x.beginPath(); for (let px = 0; px <= 1024; px += 16) { const k2 = px / 1024 * 6.2832, yy = y + amp * Math.sin(k2 * f1 + ph) + amp * 0.4 * Math.sin(k2 * f2 + ph * 2); px ? x.lineTo(px, yy) : x.moveTo(px, yy); } x.stroke();
    }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8; tx.repeat.set(1 / 3.7, 1 / 1.85); return tx;
  };
  const madeira = () => fosco(0xffffff, { map: veio(), roughness: 0.62 });
  const peca = (nome, fase, modo, obj) => { obj.name = nome; pecas.push({ nome, fase, modo, obj }); return obj; };
  const sombra = (o, lanca = true) => { o.traverse(c => { if (c.isMesh) { c.castShadow = lanca; c.receiveShadow = true; } }); return o; };
  const chapa = (forma, mat, z) => { const g = new T.ExtrudeGeometry(forma, { depth: ESP, bevelEnabled: false, curveSegments: 48 }); const m = new T.Mesh(g, mat); m.position.z = z - ESP; return sombra(m); };
  // luz entre os planos: mapa de emissão desenhado em tela, com o brilho correndo junto à borda do plano da frente
  const CW = 1024, CH = Math.round(1024 * H / W), X = x => (x / W + 0.5) * CW, Y = y => (1 - y / H) * CH;
  const clarao = desenha => {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, CW, CH); x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#fff'; x.shadowColor = '#fff';
    for (const [lw, blur, a] of [[26, 70, 0.5], [12, 34, 0.75], [4, 10, 1]]) { x.globalAlpha = a; x.lineWidth = lw; x.shadowBlur = blur; x.beginPath(); desenha(x); x.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.repeat.set(1 / W, 1 / H); t.offset.set(0.5, 0); return t;
  };
  const comLuz = (mat, desenha, forca = 1.5) => { mat.emissive = new T.Color(0xffdfa8); mat.emissiveMap = clarao(desenha); mat.emissiveIntensity = forca; mat.userData.base = forca; acende.push(mat); return mat; };
  const tubo = (pts, z, raio, fechada, mat) => { const curva = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], z)), fechada, 'centripetal'); return new T.Mesh(new T.TubeGeometry(curva, Math.max(24, pts.length * 3), raio, 6, fechada), mat); };
  const placa = (larg, alt, mat) => new T.Mesh(new T.PlaneGeometry(larg, alt), mat);
  const pecten = (larg, x, y, z) => {
    const t = ajuda.textura('img/pecten-512.png?v=2');
    const m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.5, transparent: true, alphaTest: 0.35, roughness: 0.45 }); m.userData.base = 0.9; acende.push(m);
    const p = placa(larg, larg, m); p.position.set(x, y, z); return p;
  };
  const frase = (largTexto, xCentro, yCentro, z) => {
    const t = ajuda.textura('img/corc-frase.png?v=2'), larg = largTexto / 0.7915;
    const m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.6, transparent: true, depthWrite: false, roughness: 0.5 }); m.userData.base = 2.2; acende.push(m);
    const p = placa(larg, larg * 160 / 2048, m); p.position.set(xCentro, yCentro, z); return p;
  };
  const redeDe = (larg, alt, z, y0, malha) => {
    const g = new T.Group(), branco = fosco(cores.branco), nx = Math.round(larg / malha), ny = Math.max(2, Math.round(alt / malha)), fio = 0.006;
    const geoV = new T.BoxGeometry(fio, alt, fio), geoH = new T.BoxGeometry(larg, fio, fio);
    const v = new T.InstancedMesh(geoV, branco, nx + 1), h = new T.InstancedMesh(geoH, branco, ny + 1), mt = new T.Matrix4();
    for (let i = 0; i <= nx; i++) { mt.makeTranslation(-larg / 2 + i * larg / nx, y0 + alt / 2, z); v.setMatrixAt(i, mt); }
    for (let i = 0; i <= ny; i++) { mt.makeTranslation(0, y0 + i * alt / ny, z); h.setMatrixAt(i, mt); }
    const faixa = new T.Mesh(new T.BoxGeometry(larg, 0.05, 0.02), branco); faixa.position.set(0, y0 + alt, z);
    const poste = dx => { const p = new T.Mesh(new T.BoxGeometry(0.05, alt + 0.06, 0.05), branco); p.position.set(dx, y0 + (alt + 0.06) / 2, z); return p; };
    g.add(v, h, faixa, poste(-larg / 2), poste(larg / 2)); return sombra(g);
  };
  // piso do lounge, só para dar chão à parede
  // piso do lounge na largura exata da parede, que vai de ponta a ponta do espaço
  const piso = new T.Mesh(new T.PlaneGeometry(W, 4.2), (() => { const t = ajuda.madeira(); t.repeat.set(W / 3.4, 4.2 / 3.4); return fosco(0xffffff, { map: t, roughness: 0.55 }); })());
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0.002, 1.5); piso.receiveShadow = true; peca('Piso', 0, 'fixo', piso);

  if (def === QUADRA) {
    const ab = def.aberturas, portal = (lw, lh, furo) => {                       // chapa com abertura em U invertido
      const f = new T.Shape(); f.moveTo(-lw / 2, 0); f.lineTo(-lw / 2, lh); f.lineTo(lw / 2, lh); f.lineTo(lw / 2, 0);
      f.lineTo(furo[0] / 2, 0); f.lineTo(furo[0] / 2, furo[1]); f.lineTo(-furo[0] / 2, furo[1]); f.lineTo(-furo[0] / 2, 0); f.closePath(); return f;
    };
    const u = a => x => { x.moveTo(X(-a[0] / 2), Y(0)); x.lineTo(X(-a[0] / 2), Y(a[1])); x.lineTo(X(a[0] / 2), Y(a[1])); x.lineTo(X(a[0] / 2), Y(0)); };
    // fundo
    const rf = new T.Shape(); rf.moveTo(-ab[4][0] / 2 - 0.1, 0); rf.lineTo(-ab[4][0] / 2 - 0.1, ab[4][1] + 0.1); rf.lineTo(ab[4][0] / 2 + 0.1, ab[4][1] + 0.1); rf.lineTo(ab[4][0] / 2 + 0.1, 0); rf.closePath();
    peca('Fundo', 0, 'fixo', chapa(rf, comLuz(fosco(cores.amarelo), u(ab[4]), 1.2), FUNDO));
    // molduras, do fundo para a frente
    for (let i = 4; i >= 0; i--) {
      const fora = i === 0 ? [W, H] : [ab[i - 1][0] + 0.2, ab[i - 1][1] + 0.1], mat = fosco(cores.amarelo);
      if (i > 0) comLuz(mat, u(ab[i - 1]), 1.5);
      peca('Moldura_' + (i + 1), 1, 'surge', chapa(portal(fora[0], fora[1], ab[i]), mat, -i * PASSO));
    }
    // quadra em rampa, com as linhas em perspectiva, e rede baixa
    // A rampa é um trapézio plano. As linhas são modeladas sobre ele (textura em trapézio distorce): u corre a largura, v vai da frente (0) ao fundo (1).
    const lf = ab[0][0], lb = ab[4][0], zf = FUNDO + 0.02;
    const P = (u, v, sobe = 0) => [(u - 0.5) * (lf + (lb - lf) * v), 0.004 + v * def.rampa + sobe, v * zf];
    const quad = cantos => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(cantos.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
    const quadra = new T.Group(), chao = new T.Mesh(quad([P(0, 0), P(1, 0), P(1, 1), P(0, 1)]), fosco(cores.amarelo)); chao.receiveShadow = true; quadra.add(chao);
    const branca = fosco(cores.branco, { roughness: 0.6 }), E = 0.004, du = 0.0032, dv = 0.02;
    const ao_longo = (u, v0, v1) => quadra.add(new T.Mesh(quad([P(u - du, v0, E), P(u + du, v0, E), P(u + du, v1, E), P(u - du, v1, E)]), branca));
    const atraves = (v, u0, u1, e = dv) => quadra.add(new T.Mesh(quad([P(u0, v - e, E), P(u1, v - e, E), P(u1, v + e, E), P(u0, v + e, E)]), branca));
    [0.07, 0.93].forEach(u => ao_longo(u, 0.05, 1));                 // laterais de duplas
    [0.2, 0.8].forEach(u => ao_longo(u, 0.05, 1));                   // laterais de simples
    atraves(0.07, 0.07 - du, 0.93 + du, 0.028);                      // linha de fundo
    atraves(0.56, 0.2, 0.8, 0.016);                                  // linha de saque
    ao_longo(0.5, 0.56, 1);                                          // linha central de saque
    ao_longo(0.5, 0.07, 0.13);                                       // marca central
    quadra.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    quadra.add(redeDe(lb, def.rede, FUNDO + 0.06, def.rampa, 0.035)); peca('Quadra_e_rede', 2, 'surge', quadra);
    // marca: Pecten, linhas de energia em neon e frase na viga
    const [cx, cy] = centroDoFundo(), zm = FUNDO + 0.04, neon = brilho(0xffffff, 2.6), marca = new T.Group();
    for (const l of linhasEnergia(cx, cy, def.pecten, def.linhas, retanguloDoFundo())) marca.add(tubo(l.pts, zm, def.linhas.raio, l.fechada, neon));
    peca('Linhas_de_energia', 3, 'surge', marca);
    peca('Pecten', 3, 'surge', pecten(def.pecten, cx, cy, zm + 0.03));
    peca('Frase', 3, 'surge', frase(def.frase.larg, 0, def.frase.y, 0.012));
  } else {
    const b = def.bola, r = b.d / 2, pl = def.planos.map(p => ({ ...p, sil: silhueta(p.pts) }));
    const traca = sil => x => { sil.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1])))); };
    const circulo = x => { x.moveTo(X(b.x + r), Y(b.y)); x.arc(X(b.x), Y(b.y), r / W * CW, 0, Math.PI * 2); };
    // fundo em madeira clara, com halo atrás da bola
    const rf = new T.Shape(); rf.moveTo(-W / 2, 0); rf.lineTo(-W / 2, H); rf.lineTo(W / 2, H); rf.lineTo(W / 2, 0); rf.closePath();
    peca('Fundo', 0, 'fixo', chapa(rf, comLuz(madeira(), circulo, 1.3), FUNDO));
    // bola: disco com textura de feltro e costura em LED
    const cf = document.createElement('canvas'); cf.width = cf.height = 512; const f = cf.getContext('2d'); f.fillStyle = '#f2c200'; f.fillRect(0, 0, 512, 512);
    let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 16000; i++) { f.strokeStyle = `rgba(${rnd() > 0.5 ? '255,236,120' : '170,120,0'},${0.05 + rnd() * 0.12})`; f.lineWidth = 0.6 + rnd(); const px = rnd() * 512, py = rnd() * 512, a = rnd() * 6.28, l = 3 + rnd() * 7; f.beginPath(); f.moveTo(px, py); f.quadraticCurveTo(px + Math.cos(a) * l, py + Math.sin(a) * l, px + Math.cos(a + 1) * l * 1.4, py + Math.sin(a + 1) * l * 1.4); f.stroke(); }
    const tf = new T.CanvasTexture(cf); tf.colorSpace = T.SRGBColorSpace; tf.wrapS = tf.wrapT = T.RepeatWrapping; tf.repeat.set(1.4, 1.4);
    const disco = new T.Shape(); disco.absarc(b.x, b.y, r, 0, Math.PI * 2, false);
    const bola = new T.Group(); bola.add(chapa(disco, comLuz(fosco(0xffffff, { map: tf, roughness: 0.95 }), traca(pl[0].sil), 0.9), -4 * PASSO));
    const costura = []; for (let i = 0; i <= 40; i++) { const k = i / 40, x = -0.97 + 1.94 * k; costura.push([b.x + x * r, b.y + (0.34 * Math.sin((k - 0.08) * Math.PI * 1.25 - 1.2) + 0.2) * r]); }
    bola.add(tubo(costura.filter(p => Math.hypot(p[0] - b.x, p[1] - b.y) < r * 0.985), -4 * PASSO + 0.012, 0.016, false, brilho(0xffffff, 2.2)));
    peca('Bola', 1, 'surge', bola);
    // morros
    pl.forEach((p, i) => {
      const forma = new T.Shape(); forma.moveTo(-W / 2, 0); p.sil.forEach(q => forma.lineTo(q[0], q[1])); forma.lineTo(W / 2, 0); forma.closePath();
      const mat = p.cor === 'madeira' ? madeira() : fosco(cores[p.cor]);
      if (i < pl.length - 1) comLuz(mat, traca(pl[i + 1].sil), 1.4);
      peca('Morro_' + (i + 1), 1, 'sobe', chapa(forma, mat, p.z));
    });
    peca('Rede', 2, 'sobe', redeDe(W - 0.1, def.rede, 0.08, 0, 0.045));
    const [px, py] = posPectenMorros(), a = def.pecten, zm = FUNDO + 0.05;
    peca('Pecten', 3, 'surge', pecten(a, px, py, zm));
    const capH = 0.05 * def.frase.larg, topo = H - def.margem;                    // topo das maiúsculas na mesma margem do Pecten
    peca('Frase', 3, 'surge', frase(def.frase.larg, W / 2 - def.margem - def.frase.larg / 2, topo - capH / 2 - 0.004, zm));
  }
  return { pecas, acende };
}
