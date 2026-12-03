# 🎓 CertificaFlow

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.3.0-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**Plataforma corporativa de design visual, emissão massiva em lote e verificação pública de autenticidade para certificados de treinamentos regulamentares (NRs) e corporativos.**

[Funcionalidades](#-funcionalidades-principais) •
[Design System](#-design-system-e-identidade-visual) •
[Arquitetura](#-arquitetura-e-segurança-lgpd) •
[Início Rápido](#-início-rápido) •
[Testes & CI](#-testes-e-qualidade) •
[Deploy](#-deploy-na-vercel)

</div>

---

## 📌 Visão Geral

O **CertificaFlow** é uma solução completa para centros de capacitação técnica, consultorias de Segurança e Saúde no Trabalho (SST), departamentos de RH e instituições de ensino. 

Diferente de geradores genéricos baseados em navegadores automatizados (Puppeteer/Chromium), o CertificaFlow adota um **motor vetorial puro em memória (`pdf-lib`)** combinado com processamento client-side seguro. Isso viabiliza a geração de centenas de certificados em segundos com **custo de infraestrutura praticamente zero**, **alta fidelidade de impressão** e **conformidade integral com a LGPD**.

---

## ✨ Funcionalidades Principais

### 1. 🎨 Estúdio Visual de Design (`/editor`)
- **Proporção A4 Milimétrica:** Alternância instantânea entre modos Paisagem (297×210mm) e Retrato (210×297mm).
- **Suporte Tátil & Mobile:** Manipulação completa por gestos touch e mouse via **Pointer Events** nativos (`onPointerDown`, `setPointerCapture`, `touch-action: none`).
- **Ergonomia Responsiva:** Em smartphones e tablets (`< lg`), os menus de elementos e propriedades são apresentados em gavetas inferiores deslizantes (*bottom sheets*), mantendo a área do canvas desobstruída.
- **Tipografia Solene:** Fontes clássicas para certificados formais (Cinzel, Playfair Display, Montserrat) integradas via `next/font` sem dependências externas bloqueantes.
- **Elementos Vetoriais:** Inserção de títulos cerimoniais, parágrafos regulamentares com tags dinâmicas, molduras institucionais duplas, linhas de assinatura e matrizes de QR Code.
- **Histórico & Atalhos:** Suporte a Undo/Redo (`Ctrl+Z` / `Ctrl+Y`), duplicação rápida (`Ctrl+D`), exclusão (`Delete`) e salvamento com atalho (`Ctrl+S`).

### 2. ⚡ Geração de Certificados em Lote (`/lotes`)
- **Parser de Planilhas Universal:** Suporte a arquivos `.xlsx`, `.xls` e `.csv` delimitados por vírgula ou ponto e vírgula (padrão brasileiro/Excel), com conversão exata de números seriais de data.
- **Mapeamento De-Para Inteligente:** Reconhecimento automático de cabeçalhos acentuados e maiúsculos (`NOME`, `CPF`, `CURSO`, `CARGA HORÁRIA`, `DATA`).
- **Validação Prévia Robusta:** Limite estrito de segurança de 15 MB por arquivo com tabela de conferência dos participantes antes do disparo.
- **Arquitetura Não-Bloqueante:** Processamento por *chunking* com liberação cooperativa da thread (`setTimeout(0)`), garantindo barra de progresso fluida em tempo real e cancelamento imediato via `AbortController`.
- **Prevenção de Colisão em ZIP:** Desduplicação automática de nomes de arquivo no pacote `.zip` gerado pelo `JSZip`.

### 3. 🔍 Portal de Verificação Pública (`/verificar`)
- **Validação Criptográfica Real:** Consulta em tempo real de autenticidade através de códigos normalizados Crockford Base32 (`CF-ANO-XXXX-XXXX`).
- **Distinção Transparente de Status:** Identificação visual inequívoca entre certificados **Válidos/Regulares** e **Revogados**, apresentando motivo de revogação caso aplicável.
- **Assinatura Digital SHA-256:** Exibição do hash criptográfico único do documento para conferência pericial.
- **Zero Exposição de Dados Pessoais:** O CPF do colaborador **nunca** é exibido publicamente ou trafegado nas rotas de consulta pública.

### 4. 📚 Biblioteca de Modelos (`/`)
- Gerenciamento completo de modelos corporativos com armazenamento em `localStorage` resiliente a quotas (`StorageQuotaError`).
- Duplicação de modelos com um clique, arquivamento para desativação temporária e exportação/importação em arquivos `.json` padronizados.

---

## 🏛️ Design System e Identidade Visual

O CertificaFlow segue um padrão de **Design System Executivo**, projetado para transmitir autoridade técnica, sobriedade e conformidade legal, com **banimento total de gradientes artificiais, sombras coloridas e tons dourados/âmbar**:

| Token | Valor Hex | Função Semântica |
| :--- | :--- | :--- |
| `--color-bg` | `#F5F8FB` | Fundo geral da aplicação (branco gelo com leve matiz azulado) |
| `--color-surface` | `#FFFFFF` | Superfícies principais (branco puro em cards, modais e formulários) |
| `--color-surface-2` | `#EAF1F7` | Superfícies secundárias (filtros, cabeçalhos de tabela) |
| `--color-surface-canvas` | `#E6EEF5` | Área de trabalho do estúdio de edição (com grid pontilhado azul) |
| `--color-border` | `#CFDCE8` | Bordas e divisores estruturais limpos |
| `--color-text` | `#0B1218` | **Preto de apoio** para títulos e texto principal de altíssimo contraste |
| `--color-text-muted` | `#4A5D6E` | Metadados e rótulos secundários |
| `--color-brand` | `#0D7A5F` | **Verde Esmeralda** (identidade da marca e ações primárias) |
| `--color-accent` | `#1D4ED8` | **Azul Cobalto** (destaques, etapas, categorias e navegação) |
| `--color-success` | `#0D7A5F` | Confirmações e certificados com status regular |
| `--color-danger` | `#C81E1E` | Erros, exclusões e certificados revogados |

Consulte o documento completo em [docs/DESIGN.md](docs/DESIGN.md).

---

## 🔒 Arquitetura e Segurança (LGPD)

O sistema foi desenhado sob o princípio de **Privacy by Design** em estrita observância à Lei Geral de Proteção de Dados (Lei nº 13.709/2018):

```
┌─────────────────────────────────────────────────────────────┐
│                       NAVEGADOR                             │
│  Planilha XLSX com CPF completo                             │
│       │                                                     │
│       ▼                                                     │
│  Mascaramento local (***.456.789-**)                        │
│       │                                                     │
│       ├─────────► Geração do PDF vetorial (pdf-lib)         │
│       │           com matriz QR Code e Hash SHA-256         │
│       │                                                     │
│       └─────────► Payload de Registro para o Servidor:      │
│                   { code, documentHash, recipientName,      │
│                     courseName, workload, issueDate }       │
│                     *(NENHUM CPF É TRANSMITIDO)*            │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP POST /api/certificados/registrar
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                  NEXT.JS SERVER / VERCEL                    │
│  - Validação estrita de schema                              │
│  - Persistência de autenticidade pública                    │
│  - Rate Limiting por IP em /api/verificar/[codigo]          │
│  - Cabeçalhos de Segurança (CSP, X-Frame-Options, HSTS)     │
└─────────────────────────────────────────────────────────────┘
```

### Códigos de Autenticidade
Os códigos utilizam o alfabeto **Crockford Base32** (excluindo caracteres ambíguos como `0`, `O`, `1`, `I`, `L`), gerados com entropia criptográfica via `crypto.getRandomValues()` no formato:
$$\text{CF-ANO-XXXX-XXXX}$$

---

## 📂 Estrutura do Projeto

```text
gerador-certificados-treinamento/
├── .github/workflows/          # Pipeline de Integração Contínua (CI)
├── docs/                       # Documentação técnica e relatórios
│   ├── ARCHITECTURE-NEXTJS.md  # Arquitetura viva do projeto
│   ├── AUDITORIA.md            # Relatório formal da auditoria
│   ├── DESIGN.md               # Especificação do Design System e tokens
│   ├── decisions/              # Architecture Decision Records (ADRs)
│   └── qa/                     # 24 capturas reais do Antes e Depois (Playwright)
├── src/
│   ├── app/                    # Next.js 16 App Router
│   │   ├── api/                # Route Handlers de Servidor (verificar, registrar)
│   │   ├── editor/             # Estúdio visual de certificados
│   │   ├── lotes/              # Emissão em lote via XLSX/CSV
│   │   ├── verificar/          # Portal público de consulta
│   │   ├── layout.tsx          # Fontes Google otimizadas e tema base
│   │   └── globals.css         # Bloco @theme do Tailwind v4
│   ├── components/             # Componentes React modulares
│   │   ├── editor/             # Canvas, CanvasElement, Sidebar, Inspector
│   │   ├── library/            # Grid de modelos, cards, thumbnails, preview
│   │   └── ui/                 # Navbar responsiva e Toast com acessibilidade
│   ├── lib/                    # Utilitários de domínio
│   │   ├── crypto/             # Geração de códigos e hashes SHA-256
│   │   ├── excel/              # Parser de planilhas e auto-mapeamento
│   │   ├── pdf/                # Renderização vetorial e gerador de ZIP
│   │   ├── server/             # Armazenamento serverless de registros
│   │   └── storage/            # Gestão de templates locais com quota check
│   └── types/                  # Contratos de tipagem estrita TypeScript
└── tests/unit/                 # Suíte de testes unitários automatizados (Vitest)
```

---

## 🚀 Início Rápido

### Pré-requisitos
- **Node.js** 20.x ou superior (testado com Node v24)
- **npm** 10.x ou superior

### Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/MateusAssisOliveira/gerador-certificados-treinamento.git
cd gerador-certificados-treinamento

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente (opcional para dev)
cp .env.example .env.local

# 4. Inicie o servidor de desenvolvimento com Turbopack
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 🧪 Testes e Qualidade

O projeto conta com suíte automatizada de testes unitários cobrindo sanitização de arquivos, geração criptográfica de códigos, mascaramento de CPF e contratos de registro.

```bash
# Executar a suíte de testes (Vitest)
npm test

# Executar checagem estática de tipos e lint (ESLint 9)
npm run lint

# Executar compilação de produção (Next.js 16 + Turbopack)
npm run build
```

---

## ☁️ Deploy na Vercel

O projeto foi 100% projetado para execução serverless na **Vercel**:

1. Faça o *push* para o seu repositório no GitHub.
2. Importe o projeto no painel da [Vercel](https://vercel.com).
3. O framework preset será reconhecido automaticamente como **Next.js**.
4. Nenhuma variável de ambiente obrigatória é necessária para execução padrão (suporta variáveis de chave de API opcionais documentadas em `.env.example`).
5. Clique em **Deploy**.

---

## 📄 Licença

Distribuído sob licença corporativa MIT. Consulte o arquivo `LICENSE` para mais detalhes.
