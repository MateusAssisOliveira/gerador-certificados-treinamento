# Relatório de Auditoria Técnica e Visual — CertificaFlow

> **Projeto:** CertificaFlow (`gerador-certificados-treinamento`)  
> **Responsável:** Engenheiro Front-End Sênior & Diretor de Arte  
> **Data:** 26 de Novembro de 2026  
> **Status:** Fase 0 e Fase 1 Concluídas — Aguardando Aprovação para Fase 2  

---

## 1. Sumário Executivo & Baseline Real (Fase 0)

A auditoria iniciou-se pela validação empírica do ambiente operacional, dependências, scripts e comportamento do projeto sob carga real de build e execução:

| Item de Verificação | Comando / Ferramenta | Resultado Real | Classificação |
|---|---|---|---|
| **Instalação de Dependências** | `npm install` | Concluída com sucesso (`node v24.13.0`, `npm 11.18.0`). | ✅ Estável |
| **Linting Estático** | `npm run lint` | **0 erros, 14 avisos reais**: 4 sobre chamadas síncronas de `setState` dentro de `useEffect` (`react-hooks/set-state-in-effect`), 1 de dependência ausente (`handleSave`), 3 variáveis não utilizadas e 6 usos de `<img>` não otimizado (`@next/next/no-img-element`). | ⚠️ Avisos P1/P2 |
| **Compilação de Produção** | `npm run build` | **Falha com código de saída 1**: O compilador Next.js 16.4.2 emite `Error [SecurityFatalError]: Your version of Next.js is affected by a known security vulnerability.` e aborta o build para forçar a atualização de segurança. | 🔴 **P0 (Operacional)** |
| **Auditoria de Vulnerabilidades** | `npm audit` | **9 vulnerabilidades (1 alta, 8 moderadas)**: Biblioteca `xlsx 0.18.5` com **vulnerabilidade ALTA** (Prototype Pollution `GHSA-4r6h-8v6p-xvw6` e ReDoS `GHSA-5pgg-2g8v-p4x9`) sem patch no registro npm público; `next 16.4.2` com 7 advisories de segurança moderados. | 🔴 **P0 / P1** |
| **Servidor de Desenvolvimento** | `npm run dev` | Executado com sucesso na porta 3000 sob Turbopack (após registrar o alerta de segurança do Next.js). | ✅ Operacional |
| **Captura de Telas (Playwright)** | Playwright MCP | **12 capturas completas realizadas e arquivadas em `docs/qa/antes/`**: rotas `/`, `/editor`, `/lotes` e `/verificar` nas resoluções 375px (mobile), 768px (tablet) e 1280px (desktop). | ✅ Concluído |

---

## 2. Matriz Consolidada de Achados (Classificados por Eixo e Severidade)

**Legenda de Severidade:**
- **P0**: Bloqueia uso, quebra compilação/deploy, destrói a credibilidade do produto ou fere gravemente a segurança/LGPD.
- **P1**: Degradação severa de usabilidade, layout inutilizável em dispositivos móveis, choque visual ou inconsistência técnica de dados.
- **P2**: Refinamento de design, polimento de microinterações, limpeza de código e governança de documentação.

