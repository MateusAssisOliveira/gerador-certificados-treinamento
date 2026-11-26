# ADR 0006: Camada de Back-End, Registro de Autenticidade e Conformidade LGPD

- **Status:** Aprovado / Em Implementação (Fase 2B)
- **Data:** 26 de Novembro de 2026
- **Contexto:** CertificaFlow (`gerador-certificados-treinamento`)
- **Decisores:** Engenheiro Front-End Sênior / Arquiteto & Usuário

---

## 1. Contexto e Problema

O CertificaFlow operava como uma SPA 100% no navegador sem nenhuma rota de API (`/api`), persistência de lotes ou registro idôneo de códigos de verificação:
1. Códigos gerados com `Math.random()` eram descartados da memória após o download do ZIP.
2. A tela `/verificar` aprovava qualquer código com 8+ dígitos sinteticamente, criando um risco crítico de fraude e credibilidade jurídica.
3. Não havia mecanismo de auditoria, histórico de lotes emitidos nem revogação de certificados.
4. Por outro lado, enviar planilhas contendo CPF e dados pessoais sensíveis para processamento completo em servidores violaria a premissa de privacidade por design da LGPD e estouraria os limites de tempo de execução e tamanho de body da Vercel.

---

## 2. Opções Avaliadas

| Critério | Opção 1: Tudo no Servidor (Monolito Serverless) | Opção 2: Híbrida / Client Engine + Edge Registry (Recomendada) | Opção 3: 100% Client-side (Modo Demo) |
|---|---|---|---|
| **Renderização de PDFs** | No servidor (Vercel Functions / Puppeteer) | No navegador do cliente via `pdf-lib` vetorial | No navegador do cliente via `pdf-lib` |
| **Trânsito de CPF** | CPF transita pela rede e é processado na nuvem | **CPF NUNCA sai do navegador do operador** | CPF nunca sai do navegador |
| **Limites da Vercel** | Risco de timeout em lotes > 100 páginas | **Zero risco de timeout** (upload de metadados leva < 500ms) | Zero risco |
| **Verificação Pública** | Sim | **Sim (via Route Handler `/api/verificar/[codigo]`)** | Não (simulada / demo) |
| **Custo de Infra** | Elevado (CPU e memória de serverless intensiva) | **Mínimo / Gratuito** (apenas metadados públicos leves) | Zero |
| **Auditoria e Revogação** | Sim | **Sim (status 'valid' / 'revoked' persistido)** | Não |

---

## 3. Decisão: Opção 2 (Arquitetura Híbrida com Interface de Repositório)

Adotamos a **Arquitetura Híbrida Segura**:
1. **Engine de Renderização Client-Side:** O operador faz upload da planilha no navegador. O parsing do arquivo, o mascaramento de CPF (`***.456.789-**`), o cálculo de hash SHA-256 e a compilação do ZIP ocorrem localmente no hardware do cliente.
2. **Registro Público Descaracterizado:** Ao finalizar o lote, o cliente envia apenas os metadados públicos para `POST /api/certificados/registrar`:
   - Código único de autenticidade (gerado com `crypto.getRandomValues`)
   - Hash criptográfico SHA-256 do documento
   - Nome do colaborador, curso, carga horária, datas, instituição e empresa
   - **NENHUM CPF É TRANSMITIDO OU ARMAZENADO NO SERVIDOR.**
3. **Interface de Repositório (`ICertificateRegistry` & `ITemplateRepository`):**
   - A camada de dados é abstraída por interfaces canônicas em TypeScript.
   - Implementação Local/Dev: `LocalStorageCertificateRegistry` (fallback transparente offline).
   - Implementação Server/Edge: `ServerCertificateRegistry` com Route Handlers na Vercel e suporte a persistência serverless.
4. **Verificação Pública Real (`/api/verificar/[codigo]`):**
   - Consulta pública segura com rate limiting por IP, sanitização estrita de entrada e resposta imutável (`Válido`, `Revogado` ou `Não Encontrado`).

---

## 4. Consequências e Benefícios

- **Conformidade Total com a LGPD (Lei nº 13.709/2018):** Minimização de dados absoluta. O servidor não mantém banco de dados com CPFs de trabalhadores.
- **Escala Infinita com Custo Marginal Zero:** Lotes de 500 ou 5.000 certificados são processados pelo próprio browser do cliente sem gerar custos de computação de funções de borda.
- **Segurança Jurídica:** Certificados podem ser auditados a qualquer tempo via URL do QR Code ou busca manual de código com prova criptográfica de integridade.
