# Regras do Projeto (Next.js & TypeScript Fullstack)

> **Nota:** As diretrizes canônicas completas do projeto estão documentadas em [AGENTS.md](AGENTS.md) e [docs/ARCHITECTURE-NEXTJS.md](docs/ARCHITECTURE-NEXTJS.md).

- **Stack 100% TypeScript:** Next.js 16+ (App Router), React 19, TypeScript, Tailwind CSS, pdf-lib, xlsx, JSZip. Deploy na Vercel.
- **Sem Python:** O projeto é unificado e 100% TypeScript. Não utilize Python, Flask, FastAPI nem dependências legadas.
- **Sem Puppeteer/Chromium:** Toda geração e manipulação de PDFs é vetorial e pura via `pdf-lib`.
- **Privacidade e LGPD:** Nunca expor CPF. Mascaramento obrigatório (`***.456.789-**`).
- **Paleta Canônica:** Verde Petróleo (`#0F4C3A`), Branco/Gelo (`#FFFFFF`/`#F4F7F5`), Verde-carvão (`#142420`), Terracota (`#A5461F`). Dourado e âmbar estão estritamente banidos.
- Sempre rodar `npm test`, `npm run lint` e `npm run build` antes de concluir tarefas.
