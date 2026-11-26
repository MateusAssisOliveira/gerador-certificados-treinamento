import { describe, it, expect } from 'vitest';
import { maskCpfValue, sanitizeFilename } from '@/lib/pdf/batchGenerator';
import { generateCertificateCode, normalizeCertificateCode } from '@/lib/crypto/codeGenerator';
import { sanitizeWinAnsiText } from '@/lib/pdf/pdfExport';
import { autoMapColumns } from '@/lib/excel/spreadsheetParser';

describe('Funções de Segurança e Formatação (LGPD e PDF)', () => {
  describe('maskCpfValue (Proteção LGPD)', () => {
    it('deve mascarar CPF de 11 dígitos mantendo apenas os blocos centrais', () => {
      expect(maskCpfValue('12345678901')).toBe('***.456.789-**');
    });

    it('deve mascarar CPF já formatado com pontos e traço', () => {
      expect(maskCpfValue('123.456.789-01')).toBe('***.456.789-**');
    });

    it('deve retornar string vazia se o CPF for nulo ou vazio', () => {
      expect(maskCpfValue('')).toBe('');
    });

    it('deve preservar strings que não sejam CPF de 11 dígitos', () => {
      expect(maskCpfValue('EXT-998877')).toBe('EXT-998877');
    });
  });

  describe('sanitizeFilename (Prevenção de Path Traversal e Nomes Inválidos)', () => {
    it('deve remover acentos e caracteres especiais', () => {
      expect(sanitizeFilename('Certificado João da Conceição')).toBe('Certificado_Joao_da_Conceicao');
    });

    it('deve remover caracteres ilegais para sistemas de arquivos (/ \\ : * ? " < > |)', () => {
      expect(sanitizeFilename('Certificado: NR-20 / NR-35?')).toBe('Certificado_NR-20_NR-35');
    });

    it('deve substituir múltiplos espaços por underline único', () => {
      expect(sanitizeFilename('Nome    Com    Espaços')).toBe('Nome_Com_Espacos');
    });
  });

  describe('generateCertificateCode (Entropia Criptográfica)', () => {
    it('deve gerar código no padrão CF-YYYY-XXXX-XXXX', () => {
      const code = generateCertificateCode(2026);
      expect(code).toMatch(/^CF-2026-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    });

    it('não deve conter caracteres visualmente ambíguos (0, O, 1, I, L) na porção randômica', () => {
      for (let i = 0; i < 20; i++) {
        const code = generateCertificateCode(2026);
        const randomPart = code.slice(8); // Pula "CF-2026-"
        expect(randomPart).not.toMatch(/[01OIL]/);
      }
    });

    it('deve gerar códigos distintos a cada execução (sem repetição determinística)', () => {
      const code1 = generateCertificateCode(2026);
      const code2 = generateCertificateCode(2026);
      expect(code1).not.toBe(code2);
    });

    it('deve normalizar códigos com espaços ou minúsculas', () => {
      expect(normalizeCertificateCode(' cf 2026  x8k9 m2w7 ')).toBe('CF-2026-X8K9-M2W7');
    });
  });

  describe('sanitizeWinAnsiText (Compatibilidade com Motor PDF)', () => {
    it('deve converter aspas tipográficas curvas para aspas retas ASCII', () => {
      expect(sanitizeWinAnsiText('Treinamento “Avançado”')).toBe('Treinamento "Avançado"');
    });

    it('deve converter travessões e marcadores para hífen', () => {
      expect(sanitizeWinAnsiText('NR-20 — Módulo 1 • Prática')).toBe('NR-20 - Módulo 1 - Prática');
    });

    it('deve converter setas direcionais para equivalentes em texto', () => {
      expect(sanitizeWinAnsiText('Passo 1 → Passo 2')).toBe('Passo 1 -> Passo 2');
    });
  });

  describe('autoMapColumns (Mapeamento Inteligente de Planilhas)', () => {
    it('deve mapear colunas com nomes canônicos e sinônimos comuns', () => {
      const columns = ['Nome Completo', 'CPF', 'Treinamento', 'Carga Horaria'];
      const tags = ['nome_colaborador', 'cpf', 'nome_curso', 'carga_horaria'];
      const mapping = autoMapColumns(columns, tags);

      expect(mapping.nome_colaborador).toBe('Nome Completo');
      expect(mapping.cpf).toBe('CPF');
      expect(mapping.nome_curso).toBe('Treinamento');
      expect(mapping.carga_horaria).toBe('Carga Horaria');
    });
  });
});
