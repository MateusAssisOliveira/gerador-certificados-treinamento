import JSZip from 'jszip';
import { CertificateTemplate } from '@/types/certificate';
import { generateCertificatePdfBytes } from './pdfExport';
import { generateCertificateCode, computeSha256 } from '@/lib/crypto/codeGenerator';
import { CertificateRegistry, RegisteredCertificate } from '@/lib/storage/certificateRegistry';

export interface BatchProgress {
  current: number;
  total: number;
  currentItem: string;
  percentage: number;
}

export interface BatchGenerationOptions {
  template: CertificateTemplate;
  rows: Record<string, string>[];
  columnMapping: Record<string, string>;
  filenamePattern?: string; // default: "Certificado_{nome_colaborador}"
  maskCpf?: boolean;
  onProgress?: (progress: BatchProgress) => void;
  signal?: AbortSignal;
}

export interface BatchGenerationResult {
  zipBlob: Blob;
  total: number;
  successCount: number;
  errors: { row: number; name: string; error: string }[];
  summaryRows: Array<{
    codigo: string;
    nome: string;
    curso: string;
    arquivo: string;
  }>;
}

/**
 * Aplica máscara de proteção LGPD ao CPF caso esteja em formato de 11 dígitos
 */
export function maskCpfValue(cpfRaw: string): string {
  if (!cpfRaw) return '';
  const digits = cpfRaw.replace(/\D/g, '');
  if (digits.length === 11) {
    return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
  }
  return cpfRaw;
}

/**
 * Remove caracteres inválidos para nomes de arquivos
 */
export function sanitizeFilename(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_\-\s]/g, '')
    .trim()
    .replace(/\s+/g, '_');
}

/**
 * Gera certificados em lote 100% no navegador e compacta em um arquivo ZIP.
 * Registra os metadados públicos no CertificateRegistry (sem CPF).
 */
export async function generateBatchCertificates({
  template,
  rows,
  columnMapping,
  filenamePattern = 'Certificado_{nome_colaborador}',
  maskCpf = false,
  onProgress,
  signal,
}: BatchGenerationOptions): Promise<BatchGenerationResult> {
  const zip = new JSZip();
  const certsFolder = zip.folder('certificados');

  const total = rows.length;
  let successCount = 0;
  const errors: { row: number; name: string; error: string }[] = [];
  const summaryRows: Array<{
    codigo: string;
    nome: string;
    curso: string;
    arquivo: string;
  }> = [];

  const registeredCerts: RegisteredCertificate[] = [];
  const usedFilenames = new Map<string, number>();

  for (let i = 0; i < total; i++) {
    if (signal?.aborted) {
      throw new Error('A geração do lote foi cancelada pelo usuário.');
    }

    const row = rows[i];
    const rowIndex = i + 1;

    // Transforma dados da linha para o dicionário de variáveis do template
    const participantData: Record<string, string> = {};

    Object.entries(columnMapping).forEach(([tag, colName]) => {
      let val = row[colName] || '';
      if (tag === 'cpf' && maskCpf) {
        val = maskCpfValue(val);
      }
      participantData[tag] = val;
    });

    // Gera código criptográfico com alta entropia se não vier na planilha
    if (!participantData.codigo_autenticidade) {
      const year = new Date().getFullYear();
      participantData.codigo_autenticidade = generateCertificateCode(year);
    }

    const nome = participantData.nome_colaborador || `Participante_${rowIndex}`;
    const curso = participantData.nome_curso || template.name;

    onProgress?.({
      current: rowIndex,
      total,
      currentItem: nome,
      percentage: Math.round((rowIndex / total) * 90),
    });

    try {
      // Gera bytes do PDF com pdf-lib
      const pdfBytes = await generateCertificatePdfBytes(template, participantData);

      // Define nome do arquivo seguro
      let baseFilename = filenamePattern;
      Object.entries(participantData).forEach(([tag, val]) => {
        baseFilename = baseFilename.replace(new RegExp(`\\{${tag}\\}`, 'g'), val);
      });
      baseFilename = baseFilename.replace('{index}', String(rowIndex));

      const rawSanitized = sanitizeFilename(baseFilename) || `Certificado_${rowIndex}`;
      let finalFileName = `${rawSanitized}.pdf`;

      // Previne colisão e sobrescrita de arquivos com nomes idênticos no ZIP
      if (usedFilenames.has(finalFileName)) {
        const count = (usedFilenames.get(finalFileName) || 1) + 1;
        usedFilenames.set(finalFileName, count);
        finalFileName = `${rawSanitized}_${count}.pdf`;
      } else {
        usedFilenames.set(finalFileName, 1);
      }

      certsFolder?.file(finalFileName, pdfBytes);
      successCount++;

      summaryRows.push({
        codigo: participantData.codigo_autenticidade,
        nome,
        curso,
        arquivo: finalFileName,
      });

      // Calcula hash de integridade para registro de verificação
      const hashPayload = `${participantData.codigo_autenticidade}|${nome}|${curso}|${participantData.carga_horaria || ''}|${participantData.data_emissao || ''}`;
      const docHash = await computeSha256(hashPayload);

      // Registra metadados públicos (NUNCA armazena CPF nem dados sensíveis)
      registeredCerts.push({
        code: participantData.codigo_autenticidade,
        documentHash: docHash,
        recipientName: nome,
        courseName: curso,
        workloadHours: participantData.carga_horaria || 'Carga Horária Conforme Programa',
        completionDate: participantData.data_realizacao || new Date().toLocaleDateString('pt-BR'),
        issueDate: participantData.data_emissao || new Date().toLocaleDateString('pt-BR'),
        institutionName: participantData.instituicao_ensino || 'Instituição Certificadora Registrada',
        instructorName: participantData.instrutor || 'Responsável Técnico / Instrutor',
        companyName: participantData.nome_empresa || 'Empresa Empregadora',
        location: participantData.cidade_estado || 'Brasil',
        status: 'valid',
        createdAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro na renderização do PDF';
      errors.push({ row: rowIndex, name: nome, error: msg });
    }

    // Cede a thread do navegador a cada iteração para que a UI e a barra de progresso fluam em tempo real
    await new Promise((r) => setTimeout(r, 0));
  }

  // Persiste todos os certificados válidos no registro público de verificação
  if (registeredCerts.length > 0) {
    try {
      await CertificateRegistry.registerBatch(registeredCerts);
    } catch (regErr) {
      console.warn('Aviso: Falha ao persistir certificados no registro de autenticidade:', regErr);
    }
  }

  // Gera relatório CSV de conferência do lote
  const csvHeader = 'Codigo,Nome,Treinamento,Arquivo_PDF\n';
  const csvBody = summaryRows
    .map(
      (r) =>
        `"${r.codigo}","${r.nome.replace(/"/g, '""')}","${r.curso.replace(/"/g, '""')}","${r.arquivo}"`
    )
    .join('\n');
  zip.file('relatorio_certificados_gerados.csv', csvHeader + csvBody);

  onProgress?.({
    current: total,
    total,
    currentItem: 'Compactando pacote ZIP...',
    percentage: 95,
  });

  const zipBlob = await zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    },
    (metadata) => {
      onProgress?.({
        current: total,
        total,
        currentItem: 'Finalizando download...',
        percentage: 90 + Math.round(metadata.percent * 0.1),
      });
    }
  );

  onProgress?.({
    current: total,
    total,
    currentItem: 'Lote concluído com sucesso!',
    percentage: 100,
  });

  return {
    zipBlob,
    total,
    successCount,
    errors,
    summaryRows,
  };
}
