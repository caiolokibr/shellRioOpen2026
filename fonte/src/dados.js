// Conteúdo e geometria da apresentação. Coordenadas no sistema do 3D exportado:
// x = ao longo da fachada (oeste negativo), y = altura, z = profundidade (frente/corredor positivo).

export const AREAS = [
  {
    id: 'skee', nome: 'Skee-ball de raquete',
    texto: 'Duas pistas lado a lado que sobem em curva até o teto. Cada pessoa da dupla joga numa pista, com raquete, e os alvos pontuam como no tênis: 15, 30 e 40.',
    medida: '2 pistas de 3,40 × 1,46 m · rede do piso ao teto',
    planta: [-7.4, -3.98, -2.42, 0.55], rotulo: [-5.7, -0.95],
    cam: { pos: [-1.3, 1.55, 1.9], alvo: [-5.1, 1.37, -0.67], fov: 62 },
  },
  {
    id: 'pinball', nome: 'Pinball digital',
    texto: 'Mesa de tênis em tela, gabinete envelopado em amarelo e vermelho e pernas mais curtas, com banco para jogar sentado. Ao lado, uma parede com 32 raquetes amarelas.',
    medida: 'Pinball de 1,42 × 0,78 m',
    planta: [-7.41, -6.0, 1.28, 2.04], rotulo: [-6.7, 1.66],
    cam: { pos: [-3.3, 1.5, 3.6], alvo: [-6.7, 1.29, 1.15], fov: 54 },
  },
  {
    id: 'bolas', nome: 'Parede de bolas',
    texto: 'Cerca de 4.200 bolas de tênis formam o fundo amarelo do estande. Sobre elas, a frase da campanha e um desenho em neon com o horizonte do Rio.',
    medida: '6,03 × 3,45 m',
    planta: [-3.98, -1.37, -2.42, -1.95], rotulo: [-2.7, -2.18], faixa: [-7.4, -1.37, -2.425, -2.34],
    cam: { pos: [-3.3, 1.6, 2.7], alvo: [-3.7, 1.75, -2.3], fov: 60 },
  },
  {
    id: 'tvs', nome: 'Parede de TVs',
    texto: 'Dezesseis telas em carcaça de TV antiga, numa grade de 4 por 4, alternando cenas do Rio, lances de tênis e conteúdo da Shell.',
    medida: '4,34 × 3,45 m',
    planta: [-1.37, 2.97, -2.42, -2.08], rotulo: [0.8, -2.25],
    cam: { pos: [0.8, 1.55, 2.4], alvo: [0.8, 1.7, -2.3], fov: 58 },
  },
  {
    id: 'cortica', nome: 'Mural de polaroids',
    texto: 'Parede de cortiça imantada com polaroids, sob o neon que fecha a ideia do estande: quem joga junto ganha junto.',
    medida: '2,19 × 3,45 m',
    planta: [2.97, 5.16, -2.42, -1.95], rotulo: [4.06, -2.18], faixa: [2.97, 5.16, -2.425, -2.38],
    cam: { pos: [3.3, 1.55, 1.3], alvo: [4.05, 1.75, -2.4], fov: 55 },
  },
  {
    id: 'fliperamas', nome: 'Fliperamas',
    texto: 'Dois gabinetes locados, envelopados em vermelho, cada um com um globo de concha no topo. A cenografia cita as antigas bombas de combustível da Shell.',
    medida: '2 gabinetes de 0,62 × 0,75 × 1,80 m',
    planta: [4.33, 5.08, -0.84, 0.5], rotulo: [4.7, -0.17],
    cam: { pos: [1.7, 1.5, 1.4], alvo: [4.5, 1.31, -0.33], fov: 60 },
  },
  {
    id: 'loja', nome: 'Loja e balcão',
    texto: 'Parede curva amarela com prateleiras e um balcão branco para a entrega dos brindes: viseira, faixa de cabeça, munhequeira e bolsa esportiva.',
    medida: 'Balcão de 2,34 × 0,58 × 1,04 m',
    planta: [5.16, 7.435, 0.9, 2.5], rotulo: [6.3, 1.45],
    cam: { pos: [4.7, 1.6, 6.3], alvo: [6.1, 1.41, 1.92], fov: 46 },
  },
  {
    id: 'centro', nome: 'Garra de bolinhas', variante: {
      garra: {
        nome: 'Garra de bolinhas',
        texto: 'Máquina de pegar bolas de tênis junto à coluna central, com os controles virados para dentro do estande.',
        medida: '1,10 × 1,27 × 2,00 m', planta: [-0.554, 0.554, 1.036, 2.31], rotulo: [0, 1.67],
      },
      hockey: {
        nome: 'Air hockey de tênis',
        texto: 'Mesa pequena com tampo cor de saibro, marcação de quadra e uma mini rede no meio. O disco é uma bola de tênis vista de cima.',
        medida: '1,50 × 0,80 × 0,80 m', planta: [-0.098, 1.684, 0.433, 1.443], rotulo: [0.79, 0.94],
      },
    },
    texto: '', medida: '', planta: [-0.554, 0.554, 1.036, 2.31], rotulo: [0, 1.67],
    cam: { pos: [3.1, 1.85, 5.3], alvo: [0.4, 0.9, 1.4], fov: 48 },
  },
];

