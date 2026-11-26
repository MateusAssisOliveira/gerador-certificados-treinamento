---
name: ui-ux-design
description: >-
  Especialista em Design System Corporativo, Acessibilidade WCAG e UI/UX Profissional
  para o CertificaFlow. Use para auditar, manter tokens estritos (Verde Petróleo, Branco,
  Verde-carvão e Terracota), acessibilidade e consistência visual.
---

# 🎨 Skill: UI/UX Design System (CertificaFlow)

Esta skill estabelece os padrões e o processo rigoroso de UI/UX, acessibilidade visual e calibração de tokens para o **CertificaFlow** (`gerador-certificados-treinamento`).

---

## 🎯 Objetivo & Filosofia de Design

O sistema é uma plataforma B2B de missão crítica utilizada por **empresas de treinamento, consultorias de SST (Segurança e Saúde no Trabalho), departamentos de RH e órgãos fiscalizadores**.

* **Padrão de Acabamento**: Nível executivo profissional, sóbrio e institucional, sem "AI slop", sem gradientes saturados artificiais, sem caixas com cantos desproporcionais e sem sombras coloridas.
* **Dourado/Âmbar Banido**: É expressamente proibido o uso de tons âmbar, dourado ou amarelo na interface e nos modelos padrão. Transmitem sensação de template amador e gerado genericamente por IA.
* **Contraste Pericial (WCAG AA/AAA)**: Relação de contraste superior a 7:1 para textos principais e 4.5:1 para secundários.

---

## 🏛️ Paleta Canônica Oficial

| Token | Hex / Valor | Função |
| :--- | :--- | :--- |
| `--color-bg` | `#F4F7F5` | Fundo principal da aplicação (branco mineral/gelo suave) |
| `--color-surface` | `#FFFFFF` | Superfície primária de cards, modais e formulários |
| `--color-surface-2` | `#E4EEEA` | Superfície secundária (tabelas, filtros, badges neutros) |
| `--color-surface-canvas` | `#E4EAE7` | Fundo da área de edição do estúdio com grid pontilhado |
| `--color-border` | `#CFE0D8` | Bordas e divisores estruturais |
| `--color-border-subtle`| `#E2ECE7` | Bordas internas secundárias |
| `--color-text` | `#142420` | Texto primário de alto contraste (verde-carvão profundo) |
| `--color-text-muted` | `#5B6B64` | Texto secundário (metadados e rótulos) |
| `--color-brand` | `#0F4C3A` | Verde Petróleo institucional (marca e CTAs corporativos) |
| `--color-brand-hover` | `#0B3A2D` | Hover da marca |
| `--color-brand-soft` | `#DCEBE5` | Fundo de destaque suave para badges ativos e seleções |
| `--color-accent` | `#A5461F` | Terracota queimado (destaque singular e estados pendentes) |
| `--color-accent-hover` | `#8A3A19` | Hover do terracota |
| `--color-accent-soft` | `#F6E4DB` | Fundo suave de alerta ou destaque pontual |
| `--color-success` | `#1F7A4D` | Confirmação, certificados válidos e downloads |
| `--color-danger` | `#B3261E` | Erros, certificados revogados e exclusões |

---

## 📐 Tipografia & Escala

* **Interface Web**: Geist Sans / Geist Mono via `next/font/google` (zero `@import` externo bloqueante).
* **Certificados**:
  * *Cinzel*: Títulos solenes, certificados formais de NRs.
  * *Playfair Display*: Cursos executivos e de liderança.
  * *Montserrat*: Subtítulos contemporâneos e identificação de carga horária.
* **Tamanhos & Pesos**:
  * Display / Hero: 28px–32px (extrabold, tracking tight)
  * Título de Seção: 18px–20px (bold)
  * Corpo Principal: 13px–14px (medium / regular)
  * Metadados e Tabelas: 11px–12px (mono ou sans nítido)