| ID | Eixo | Sev. | Arquivo & Linha | Descrição Sintética do Problema |
|---|---|---|---|---|
| **A-01** | A | **P0** | `src/components/ui/Navbar.tsx:14,29,58,86` | **Choque de superfícies e contraste inacessível:** Navbar branca com texto `slate-800` flutuando sobre `body` escuro `#0f1115`; badges com `text-amber-300` e fundos translúcidos sobre superfície branca (contraste 1,34:1 — ilegível e falha WCAG AA). |
| **A-02** | A | **P0** | Todo o `src/` (126 ocorrências) + `presets.ts:15,64` | **Presença massiva de dourado/âmbar/amarelo banidos:** 126 classes (`amber-*`, `yellow-*`, `gold`) em 13 arquivos e hexadecimais `#B8860B` e `#C59B27` nos modelos oficiais. |
| **A-03** | A | **P1** | `src/app/globals.css:4-12, 41-46` | **Fragmentação de design tokens:** O `globals.css` declara variáveis CSS que quase nenhum componente consome; componentes usam centenas de classes com hex arbitrários (`#0f1115`, `#171a21`, `#2b303b`, `slate-950`). |
| **A-04** | A | **P1** | `src/components/ui/Navbar.tsx:19-23,94-98` | **Identidade visual genérica ("AI Slop"):** Logo com ícone `Award` dentro de caixa com degradê azul-amarelo e sombra colorida; botão primário com gradiente `from-blue-600 to-amber-600`; acúmulo de badges decorativas desnecessárias. |
| **A-05** | A | **P1** | `src/app/globals.css:1`, `src/app/layout.tsx:5-13` | **Conflito e bloqueio tipográfico:** `@import` síncrono do Google Fonts em `globals.css` bloqueia renderização e vaza tráfego/IP para servidores do Google, enquanto `next/font` carrega `Geist` em `layout.tsx` sem utilização real. |
| **A-06** | A | **P0** | `src/components/editor/CertificateCanvas.tsx`, `src/app/editor/page.tsx:371-398` | **Editor completamente quebrado no mobile (375px/768px):** Layout rígido em 3 colunas fixas de 320px (`ElementsSidebar` + Canvas + `PropertyInspector`) sem drawer ou bottom sheet. Em 375px o canvas é espremido para fora da tela. |
| **A-07** | A | **P1** | `src/app/globals.css:18` | **Ocultação de erro via `overflow-x: hidden`:** Oculta transbordamentos no `body` em vez de estruturar corretamente os containers com `max-w-7xl` e larguras relativas. |
| **B-01** | B | **P0** | `src/app/verificar/page.tsx:34-47,81-95` | **Validação pública fraudulenta / falsa:** A tela já inicia preenchida com certificado de empresa real ("Petrobras") e aprova **qualquer código com 8+ dígitos ou prefixo `CERT-`** como "VÁLIDO" com dados sintéticos. |
| **B-02** | B | **P0** | `src/lib/pdf/pdfExport.ts:46-50, 150-153` | **Divergência crítica Preview vs PDF:** O editor oferece Cinzel, Playfair Display e Montserrat, mas o exportador vetorial só embutiu Helvetica e Times Roman. O PDF emitido não corresponde ao visual aprovado na tela. |
| **B-03** | B | **P0** | `src/lib/pdf/pdfExport.ts:183-190` | **Quebra fatal do motor PDF com caracteres fora de WinAnsi:** O `pdf-lib` lança exceção não capturada ao encontrar aspas tipográficas (`“ ”`), travessões (`—`), setas (`→`) ou caracteres especiais de NRs. |
| **B-04** | B | **P0** | `src/lib/pdf/pdfExport.ts:192, 252-279` | **QR Code falso e inoperante:** A função `drawVectorQrCode` apenas desenha 3 quadrados nos cantos simulando visualmente um QR Code, sem conter payload, hash ou URL escaneável. |
| **B-05** | B | **P0** | `src/components/editor/CertificateCanvas.tsx:226-235` | **Falta de suporte a eventos de toque no Canvas:** Interações de arrastar e redimensionar amarradas exclusivamente a `onMouseDown`. Dispositivos móveis, tablets e canetas não conseguem manipular elementos. |
| **B-06** | B | **P1** | `src/lib/storage/templateStorage.ts:18-30, 55` | **Persistência vulnerável no `localStorage`:** Ausência de versionamento de schema, `JSON.parse` desprotegido e risco de crash silencioso por `QuotaExceededError` ao salvar templates com imagens base64. |
| **B-07** | B | **P1** | `src/lib/pdf/batchGenerator.ts:105-108, 131, 148` | **Fragilidade do gerador em lote:** Códigos gerados com `Math.random()` (previsíveis e com baixa entropia), colisão silenciosa de arquivos com mesmo nome no ZIP e travamento de interface (cede thread apenas a cada 5 iterações). |
| **B-08** | B | **P1** | `src/lib/excel/spreadsheetParser.ts:20, 114-117` | **Inconsistências no parser de planilhas:** Risco de falha com CSV delimitado por ponto e vírgula (`;`), conversão imprevisível de datas seriais do Excel e auto-mapeamento ambíguo com termos genéricos. |
| **B-09** | B | **P1** | `src/components/ui/Navbar.tsx:88`, `src/app/globals.css:1` | **Falso claim de "100% Client-side":** Badge afirma que a aplicação é 100% local, mas o `@import` carrega ativamente fontes de servidores do Google a cada requisição. |
| **C-01** | C | **P0** | Todo o repositório (ausência de `src/app/api`) | **Inexistência de camada de back-end / persistência remota:** Códigos de autenticidade são descartados após o download do ZIP, impossibilitando conferência pública real, histórico de auditoria ou revogação de certificados. |
| **C-02** | C | **P0** | `src/lib/storage/templateStorage.ts:5`, todo o código | **Identificador de tenant fixo (`tenant-demo`) sem controle de acesso:** Qualquer usuário com acesso à aplicação compartilha o mesmo namespace de armazenamento local sem autenticação ou isolamento. |
| **C-03** | C | **P1** | `src/types/certificate.ts` | **Contratos de dados desacoplados de validação:** Ausência de esquemas Zod unificados entre interfaces de front-end e persistência de dados. |
| **C-04** | C | **P1** | `src/lib/pdf/batchGenerator.ts:38-45` | **Tratamento de LGPD restrito à camada de apresentação:** Embora haja função `maskCpfValue`, não há política formal de ciclo de vida de dados para mitigar vazamentos em logs ou erros. |
| **D-01** | D | **P0** | `package.json:15`, `node_modules/next` | **Bloqueio de Build por Vulnerabilidade Conhecida do Next.js:** O comando `npm run build` falha sistematicamente com erro fatal de segurança no Next.js 16.4.2. |
| **D-02** | D | **P0** | `package.json:20`, `node_modules/xlsx` | **Dependência crítica com vulnerabilidade de segurança ALTA:** Biblioteca `xlsx 0.18.5` possui falha de poluição de protótipo e ReDoS conhecida e sem correção no registro npm. |
| **D-03** | D | **P0** | `package.json:5-10` | **Ausência total de testes automatizados e CI:** Nenhum script `test`, nenhuma suíte unitária (Vitest/Jest), nenhum teste E2E e nenhum workflow de integração contínua configurado. |
| **D-04** | D | **P1** | `vercel.json`, `next.config.ts` | **Ausência de headers de segurança HTTP:** Inexistência de Content Security Policy (CSP), X-Frame-Options, X-Content-Type-Options e Referrer-Policy. |
| **D-05** | D | **P1** | `src/app/` (rotas) | **Ausência de páginas de tratamento de erro e carregamento:** Inexistência de `error.tsx`, `global-error.tsx`, `not-found.tsx` e `loading.tsx` nas rotas do App Router. |
| **D-06** | D | **P2** | `docs/ARCHITECTURE-FASTAPI.md`, `docs/diagnostico.md`, `docs/decisions/` | **Documentação legada contraditória:** Documentos descrevem arquitetura legada em Python/FastAPI/PostgreSQL, gerando ruído e desinformação com as regras do `AGENTS.md`. |
| **D-07** | D | **P2** | `.agents/skills/ui-ux-design/SKILL.md`, `docs/DESIGN-ENGINEERING-ROADMAP.md` | **Skill e documentação poluídas com outro produto e caminhos absolutos:** A skill descreve "SaaS NR-1" com matrizes de risco psicométricas e o roadmap contém caminhos absolutos locais do Windows. |