export const GERAL = { id: 'geral', nome: 'Visão geral', cam: { pos: [0, 3.2, 17.0], alvo: [0, 1.45, 0], fov: 45 } };

// Câmera da construção, um quadro por passo. O último coincide com a câmera do render frontal.
export const QUADROS = [
  { pos: [0, 14.5, 8.2], alvo: [0, 0, 0.2], fov: 40 },
  { pos: [-11.5, 8.0, 13.0], alvo: [0, 1.0, 0], fov: 40 },
  { pos: [-9.8, 4.6, 12.2], alvo: [-0.4, 1.4, -0.4], fov: 44 },
  { pos: [9.6, 3.8, 12.4], alvo: [0.4, 1.3, -0.4], fov: 44 },
  { pos: [4.4, 2.7, 13.6], alvo: [0.3, 1.6, 0], fov: 46 },
  { pos: [0, 2.0, 13.8], alvo: [0, 1.6, 0], fov: 48 },
  { pos: [0, 2.0, 13.8], alvo: [0, 1.6, 0], fov: 48 },      // render final: mesmo enquadramento do passo anterior, para a imagem entrar sem salto
];

// Fase de cada peça do modelo: [prefixo do nome, fase, modo de entrada]
export const FASES = [
  ['Piso', 0, 'fixo'], ['V2_Piso', 0, 'fixo'],
  ['Parede_', 1, 'sobe'], ['Coluna_central', 1, 'sobe'], ['Testeira_IMM', 1, 'desce'], ['V2_Testeira_amarela', 1, 'desce'],
  ['V2_Deposito', 1, 'sobe'],
  ['V2_Parede_', 2, 'sobe'], ['V2_Cortica_paredes', 2, 'sobe'], ['V2_Loja_parede', 2, 'sobe'], ['V2_Loja_prateleiras', 2, 'surge'],
  ['V2_Balcao', 2, 'sobe'], ['V2_Skee_pistas', 2, 'sobe'], ['V2_Faixa_fundo', 2, 'desce'],
  ['V2_Skee_alvos', 3, 'surge'], ['V2_Skee_pontos', 3, 'surge'], ['V2_Skee_rede', 3, 'sobe'],
  ['V2_Pinball', 3, 'surge'], ['V2_Posto', 3, 'surge'], ['V2_Garra', 3, 'surge'], ['V2_Air_hockey', 3, 'surge'], ['V2_Loja_brindes', 3, 'surge'],
  ['V2_Pecten', 4, 'surge'], ['V2_Testeira_frase', 4, 'surge'], ['V2_Texto', 4, 'surge'], ['V2_Neon', 4, 'surge'], ['V2_Cortica_frase', 4, 'surge'],
  ['V2_Polaroids', 4, 'surge'], ['V2_Imas', 4, 'surge'], ['V2_Skee_fitas', 4, 'surge'],
  ['V2_Teto', 5, 'desce'], ['V2_Luminarias', 5, 'desce'],
];

export const RENDERS = [      // galeria do fim: [arquivo em img/, legenda]
  ['render-frontal', 'Estande, visto do corredor'], ['render-3q-leste', 'Estande, lado leste'], ['render-3q-oeste', 'Estande, lado oeste'], ['render-skee', 'Skee-ball de raquete'],
  ['render-pinball', 'Pinball digital'], ['render-tvs', 'Parede de TVs'], ['render-posto', 'Fliperamas'], ['render-loja', 'Loja e balcão'],
  ['ig-final', 'Instagramável'], ['parede-a-final', 'Corcovado Club, parede versão A'], ['parede-b-final', 'Corcovado Club, parede versão B'], ['corcovado-abertura', 'Corcovado Club, a troca de lado'],
  ['jogo-tela-copacabana', 'Jogo do fliperama, Copacabana'], ['jogo-tela-arpoador', 'Jogo do fliperama, Arpoador'], ['jogo-tela-pao-de-acucar', 'Jogo do fliperama, Pão de Açúcar'], ['jogo-tela-lapa', 'Jogo do fliperama, Lapa'],
  ['jogo-skee', 'Skee-ball de raquete'], ['jogo-garra', 'Pega-bolinha'], ['brindes-uso', 'Brindes em uso'], ['brinde-viseira-uso', 'Viseira em uso'], ['brinde-bolsa-uso', 'Bolsa esportiva em uso'],
  ['brinde-munhequeira', 'Munhequeira'], ['brinde-testeira', 'Testeira'], ['brinde-viseira', 'Viseira'], ['brinde-garrafa', 'Garrafa'], ['brinde-sacola', 'Sacochila'], ['brinde-bolsa', 'Bolsa esportiva'], ['brinde-kit', 'Kit do convidado'],
];

