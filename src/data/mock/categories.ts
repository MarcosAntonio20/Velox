/* Categorias */

import type { Category } from '../../types';
import { getProductImage } from './images';

export const categories: Category[] = [
  {
    id: 1,
    name: 'Mouses',
    slug: 'mouses',
    description: 'Mouses gamers de alta precisão, com e sem fio.',
    imageUrl: getProductImage('Mouse_Gamer_VELOX_V1_Superior.png'),
    isActive: true,
  },
  {
    id: 2,
    name: 'Teclados',
    slug: 'teclados',
    description: 'Teclados mecânicos com switches rápidos e iluminação RGB.',
    imageUrl: getProductImage('Teclado_Mecânico_VELOX_T1_Superior.png'),
    isActive: true,
  },
  {
    id: 3,
    name: 'Headsets',
    slug: 'headsets',
    description: 'Headsets com áudio imersivo e microfone com cancelamento de ruído.',
    imageUrl: getProductImage('velox_headset_1_frente.png'),
    isActive: true,
  },
  {
    id: 4,
    name: 'Monitores',
    slug: 'monitores',
    description: 'Monitores com alta taxa de atualização e tempo de resposta de 1 ms.',
    imageUrl: getProductImage('Monitor_Gamer_Velox_M1_Frontal.png'),
    isActive: true,
  },
  {
    id: 5,
    name: 'Cadeiras',
    slug: 'cadeiras',
    description: 'Cadeiras ergonômicas para longas sessões de jogo e trabalho.',
    imageUrl: getProductImage('velox_cadeira_1_frente.png'),
    isActive: true,
  },
  {
    id: 6,
    name: 'Microfones',
    slug: 'microfones',
    description: 'Microfones para streaming, podcast e comunicação em partidas.',
    imageUrl: getProductImage('Microfone_Condensador_VELOX_MC1_Frontal.png'),
    isActive: true,
  },
];