---

## 3. Análise Profunda por Eixo

### EIXO A: Front Visual, Design System e "Cara de IA"

#### A.1. Inversão de Superfícies e Caos de Cores
A interface atual sofre de um choque de superfícies imediato:
- O `body` e o plano de fundo das páginas `/`, `/editor`, `/lotes` e `/verificar` são escuros (`#0f1115` e `slate-950`).
- No entanto, o `Navbar.tsx` (linha 14) é forçado como `bg-white` com borda `border-slate-200` e texto `text-slate-800`.
- Dentro desse Navbar branco, links ativos usam `bg-white/10` (transparência de branco sobre branco) e badges usam `text-amber-300` com fundos claros, resultando em taxa de contraste inferior a 1,5:1 (inaceitável para uso profissional e reprovado no WCAG AA).
- O catálogo de modelos (`TemplateCard.tsx` linha 82) renderiza cards em `bg-white` soltos no meio do fundo escuro `#0f1115`, provocando ofuscamento e contraste descalibrado.

#### A.2. Banimento Completo do Dourado/Âmbar
Foi realizado um rastreamento completo no diretório `src/`:
- **126 ocorrências** de classes utilitárias `amber-*`, `yellow-*` e `gold` espalhadas em 13 arquivos-chave:
  - `src/app/lotes/page.tsx`: 35 ocorrências
  - `src/components/editor/ElementsSidebar.tsx`: 22 ocorrências
  - `src/components/editor/CertificateCanvas.tsx`: 13 ocorrências
  - `src/components/editor/PropertyInspector.tsx`: 13 ocorrências
  - `src/app/verificar/page.tsx`: 13 ocorrências
  - `src/components/library/TemplateGrid.tsx`: 7 ocorrências
  - `src/components/library/LivePreviewModal.tsx`: 7 ocorrências
  - `src/components/ui/Navbar.tsx`: 4 ocorrências
  - `src/components/editor/EditorHeader.tsx`: 4 ocorrências
  - `src/components/library/TemplateCard.tsx`: 3 ocorrências
  - `src/app/editor/page.tsx`: 2 ocorrências
  - `src/app/page.tsx`: 2 ocorrências
  - `src/app/globals.css`: 1 ocorrência