// Marcação do piso na planta (x0, z0, x1, z1)
export const LINHAS = [
  [-2.7, -1.91, 4.3, -1.91], [-2.7, 2.14, 4.3, 2.14], [-2.7, -1.91, -2.7, 2.14], [4.3, -1.91, 4.3, 2.14],
  [-2.7, -1.36, 4.3, -1.36], [-2.7, 1.59, 4.3, 1.59], [-0.95, -1.36, -0.95, 1.59], [2.55, -1.36, 2.55, 1.59], [-0.95, 0.12, 2.55, 0.12],
  [-7.2, 0.57, -2.83, 0.57], [-7.2, 2.17, -2.83, 2.17], [-7.2, 0.57, -7.2, 2.17], [-2.83, 0.57, -2.83, 2.17], [-5.25, 0.57, -5.25, 2.17], [-5.25, 1.37, -2.83, 1.37],
];

// Instagramável (versão compacta). Coordenadas recentradas no meio da base: x ao longo da frente, z positivo para a frente.
export const IG = {
  centro: [19.75, 0.54],
  caixa: { x: [-1.65, 2.08], y: [0, 4.15], z: [-1.0, 2.0] },
  itens: [
    {
      id: 'quadra', nome: 'Quadra de saibro',
      texto: 'Base elevada com piso cor de saibro e a marcação de uma quadra em miniatura. É onde a dupla pisa para a foto.',
      medida: '3,30 × 2,00 m · 8 cm de altura',
      planta: [-1.649, 1.656, -1.004, 0.996], rotulo: [-1.2, 0.33],
    },
    {
      id: 'portal', nome: 'Portal de rede',
      texto: 'Uma rede de tênis desmontada em duas peças de moldura e tela metálicas. O arco enquadra quem posa e leva a frase da campanha em neon.',
      medida: '2,87 m de largura · 2,75 m de altura',
      planta: [-1.5, -0.86, -0.36, 0.1], rotulo: [-1.18, -0.1],
    },
    {
      id: 'raquete', nome: 'Raquete gigante',
      texto: 'Raquete de mais de 4 metros, inclinada no momento da batida, com a cabeça no contorno do Pecten. O cabo fica na altura das mãos, para a dupla segurar junta.',
      medida: '4,14 m de altura · cabeça de 2,38 m',
      planta: [-0.32, 2.08, -0.34, 0.03], rotulo: [0.13, -0.15],
    },
    {
      id: 'bola', nome: 'Bola gigante',
      texto: 'A bola fica presa às cordas, no alto, a mais de 3 metros do piso. É o ponto para onde a foto aponta.',
      medida: '85 cm de diâmetro',
      planta: [1.04, 1.89, -0.1, 0.746], rotulo: [1.46, 0.33],
    },
    {
      id: 'rampa', nome: 'Rampa de acesso',
      texto: 'Entrada pela frente, em rampa, para quem chega de cadeira de rodas ou com carrinho de bebê.',
      medida: '1,50 × 1,00 m',
      planta: [-1.55, -0.05, 0.996, 1.996], rotulo: [-0.8, 1.5],
    },
  ],
  // Linhas brancas da quadra (x0, z0, x1, z1)
  linhas: [
    [-1.549, -0.904, 1.556, -0.904], [-1.549, 0.896, 1.556, 0.896], [-1.549, -0.904, -1.549, 0.896], [1.556, -0.904, 1.556, 0.896],
    [-1.549, -0.664, 1.556, -0.664], [-1.549, 0.656, 1.556, 0.656], [-0.833, -0.664, -0.833, 0.656], [0.84, -0.664, 0.84, 0.656], [-0.833, -0.004, 0.84, -0.004],
    [-1.549, -0.004, -1.481, -0.004], [1.488, -0.004, 1.556, -0.004],
  ],
  // Câmera da construção. O último quadro é a câmera do render (lente de 32 mm).
  quadros: [
    { pos: [0.3, 6.2, 4.6], alvo: [0.05, 0.1, 0.5], fov: 40, caixa: { x: [-1.65, 1.66], y: [0, 0.1], z: [-1.0, 2.0] } },
    { pos: [-5.0, 3.0, 6.2], alvo: [0.0, 1.3, 0.2], fov: 40, caixa: { x: [-1.65, 1.66], y: [0, 2.8], z: [-1.0, 2.0] } },
    { pos: [5.0, 2.7, 7.6], alvo: [0.3, 2.0, 0], fov: 42 },
    { pos: [1.7, 1.9, 8.2], alvo: [0.25, 2.05, 0], fov: 42 },
    { pos: [-1.0, 1.5, 6.76], alvo: [0.13, 2.065, -0.023], fov: 35.1, render: true, lente: 32 },
  ],
  fases: [
    ['IGc_Base', 0, 'fixo'], ['IGc_Rampa', 0, 'fixo'],
    ['IGc_Rede_portal', 1, 'sobe'],
    ['IGc_Raquete', 2, 'sobe'], ['IGc_Bola', 2, 'desce'],
    ['IGc_Frase', 3, 'surge'], ['IGc_Pecten', 3, 'surge'],
  ],
};
