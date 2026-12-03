# Guia Visual e Design System — CertificaFlow

Este documento é a especificação oficial de design, tokens, tipografia e diretrizes de interface do **CertificaFlow**.

---

## 1. Princípios de Design

1. **Autoridade Institucional**: Visual sóbrio, executivo e solene, condizente com certificações regulamentares de Segurança e Saúde no Trabalho (NR-1, NR-20, NR-35, CIPA).
2. **Anti-AI Slop**: Banimento absoluto de templates genéricos de IA (gradientes roxo/azul/âmbar cafonas, contornos flutuantes desnecessários, pílulas decorativas sem conteúdo).
3. **Dourado/Âmbar Banido**: O uso de dourado e amarelo foi 100% eliminado em prol de uma identidade corporativa própria e respeitável.
4. **Privacidade e LGPD**: CPF nunca é exibido por completo na interface pública ou nos lotes (`***.456.789-**`), preservando a dignidade dos titulares.
5. **Acessibilidade Universal**: Relação de contraste rigorosa (WCAG AA/AAA), suporte completo a telas touch (Pointer Events) e navegação com teclado e leitor de tela (`role="dialog"`, `role="status"`, `aria-live`).

---

## 2. Paleta Canônica de Cores

```css
@theme {
  --color-bg: #F5F8FB;             /* Fundo geral da aplicação (branco gelo azulado) */
  --color-surface: #FFFFFF;        /* Superfícies principais (branco puro) */
  --color-surface-2: #EAF1F7;      /* Superfícies secundárias e áreas agrupadoras */
  --color-surface-canvas: #E6EEF5; /* Área do canvas no estúdio de edição */
  --color-border: #CFDCE8;         /* Bordas estruturadas azul-cinza */
  --color-border-subtle: #E2ECF4;  /* Divisores internos suaves */
  --color-text: #0B1218;           /* Preto de apoio para títulos e texto principal */
  --color-text-muted: #4A5D6E;     /* Cinza-ardósia para metadados */
  --color-brand: #0D7A5F;          /* Verde Esmeralda institucional (marca e ações principais) */
  --color-brand-hover: #095E49;    /* Hover de botões verdes */
  --color-brand-soft: #E3F5EF;     /* Fundo verde suave para abas e badges */
  --color-brand-fg: #FFFFFF;       /* Texto branco sobre botão verde */
  --color-accent: #1D4ED8;         /* Azul Cobalto institucional (destaques e categorias) */
  --color-accent-hover: #1E40AF;   /* Hover do azul cobalto */
  --color-accent-soft: #E8F0FE;    /* Fundo azul gelo suave para badges e tags */
  --color-accent-text: #1D4ED8;    /* Azul cobalto legível sobre superfícies claras */
  --color-success: #0D7A5F;        /* Sucesso e validação regular */
  --color-danger: #C81E1E;         /* Alertas e certificados revogados */
  --color-info: #0369A1;           /* Informativos técnicos */
}
```

---

## 3. Tipografia

- **Interface:** `Geist Sans` para legibilidade moderna e neutra; `Geist Mono` para códigos alfanuméricos e hashes SHA-256.
- **Certificados:**
  - `Cinzel`: Tipografia solene e cerimonial em caixa alta para títulos oficiais de NRs e honra ao mérito.
  - `Playfair Display`: Tipografia com serifa clássica para homenagens e cursos executivos.
  - `Montserrat`: Tipografia geométrica elegante para subtítulos e dados técnicos.
- **Carregamento Otimizado:** Todas as fontes são providas nativamente pelo Next.js (`next/font/google`), eliminando qualquer dependência externa de `@import` bloqueante no CSS.

---

## 4. Responsividade e Ergonomia Mobile

- **Navbar**: Wordmark limpo, com gaveta colapsável em telas `< 768px`.
- **Biblioteca de Modelos**: Grid adaptativo (1 coluna em 375px, 2 colunas em 768px, 3 a 4 colunas em 1280px).
- **Estúdio de Edição**:
  - Em desktop (`lg:`): três colunas dedicadas (elementos, canvas central e inspetor).
  - Em mobile/tablet (`< lg`): barra de ferramentas inferior com gavetas deslizantes (bottom sheets) para elementos e propriedades, mantendo o canvas 100% interativo e sem esmagamento.
  - **Pointer Events**: Interação touch completa (`onPointerDown`, `onPointerMove`, `onPointerUp` com `setPointerCapture`) em smartphones e tablets.