- Além disso, os presets oficiais de certificados em `src/lib/constants/presets.ts` (linhas 15 e 64) utilizam hexadecimais dourados arbitrários (`#B8860B` - DarkGoldenrod e `#C59B27` - Gold).
- **Diretriz de correção:** Eliminação total de tons dourados e âmbar. Substituição integral pelos tokens da nova paleta institucional: Verde Petróleo (`#0F4C3A`), Branco/Gelo (`#FFFFFF`/`#F4F7F5`), Verde-carvão (`#142420`/`#5B6B64`) e Terracota queimado (`#A5461F`) estritamente reservado para destaques singulares.

#### A.3. Vícios de "Cara de IA" Identificados
1. **Logotipo clichê:** Ícone de medalha (`Award`) envolto em caixa com gradiente `from-blue-600 to-yellow-300` e sombra colorida difusa (`Navbar.tsx:19-23`).
2. **Botões genéricos:** Botão "Novo Modelo" com gradiente chamativo `from-blue-600 to-amber-600` e sombra colorida (`Navbar.tsx:94-98`).
3. **Pílulas flutuantes decorativas:** Excesso de tags sem utilidade funcional como "Web Studio", "Excel/CSV", "100% Client-side (LGPD Seguro)" e contadores circulares poluindo o cabeçalho.
4. **Aninhamento repetitivo de cards:** Cards com `rounded-2xl` e `rounded-3xl` aninhados dentro de outros cards, criando sensação de template amador.

#### A.4. Tipografia Desajustada
- `src/app/layout.tsx` (linhas 5-13) carrega as fontes oficiais `Geist` e `Geist_Mono` via `next/font/google`.
- No entanto, `src/app/globals.css` (linha 1) injeta uma diretiva `@import` com 5 fontes externas do Google Fonts (`Cinzel`, `Inter`, `Montserrat`, `Playfair Display`, `Roboto`), forçando `font-family: 'Inter', sans-serif;` no `body`.
- Isso causa um impacto triplo:
  1. A fonte `Geist` é baixada e descartada em tempo de execução.
  2. O `@import` externo bloqueia a renderização inicial (First Contentful Paint degradado).
  3. Há envio do IP do usuário para os servidores do Google Fonts sem consentimento explícito.

---

### EIXO B: Front Funcional, Motor Gráfico e Regras de Negócio

#### B.1. Verificador Simulado e Danoso à Credibilidade (`/verificar`)
Em `src/app/verificar/page.tsx`:
- Linhas 34-47: A página inicia com um estado estático preenchido com o nome de uma organização real de grande porte ("Petrobras Distribuidora S.A.") e dados fictícios.
- Linhas 81-95: A função de busca contém uma validação sintética espúria:
  ```typescript
  } else if (clean.startsWith('CERT-') || clean.length >= 8) {
    setResult({
      code: clean,
      name: 'Colaborador Certificado',
      course: 'Treinamento Regulamentar em Segurança Ocupacional',
      ...
      status: 'valid',
    });
  }
  ```
- **Gravidade:** Qualquer código digitado pelo usuário com 8 ou mais caracteres (por exemplo, `QUALQUERCOISA` ou `CERT-FRAUDE-999`) é autenticado como "VÁLIDO". Isso anula o propósito de segurança jurídica de um gerador de certificados regulamentares.

