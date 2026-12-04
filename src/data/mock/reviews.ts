/* Avaliações */

import type { Review } from '../../types';

export const reviews: Review[] = [
  {
    id: 1,
    productId: 1,
    userId: 2,
    rating: 5,
    title: 'Leve e preciso',
    comment:
      'Comprei para jogar FPS e o sensor responde muito bem. Muito leve e confortável para sessões longas.',
    isVerifiedPurchase: true,
    createdAt: '2026-09-20T18:10:00.000Z',
  },
  {
    id: 2,
    productId: 1,
    userId: 3,
    rating: 4,
    title: 'Ótimo pelo preço',
    comment:
      'Entrega rápida e o mouse é bem construído. Só senti falta de mais um botão lateral.',
    isVerifiedPurchase: true,
    createdAt: '2026-10-15T13:45:00.000Z',
  },
  {
    id: 3,
    productId: 1,
    userId: 4,
    rating: 5,
    title: 'Melhor custo-benefício',
    comment:
      'Já usei mouses bem mais caros e este não deixa a desejar. A iluminação verde combina com meu setup.',
    isVerifiedPurchase: false,
    createdAt: '2026-10-30T21:05:00.000Z',
  },
  {
    id: 4,
    productId: 3,
    userId: 5,
    rating: 5,
    title: 'Switches muito gostosos',
    comment:
      'O toque é macio e silencioso para um teclado mecânico. A estrutura é firme e o RGB é muito bonito.',
    isVerifiedPurchase: true,
    createdAt: '2026-10-12T11:20:00.000Z',
  },
  {
    id: 5,
    productId: 3,
    userId: 2,
    rating: 4,
    title: 'Ótimo teclado de entrada',
    comment:
      'Excelente para quem está migrando do teclado de membrana. Chegou bem embalado e funcionou de primeira.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-10T16:30:00.000Z',
  },
  {
    id: 6,
    productId: 5,
    userId: 3,
    rating: 4,
    title: 'Som imersivo',
    comment:
      'O áudio é bem encorpado e as almofadas são confortáveis. O microfone captura bem a voz em partidas online.',
    isVerifiedPurchase: true,
    createdAt: '2026-11-08T20:15:00.000Z',
  },
  {
    id: 7,
    productId: 5,
    userId: 5,
    rating: 5,
    title: 'Confortável e resistente',
    comment:
      'Uso todos os dias há semanas e não incomoda nas orelhas. O acabamento transmite muita qualidade.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-13T09:40:00.000Z',
  },
  {
    id: 8,
    productId: 7,
    userId: 3,
    rating: 5,
    title: 'Fluidez impressionante',
    comment:
      'A diferença para um monitor de 60 Hz é gritante. Cores boas e sem vazamento de luz perceptível.',
    isVerifiedPurchase: true,
    createdAt: '2026-11-07T22:00:00.000Z',
  },
  {
    id: 9,
    productId: 7,
    userId: 4,
    rating: 4,
    title: 'Excelente para competitivo',
    comment:
      'Tela nítida e resposta rápida. A base poderia ser um pouco mais firme, mas nada que atrapalhe.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-14T19:25:00.000Z',
  },
  {
    id: 10,
    productId: 9,
    userId: 3,
    rating: 4,
    title: 'Confortável para o dia todo',
    comment:
      'O encosto reclina bem e o acabamento é bonito. A montagem leva cerca de 30 minutos.',
    isVerifiedPurchase: true,
    createdAt: '2026-10-18T14:50:00.000Z',
  },
  {
    id: 11,
    productId: 9,
    userId: 6,
    rating: 5,
    title: 'Muito acima do esperado',
    comment:
      'Comecei a trabalhar de casa e ela salvou minhas costas. Os ajustes são simples e firmes.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-11T08:35:00.000Z',
  },
  {
    id: 12,
    productId: 11,
    userId: 6,
    rating: 5,
    title: 'Voz limpa e cheia',
    comment:
      'Instalei e já saí gravando, sem precisar de driver. Meus amigos notaram a diferença na hora.',
    isVerifiedPurchase: true,
    createdAt: '2026-11-12T17:10:00.000Z',
  },
  {
    id: 13,
    productId: 11,
    userId: 2,
    rating: 4,
    title: 'Ótimo para streaming',
    comment:
      'Captação limpa e o tripé que acompanha é prático. Recomendo usar o filtro anti-pop em ambientes barulhentos.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-15T12:00:00.000Z',
  },
  {
    id: 14,
    productId: 2,
    userId: 4,
    rating: 5,
    title: 'Sem fio de verdade',
    comment:
      'Zero atraso nas partidas e a bateria dura a semana inteira. Valeu cada centavo.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-09T15:45:00.000Z',
  },
  {
    id: 15,
    productId: 4,
    userId: 6,
    rating: 4,
    title: 'Compacto e firme',
    comment:
      'O formato TKL libera muito espaço na mesa para mover o mouse. O toque tátil é ótimo para digitar.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-12T10:20:00.000Z',
  },
  {
    id: 16,
    productId: 6,
    userId: 3,
    rating: 5,
    title: 'Liberdade sem perder qualidade',
    comment:
      'A conexão é estável e o áudio é muito bom. A bateria dura bem mais do que eu esperava.',
    isVerifiedPurchase: false,
    createdAt: '2026-11-16T18:30:00.000Z',
  },
];