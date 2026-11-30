import { Gem, Sparkles, Target, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../../../components/Ui/SectionCard/SectionCard';
import { StoreLayout } from '../../../layouts/StoreLayout/StoreLayout';
import { getCategories, getProducts } from '../../../services/productService';
import type { Category, Product } from '../../../types';
import { classNames } from '../../../utils/helpers';
import './quemSomos.css';

interface Metric {
  value: string;
  label: string;
}

interface Pillar {
  title: string;
  description: string;
  icon: LucideIcon;
}

interface Differential {
  title: string;
  description: string;
}

/** Slugs das categorias exibidas no banner, na ordem em que aparecem (headset, teclado, mouse). */
const HERO_CATEGORY_SLUGS = ['headsets', 'teclados', 'mouses'];

const METRICS: Metric[] = [
  { value: '+50 mil', label: 'clientes' },
  { value: '+500', label: 'produtos' },
  { value: '4,8★', label: 'avaliação' },
];

const PILLARS: Pillar[] = [
  {
    title: 'Missão',
    description:
      'Oferecer periféricos de qualidade que elevem o desempenho e a experiência de cada jogador, com preço justo e atendimento de confiança.',
    icon: Target,
  },
  {
    title: 'Visão',
    description:
      'Ser a loja de periféricos gamer mais lembrada pelos brasileiros, reconhecida pela inovação e pela confiança.',
    icon: Gem,
  },
  {
    title: 'Valores',
    description:
      'Transparência, paixão por tecnologia, respeito ao cliente e melhoria contínua em tudo o que fazemos.',
    icon: Sparkles,
  },
];

const DIFFERENTIALS: Differential[] = [
  { title: 'Envio rápido', description: 'Entrega para todo o Brasil' },
  { title: 'Produtos originais', description: 'Garantia do fabricante' },
  { title: 'Compra segura', description: 'Pagamento protegido' },
  { title: 'Suporte especializado', description: 'Ajuda em todas as etapas' },
];

/**
 * Escolhe até 3 produtos em destaque, um por categoria (na ordem de HERO_CATEGORY_SLUGS).
 * Se alguma categoria não tiver destaque, completa com os demais destaques.
 */
function pickHeroProducts(featured: Product[], categories: Category[]): Product[] {
  const picked: Product[] = [];

  HERO_CATEGORY_SLUGS.forEach((slug) => {
    const category = categories.find((item) => item.slug === slug);
    const product = category
      ? featured.find((item) => item.categoryId === category.id && !picked.includes(item))
      : undefined;

    if (product) {
      picked.push(product);
    }
  });

  featured.forEach((product) => {
    if (picked.length < HERO_CATEGORY_SLUGS.length && !picked.includes(product)) {
      picked.push(product);
    }
  });

  return picked;
}

export function QuemSomos() {
  const [heroProducts, setHeroProducts] = useState<Product[]>([]);

  useEffect(() => {
    let isCancelled = false;

    Promise.all([getProducts({ featuredOnly: true, sortBy: 'featured' }), getCategories()])
      .then(([featured, categories]) => {
        if (!isCancelled) {
          setHeroProducts(pickHeroProducts(featured, categories));
        }
      })
      .catch(() => {
        // O banner funciona sem os produtos: apenas não exibe os cartões de destaque.
        if (!isCancelled) {
          setHeroProducts([]);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <StoreLayout>
      <div className="quem-somos">
        {/* ------------------------------------------------------------------
            Banner
            ------------------------------------------------------------------ */}
        <section className="quem-somos__hero">
          <span className="quem-somos__hero-triangle" aria-hidden="true" />
          <span className="quem-somos__hero-stripe" aria-hidden="true" />

          <div className="quem-somos__hero-text">
            <h1 className="quem-somos__hero-title">Quem Somos</h1>
            <p className="quem-somos__hero-subtitle">Periféricos que elevam seu jogo</p>
          </div>

          {heroProducts.length > 0 ? (
            <ul className="quem-somos__hero-products">
              {heroProducts.map((product, index) => (
                <li
                  key={product.id}
                  className={classNames(
                    'quem-somos__hero-product',
                    index === 1 && 'quem-somos__hero-product--lowered',
                  )}
                >
                  <Link
                    className="quem-somos__hero-product-link"
                    to={`/produto/${product.slug}`}
                    aria-label={product.name}
                  >
                    <img
                      className="quem-somos__hero-product-image"
                      src={product.imageUrl}
                      alt=""
                      loading="lazy"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* ------------------------------------------------------------------
            Conheça a VELOX + métricas
            ------------------------------------------------------------------ */}
        <div className="quem-somos__intro">
          <SectionCard title="Conheça a VELOX">
            <p className="quem-somos__text">
              A VELOX nasceu da paixão por jogos e tecnologia. Somos uma loja de periféricos para
              computador que reúne mouses, teclados, monitores, headsets, cadeiras e microfones
              selecionados para quem leva o jogo a sério. Nosso objetivo é simples: entregar
              desempenho, qualidade e uma experiência de compra fácil do início ao fim.
            </p>
          </SectionCard>

          <ul className="quem-somos__metrics">
            {METRICS.map((metric) => (
              <li key={metric.label} className="quem-somos__metrics-item">
                <SectionCard className="quem-somos__metric">
                  <div className="quem-somos__metric-content">
                    <span className="quem-somos__metric-value">{metric.value}</span>
                    <span className="quem-somos__metric-label">{metric.label}</span>
                  </div>
                </SectionCard>
              </li>
            ))}
          </ul>
        </div>

        {/* ------------------------------------------------------------------
            Missão, Visão e Valores
            ------------------------------------------------------------------ */}
        <ul className="quem-somos__pillars">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;

            return (
              <li key={pillar.title} className="quem-somos__pillars-item">
                <SectionCard className="quem-somos__pillar">
                  <span className="quem-somos__pillar-icon">
                    <Icon className="quem-somos__pillar-icon-svg" aria-hidden="true" />
                  </span>
                  <h2 className="quem-somos__pillar-title">{pillar.title}</h2>
                  <p className="quem-somos__text">{pillar.description}</p>
                </SectionCard>
              </li>
            );
          })}
        </ul>

        {/* ------------------------------------------------------------------
            Nossos diferenciais
            ------------------------------------------------------------------ */}
        <section className="quem-somos__differentials">
          <h2 className="quem-somos__section-title">Nossos diferenciais</h2>

          <ul className="quem-somos__differentials-list">
            {DIFFERENTIALS.map((differential) => (
              <li key={differential.title} className="quem-somos__differentials-item">
                <SectionCard className="quem-somos__differential">
                  <h3 className="quem-somos__differential-title">{differential.title}</h3>
                  <p className="quem-somos__differential-text">{differential.description}</p>
                </SectionCard>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </StoreLayout>
  );
}