#### B.2. Incoerência Grave: Canvas (Web) vs PDF Vetorial (`pdfExport.ts`)
- No Canvas do estúdio (`PropertyInspector.tsx`), o usuário pode selecionar fontes clássicas como *Cinzel*, *Playfair Display* e *Montserrat*.
- Porém, em `src/lib/pdf/pdfExport.ts` (linhas 46-50 e 150-153), o gerador do `pdf-lib` ignora a escolha e embuti apenas fontes padrão do PDF (`StandardFonts.Helvetica` e `StandardFonts.TimesRoman`).
- O certificado gerado para impressão física possui tipografia totalmente diferente daquela que o designer diagramou na tela.
- **Caracteres fora do WinAnsi:** O `pdf-lib` trabalhando com fontes padrão só suporta a tabela WinAnsi (Windows-1252). A inclusão de caracteres como aspas inglesas curvas (`“ ”`), travessão (`—`), setas ou certos caracteres matemáticos causa exceção fatal (`Error: WinAnsi cannot encode character`) que aborta a geração do lote no meio do processo.

#### B.3. QR Code Simulado no PDF
- Em `src/lib/pdf/pdfExport.ts` (linhas 252-279), a função `drawVectorQrCode` apenas desenha manualmente retângulos pretos nos 3 cantos da caixa delimitadora para imitar a aparência de um QR Code.
- O código desenhado não possui matriz de dados, não é escaneável por smartphones e não redireciona para a página de verificação com o hash do certificado.

#### B.4. Geração em Lote e Gestão de Memória (`batchGenerator.ts`)
1. **Entropia fraca de código:** A linha 106 usa `Math.random().toString(36).substring(2, 6)` para gerar a porção alfanumérica do código. Isso gera apenas 4 caracteres pseudo-aleatórios (~1,6 milhão de combinações), suscetível a colisões e adivinhações por enumeração.
2. **Sobrescrita silenciosa no ZIP:** Se dois colaboradores compartilharem o mesmo nome (ou se a planilha tiver duplicatas), o nome sanitizado em `certsFolder?.file(cleanFileName, pdfBytes)` substitui o arquivo anterior silenciosamente, perdendo certificados sem alertar o usuário.
3. **Bloqueio da UI:** A liberação da thread do navegador só ocorre a cada 5 iterações (`if (i % 5 === 0) await new Promise(...)`). Em PDFs complexos com imagens, a interface congela e a barra de progresso não atualiza com fluidez.
4. **Vazamento de memória:** Todos os buffers de PDF de um lote de 500 ou 1.000 certificados são mantidos simultaneamente na memória do JSZip antes da compactação final, causando risco iminente de crash por esgotamento de memória no navegador.

#### B.5. Parser de Planilhas (`spreadsheetParser.ts`)
- Planilhas CSV exportadas em sistemas brasileiros usam habitualmente ponto e vírgula (`;`) como separador de colunas. O SheetJS no modo padrão sem codepage configurada pode carregar toda a linha em uma única coluna.
- Datas do Excel (números seriais como `45587`) dependem do flag `cellDates: true`. Quando combinadas com formatação de texto desprovida de locale, podem gerar formatos americanos invertidos (`MM/DD/YYYY`).

---

### EIXO C: Back-end, Dados e Privacidade (LGPD)

#### C.1. Diagnóstico do "Back-end" Atual
Atualmente, o projeto é **100% estático no cliente**:
- Não há diretório `src/app/api`.
- Não há Server Actions (`"use server"`).
- Não há camada de banco de dados ou chave-valor.
- **Impactos:**
  1. Os modelos criados pelo usuário residem unicamente no `localStorage` daquele navegador específico.
  2. Os lotes gerados são descartados da memória após o download do ZIP.
  3. Não existe histórico de emissões nem registro auditável dos códigos emitidos.
  4. O verificador público não tem como consultar se um certificado foi genuinamente emitido por uma instituição autorizada.

#### C.2. Mapeamento do Modelo de Dados Atual vs. Alvo

**Modelo Atual Implícito (`src/types/certificate.ts`):**
- `CertificateTemplate`: Modelo visual com array livre de `CanvasElement` e configurações de fundo.
- `MockParticipant`: Dicionário não validado de chave-valor (`Record<string, string>`).
- Lote e Certificados emitidos: Não estruturados como entidades persistentes.

**Proposta de Modelo de Dados Alvo (Normalizado & Seguro):**

