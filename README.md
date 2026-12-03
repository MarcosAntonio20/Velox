# VELOX — E-commerce de Periféricos Gamer

![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=181818)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=flat-square&logo=vite&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-BEM_Methodology-65B307?style=flat-square&logo=css3&logoColor=white)
![Status](https://img.shields.io/badge/Status-MVP_Acad%C3%AAmico-65B307?style=flat-square)

Plataforma web completa de comércio eletrônico especializado em **periféricos gamer de alta performance**, composta por uma **Vitrine B2C** (14 telas principais + páginas institucionais) e um **Painel Administrativo** (10 telas de gestão operacional).

> **Contexto Acadêmico:** Projeto desenvolvido como trabalho prático da disciplina **Usabilidade, Desenvolvimento Web, Mobile e Jogos**, ministrada pelo **Prof. José Carmino** na **Universidade São Judas Tadeu**.

---

## Sumário

- [Visão Geral e Proposta de Valor](#visão-geral-e-proposta-de-valor)
- [Funcionalidades Principais](#funcionalidades-principais)
- [Design System e Usabilidade](#design-system-e-usabilidade)
- [Arquitetura e Stack Tecnológica](#arquitetura-e-stack-tecnológica)
- [Estrutura de Diretórios](#estrutura-de-diretórios)
- [Modelagem de Dados](#modelagem-de-dados)
- [Como Executar Localmente](#como-executar-localmente)
- [Roadmap — Próximos Passos (Node.js + MySQL)](#roadmap--próximos-passos-nodejs--mysql)
- [Equipe de Desenvolvimento](#equipe-de-desenvolvimento)

---

## Visão Geral e Proposta de Valor

A **VELOX** foi concebida para resolver pontos de atrito comuns no varejo online de hardware e periféricos gamer:

- **Comparação Técnica Clara:** Fichas técnicas estruturadas com especificações detalhadas (marca, modelo, conectividade, peso, dimensões e destaques) e filtros por categoria, preço, avaliação e disponibilidade.
- **Jornada de Conversão Transparente:** Exibição imediata de descontos, parcelamento sem juros, ofertas do dia com contagem regressiva, cálculo de frete por CEP e aplicação dinâmica de cupons promocionais.
- **Operação Integrada:** Retaguarda administrativa conectada ao mesmo modelo de dados da vitrine para controle de catálogo, estoque mínimo, fluxo de pedidos, clientes, banners e avaliações.

---

## Funcionalidades Principais

### Área do Cliente (`StoreLayout`)
- **Home (`/`):** Banner hero carrossel, grid de 6 categorias em destaque (*Mouses, Teclados, Headsets, Monitores, Cadeiras e Microfones*), seção *Ofertas do Dia* com timer regressivo e faixa de diferenciais.
- **Catálogo & Busca (`/categoria/:slug` e `/busca`):** Filtragem combinada por marca, faixa de preço, avaliação em estrelas e estoque, além de ordenação e paginação.
- **Detalhes do Produto (`/produto/:slug`):** Galeria interativa com miniaturas, badge de disponibilidade, preço promocional, seletor de quantidade, especificações técnicas e produtos relacionados.
- **Carrinho & Checkout (`/carrinho` e `/checkout`):** Ajuste de quantidades em tempo real, simulação de frete por CEP, validação de cupons, checkout em 3 blocos (endereço, pagamento via PIX/Cartão/Boleto e resumo) e tela de confirmação (`/pedido-confirmado/:id`).
- **Área Logada (`/minha-conta`, `/minha-conta/pedidos` e `/lista-de-desejos`):** Gestão de dados cadastrais, endereços, favoritos e acompanhamento de pedidos com linha do tempo visual em 5 etapas (*Em processamento → Pagamento aprovado → Preparando → Enviado → Entregue*).
- **Páginas Institucionais:** *Quem Somos*, *Trabalhe Conosco* (com candidatura e anexo de currículo), *Política de Privacidade*, *Termos de Uso* e *Fale Conosco*.

### Painel Administrativo (`AdminLayout`)
- **Autenticação Restrita (`/admin/login`):** Controle de acesso segregado por perfil (`customer` vs. `admin`).
- **Produtos & Categorias (`/admin/produtos`, `/admin/categorias`):** CRUD completo de produtos, especificações técnicas 1:1, preços promocionais e visibilidade.
- **Gestão de Pedidos (`/admin/pedidos`):** Filtro rápido por status e atualização validada por máquina de estados.
- **Controle de Estoque (`/admin/estoque`):** Monitoramento comparativo entre saldo atual e estoque mínimo com alertas visuais e ajuste rápido.
- **Clientes, Cupons, Banners & Avaliações:** Bloqueio/desbloqueio de usuários, gestão de regras de cupons, ativação de banners da Home e moderação de avaliações.

---

## Design System e Usabilidade

A interface foi projetada com foco em **desktop (`container ≤ 1280px`)**, aplicando princípios de usabilidade, contraste e consistência visual:

- **Identidade Visual (`src/styles/variables.css`):** Paleta baseada em grafite escuro (`#181818` / `#2B2B2B`), fundo neutro (`#E2E4E3`), superfícies brancas (`#FFFFFF`) e verde-lima vibrante (`#65B307`) como cor primária e elemento de escaneabilidade (barra vertical verde de `4px` à esquerda dos títulos de seção).
- **CSS Puro com Metodologia BEM:** Estilização modular sem frameworks utilitários ou estilos inline, seguindo rigorosamente o padrão `.bloco__elemento--modificador`.
- **Componentização Reutilizável:** Biblioteca interna em `src/components/Ui/` (`Button`, `SectionCard`, `StatusBadge`, `StarRating`, `QuantityStepper`, `Pagination`, `Breadcrumb` e `ProductCard`).

---

## Arquitetura e Stack Tecnológica

- **Core:** React + TypeScript (`strict mode`) + Vite
- **Roteamento:** `react-router-dom`
- **Ícones:** `lucide-react`
- **Persistência Atual:** `localStorage` encapsulado por camada de serviços assíncronos (`Promise<T>`)

```text
[ Páginas & Layouts ] ──▶ [ Contexts (Auth, Cart, Wishlist) ] ──▶ [ Services (Promise<T>) ] ──▶ [ storage.ts / localStorage ]

## Projeto desenvolvido por:

* **Marcos Antonio Alves Borges**
* **Leonardo Santos Souza**
* **Guilherme de Jesus Fernandes**
* **Jhoel Edgar Choquehuanca Calderon**