# 🏛️ Plano de Ação & Direções de Design Engineering

> **Projeto:** SaaS de Geração de Certificados em Lote (`gerador-certificados-treinamento`)  
> **Status:** Auditoria e Refatoração Completa Concluídas (Fases 0 a 7).  
> **Data:** Novembro de 2026

---

## 1. O Que Foi Realizado

### ✅ Fase 1 — Auditoria do Ambiente & Código
* **Stack Identificada:** Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, TypeScript 5, Tailwind CSS v4, `pdf-lib` puro (sem Chromium/Puppeteer).
* **Integridade Validada:** `npm run lint` (0 erros) e `npm run build` (build estático e dinâmico 100% aprovado).
* **Regras do Projeto Respeitadas:** Stack 100% TypeScript, geração de PDFs em memória/vetorial, conformidade à LGPD.

### ✅ Fase 2 — Instalação e Estruturação das Skills
Estrutura nativa de customização do Google Antigravity em `.agents/skills/`:
1. **`Taste`** ([SKILL.md](../.agents/skills/taste/SKILL.md)): Direção de arte, identidade visual autoral e combate ativo a "AI slop".
2. **`Impeccable`** ([SKILL.md](../.agents/skills/impeccable/SKILL.md)): Auditoria técnica, refinamento tipográfico, consistência geométrica de espaçamentos e acessibilidade WCAG AA.
3. **`Emil Design Engineering`** ([SKILL.md](../.agents/skills/emil-design-eng/SKILL.md)): Microinterações com feedback tátil (`:active` scale), curvas de aceleração `cubic-bezier` e física de transição.
4. **`UI/UX Design`** ([SKILL.md](../.agents/skills/ui-ux-design/SKILL.md)): Padrões corporativos de conformidade regulamentar e design system sem tons âmbar/dourado.

### ✅ Fase 3 — Configuração dos Servidores MCP
* **Playwright MCP:** Configurado em `.agents/mcp_config.json` via `@playwright/mcp@latest`.
* **Figma MCP:** Em *standby*, pronto para ser conectado quando houver arquivo de design.

### ✅ Fase 4 — Implementação do Design System
* Eliminação integral de gradientes azul-laranja, caixas genéricas de IA e sombras excessivas.
* Paleta oficial estabelecida: Verde Petróleo (`#0F4C3A`), Branco/Gelo (`#FFFFFF`/`#F4F7F5`), Verde-carvão (`#142420`) e Terracota queimado (`#A5461F`) como acento singular.
* Banimento completo de dourado e âmbar.