```text
┌─────────────────┐       ┌─────────────────┐       ┌────────────────────────┐
│     Tenant      │ 1   N │    Template     │ 1   N │   CertificateBatch     │
│ (Organização)   ├───────┤ (Modelo Visual) ├───────┤ (Lote de Emissão)      │
└─────────────────┘       └─────────────────┘       └───────────┬────────────┘
                                                                │ 1
                                                                │
                                                                │ N
                                                    ┌───────────┴────────────┐
                                                    │   IssuedCertificate    │
                                                    │ (Registro Público)     │
                                                    │ * SEM CPF EM CLARO     │
                                                    │ * Hash SHA-256         │
                                                    │ * Código de Validação  │
                                                    │ * Status / Revogação   │
                                                    └────────────────────────┘
```

#### C.3. Divisão de Responsabilidades: Servidor vs. Cliente

| Camada | O que DEVE rodar no Servidor (Serverless / API) | O que PODE continuar no Cliente (Navegador) |
|---|---|---|
| **Segurança & Validação** | Registro imutável de códigos de validação e hashes. Consulta pública de autenticidade com rate limit. Revogação formal de certificados. | Leitura inicial do arquivo XLSX/CSV do usuário (elimina upload de dados pessoais brutos para servidores). |
| **Geração de Documentos** | Validação criptográfica do lote e emissão do comprovante do lote. | Renderização vetorial dos PDFs via `pdf-lib` e empacotamento do ZIP (reduz custo de CPU e contorna os limites de tempo de execução de funções serverless da Vercel). |
| **Privacidade / LGPD** | Armazenamento de metadados corporativos (Nome, Curso, Horas, Emissor, Data, Hash do Certificado). **NUNCA armazena CPF nem dados pessoais sensíveis no servidor.** | Aplicação da máscara de CPF (`***.456.789-**`) diretamente na camada de desenho do canvas e do PDF. |

#### C.4. Entropia do Código de Autenticidade & Verificação por QR Code
- O código atual `CERT-2026-0001-XXXX` é previsível e tem apenas 4 caracteres hexadecimais aleatórios.
- **Proposta:**
  - Código legível por humanos: `CF-2026-[ANO]-[ALFA_8_CHARS]` gerado com `crypto.getRandomValues()` (ex.: `CF-2026-X8K9-M2W7`).
  - Hash criptográfico SHA-256 calculado a partir dos dados não mutáveis (Nome + Curso + Carga Horária + Data de Emissão + ID da Organização).
  - QR Code com URL absoluta apontando para a rota de validação: `https://certificaflow.app/verificar?codigo=CF-2026-X8K9-M2W7`.

---

### EIXO D: Operacional, Qualidade e Governança

#### D.1. O Erro Fatal de Build no Next.js 16.4.2
Durante a execução de `npm run build`, o compilador Next.js interrompe o processo emitindo o erro:
```
> Build error occurred
Error [SecurityFatalError]: Your version of Next.js is affected by a known security vulnerability.
**We strongly recommend you upgrade Next.js.**
exitCode: 1
```
Esse comportamento demonstra que a versão fixada no `package.json` (`16.4.2`) possui vulnerabilidade de segurança reconhecida pela equipe do Next.js (conforme listado no `npm audit`), exigindo atualização para um patch seguro (ex.: `next@16.4.6` ou versão recomendada compatível).

#### D.2. Vulnerabilidade no `xlsx` (SheetJS)
- A versão instalada `0.18.5` foi a última lançada publicamente no registro npm oficial.
- Relatórios GHSA apontam **Prototype Pollution** (`GHSA-4r6h-8v6p-xvw6`) e **ReDoS** (`GHSA-5pgg-2g8v-p4x9`).
- **Análise de risco no contexto do CertificaFlow:** Como a leitura da planilha ocorre 100% no navegador do próprio operador (client-side), o risco de comprometimento de infraestrutura de servidor é nulo; no entanto, um arquivo malicioso fornecido ao operador poderia explorar o motor de parsing no browser.
- **Ação:** Blindar a sanitização de entrada com Zod antes de qualquer processamento e avaliar alternativas limpas ou o uso de `exceljs` / SheetJS com sanitização estrita de protótipo (`Object.freeze` e `Object.create(null)`).

#### D.3. Ausência de Testes e Pipeline de CI
- O arquivo `package.json` contém apenas:
  ```json
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
  ```
- Não há comando `npm test`.
- Funções determinísticas vitais para a integridade jurídica e funcional do produto (`maskCpfValue`, `sanitizeFilename`, `autoMapColumns`, cálculo de coordenadas do PDF e geração de hash) operam sem qualquer teste de regressão.

