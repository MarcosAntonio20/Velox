/* Banners */

import type { Banner } from '../../types';

export const banners: Banner[] = [
  {
    id: 1,
    title: 'Domine cada partida',
    subtitle: 'Mouses, teclados e headsets VELOX com até 20% OFF.',
    imageUrl: '/images/banners/banner-hero-perifericos.jpg',
    linkUrl: '/produtos',
    buttonLabel: 'Ver ofertas',
    position: 'hero',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 2,
    title: 'Setup completo, performance máxima',
    subtitle: 'Monitores de 144 Hz e cadeiras ergonômicas para jogar sem limites.',
    imageUrl: '/images/banners/banner-hero-setup.jpg',
    linkUrl: '/categorias/monitores',
    buttonLabel: 'Montar meu setup',
    position: 'hero',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 3,
    title: 'Use GAMER20 e ganhe 20% OFF',
    subtitle: 'Em compras acima de R$ 500,00. Válido até 31/12.',
    imageUrl: '/images/banners/banner-secundario-gamer20.jpg',
    linkUrl: '/produtos',
    buttonLabel: 'Aproveitar cupom',
    position: 'secondary',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 4,
    title: 'Frete com 50% de desconto',
    subtitle: 'Use o cupom FRETE50 em compras acima de R$ 200,00.',
    imageUrl: '/images/banners/banner-secundario-frete50.jpg',
    linkUrl: '/produtos',
    buttonLabel: 'Comprar agora',
    position: 'secondary',
    displayOrder: 4,
    isActive: true,
  },
];