#### D.4. Configurações de Deploy (`vercel.json`) e Headers de Segurança
O arquivo `vercel.json` atual possui apenas configurações básicas:
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install"
}
```
Não há cabeçalhos HTTP de proteção contra ataques clássicos de injeção e clickjacking:
- `Content-Security-Policy` (CSP)
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## 4. Checklist Extra de Auditoria

### 4.1. Acessibilidade (WCAG AA / AAA)
- **Contraste de Cores:**
  - `Navbar.tsx`: texto amarelo `#fcd34d` sobre fundo branco `#ffffff` = **1,34:1** (Reprovado no critério WCAG AA, que exige 4,5:1).
  - Botão secundário: texto cinza claro `#94a3b8` sobre fundo `#ffffff` = **2,4:1** (Reprovado).
  - *Nova paleta oficial calculada:*
    - Texto Verde-carvão `#142420` sobre fundo Branco-gelo `#F4F7F5` = **13,8:1** (Aprovado AAA).
    - Branco `#FFFFFF` sobre botão Verde Petróleo `#0F4C3A` = **9,9:1** (Aprovado AAA).
    - Branco `#FFFFFF` sobre botão de destaque Terracota `#A5461F` = **6,0:1** (Aprovado AA).
    - Texto secundário `#5B6B64` sobre fundo `#FFFFFF` = **5,6:1** (Aprovado AA).
- **Alvos de Toque (Touch Targets):**
  - Botões de ação rápida no inspetor e toolbar medem 24×24px ou 28×28px. A diretriz WCAG 2.1 exige um mínimo de **44×44px** para garantir navegabilidade adequada por toque em telas mobile.
- **Acessibilidade por Teclado e Foco Visível:**
  - Modais não possuem focus trap nem manipulam a tecla `Escape`.
  - Botões com ícones isolados carecem de atributo `aria-label`.
  - Notificações de Toast não implementam `role="status"` ou `role="alert"`, impossibilitando leitura por leitores de tela como NVDA e TalkBack.

### 4.2. Estados de Interface (Empty, Loading, Error, Success)
- `/editor`: Se nenhum elemento estiver selecionado, o inspetor exibe estado vazio aceitável, mas carece de atalhos rápidos de adição.
- `/lotes`: Na ausência de planilha, exibe a área de drag-and-drop, mas não valida previamente a extensão nem o tamanho do arquivo antes de submeter ao parser.
- `/verificar`: Não possui estado de erro detalhado para certificados revogados ou expirados.

### 4.3. Edge Cases do Certificado
- **Nomes longos:** Nomes com mais de 50 caracteres (ex.: "Washington Luís Mascarenhas Silveira de Albuquerque") transbordam a moldura se a opção `shrinkToFit` estiver desmarcada.
- **Cursos com títulos extensos:** Cursos de NRs com detalhamento de módulo requerem quebra automática de linha proporcional sem sobrepor campos de assinatura.
- **Orientação Retrato vs. Paisagem:** Em modo Retrato, as margens padrão (15mm) reduzem a largura útil para 180mm, exigindo reposicionamento adaptativo de carimbos e QR Codes.

---

## 5. Proposta da Arquitetura-Alvo de Back-End (1 Página Executiva)

```
                              ┌─────────────────────────────────────────────────────────┐
                              │                   NAVEGADOR DO CLIENTE                  │
                              │  (Privacidade Total: CPF e Dados Pessoais Locais)        │
                              └────────────────────────────┬────────────────────────────┘
                                                           │
                                1. Upload XLSX/CSV         │ 2. Aplicação de Máscara LGPD
                                   e Parse em Memória      │    (***.456.789-**)
                                                           │
                                                           ▼
                              ┌─────────────────────────────────────────────────────────┐
                              │             MOTOR CLIENT-SIDE (pdf-lib & JSZip)         │
                              │  - Renderização vetorial dos PDFs em chunks assíncronos │
                              │  - Cálculo do Hash SHA-256 e geração do QR Code real    │
                              │  - Montagem do pacote ZIP para download instantâneo     │
                              └────────────────────────────┬────────────────────────────┘
                                                           │
                                                           │ 3. POST /api/certificados/registrar
                                                           │    Metadados públicos:
                                                           │    { codigo, hashSha256, curso,
                                                           │      cargaHoraria, dataEmissao,
                                                           │      emissor, status: 'valid' }
                                                           │    * NENHUM DADO SENSÍVEL / CPF
                                                           ▼
┌───────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       VERCEL SERVERLESS / EDGE API                                    │
│                                                                                                       │
│   POST /api/certificados/registrar      GET /api/certificados/verificar/[codigo]                     │
│   - Validação com Zod de schema         - Rate limiting por IP (Upstash Redis ou Vercel KV)           │
│   - Autenticação do emissor             - Resposta pública segura (sem PII)                           │
│   - Registro em repositório             - Retorno imediato de status: Válido, Revogado ou Inexistente │
└───────────────────────────────────────────────────┬───────────────────────────────────────────────────┘
                                                    │
                                                    ▼
┌───────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    CAMADA DE PERSISTÊNCIA ISOLADA                                     │
│                                                                                                       │
│   Interface Canônica: `ICertificateRegistry`                                                          │
│   ├── Implementação A (Local / Dev): `LocalStorageCertificateRegistry` (Fallback sem infra)           │
│   └── Implementação B (Produção Nuvem): `VercelKV / Postgres / Redis Registry`                        │
└───────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Contrato do Registro Público (`IssuedCertificatePublic`):
```typescript
interface IssuedCertificatePublic {
  code: string;               // Ex: "CF-2026-88A1-77BC" (gerado com crypto.getRandomValues)
  documentHash: string;       // SHA-256 gerado a partir do PDF final
  recipientName: string;      // Nome do participante
  courseName: string;         // Nome do treinamento regulamentar (NR-20, NR-35...)
  workloadHours: string;      // Ex: "16 horas"
  completionDate: string;     // Ex: "22/10/2026"
  issueDate: string;          // Ex: "24/10/2026"
  issuerName: string;         // Ex: "Instituto de Capacitação e Engenharia"
  issuerDocument?: string;    // CNPJ da empresa emissora
  status: 'valid' | 'revoked';// Situação cadastral do documento
  revocationReason?: string;  // Motivo em caso de revogação formal
  createdAt: string;          // Timestamp ISO
}
```

### Justificativa da Arquitetura Híbrida:
1. **Conformidade Estrita com a LGPD:** O CPF nunca transita pela rede nem é persistido em banco de dados do servidor; ele reside exclusivamente na memória do navegador do operador e no documento PDF entregue ao trabalhador.
2. **Custo Operacional Quase Zero:** A geração intensiva de dezenas de milhares de PDFs ocorre no hardware do cliente via Web Workers / chunks assíncronos do `pdf-lib`, evitando custos de CPU, estouro de memória e timeout de serverless functions da Vercel.
3. **Segurança e Validação Verídica:** O servidor apenas armazena a chave pública de conferência e o hash correspondente. Qualquer autoridade regulamentadora (MTE, auditor de SST, fiscal) pode ler o QR Code ou digitar o código no site e obter atestado idôneo e instantâneo.

---

## 6. Decisões Pendentes para o Usuário (Aprovação para Avançar)

Para iniciarmos a **Fase 2 (Correções Funcionais)** e subsequentemente as **Fases 2B e 3**, solicito a sua validação nos seguintes pontos estratégicos:

1. **Aprovação da Arquitetura do Verificador:**
   - **Opção A (Recomendada):** Implementar verificação real via Route Handler (`/api/certificados/verificar/[codigo]` e `/api/certificados/registrar`) com interface de repositório e armazenamento leve (compatível com Vercel KV / Edge Store sem custo fixo).
   - **Opção B:** Manter client-side com "Modo Demonstração" explicitamente sinalizado por faixa visual permanente, sem aprovar códigos inventados.
2. **Estratégia de Fontes para o PDF:**
   - **Opção A (Recomendada):** Embutir arquivos `.ttf` locais das fontes oficiais (*Cinzel* e *Montserrat*) via `@pdf-lib/fontkit` para garantir que o PDF exportado seja idêntico ao canvas.
   - **Opção B:** Restringir o seletor do estúdio às fontes universais do PDF (`StandardFonts`), desativando fontes Google não suportadas pelo motor vetorial.
3. **Confirmação da Nova Identidade Visual:**
   - Adoção integral do **Verde Petróleo (`#0F4C3A`)**, **Branco-gelo (`#F4F7F5`/`#FFFFFF`)**, **Verde-carvão (`#142420`)** e **Terracota queimado (`#A5461F`)** como único acento singular, com **banimento total e irrestrito de qualquer tom dourado ou âmbar**.

---

*Relatório da Fase 1 finalizado. Nenhuma linha de código de produção foi modificada nesta fase, preservando o estado original para diagnóstico rigoroso.*
