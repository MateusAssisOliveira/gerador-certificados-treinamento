/**
 * Armazenamento server-side em memória para os Route Handlers do Next.js.
 * Pode ser conectado a Vercel KV, Postgres ou Redis sem alterar os contratos da API.
 */

import { PublicCertificateData } from '@/types/registry';
import { normalizeCertificateCode } from '@/lib/crypto/codeGenerator';

// Registro semente padrão para demonstração inicial
const SEED_CERTIFICATES: PublicCertificateData[] = [
  {
    code: 'CF-2026-88A1-77BC',
    documentHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    recipientName: 'Carlos Eduardo da Silva Mendes',
    courseName: 'NR-20: Segurança com Inflamáveis e Combustíveis',
    workloadHours: '16 horas',
    completionDate: '18 a 22 de Outubro de 2026',
    issueDate: '22 de Outubro de 2026',
    institutionName: 'Instituto Nacional de Tecnologia & Segurança Industrial',
    instructorName: 'Eng. Roberto Albuquerque (CREA 54.321-D)',
    companyName: 'Organização Industrial Registrada',
    location: 'São Paulo - SP',
    status: 'valid',
    createdAt: '2026-10-22T14:00:00.000Z',
  },
  {
    code: 'CF-2026-99B2-88CD',
    documentHash: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
    recipientName: 'Mariana Oliveira de Albuquerque',
    courseName: 'NR-35: Trabalho em Altura e Resgate Técnico',
    workloadHours: '8 horas',
    completionDate: '20 de Outubro de 2026',
    issueDate: '22 de Outubro de 2026',
    institutionName: 'Instituto Nacional de Tecnologia & Segurança Industrial',
    instructorName: 'Instrutor Marcos Vinicius Medeiros',
    companyName: 'Logística & Infraestrutura Brasil',
    location: 'Rio de Janeiro - RJ',
    status: 'valid',
    createdAt: '2026-10-22T15:00:00.000Z',
  },
  {
    code: 'CF-2026-11C3-99DE',
    documentHash: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    recipientName: 'Ana Beatriz dos Santos Ferreira',
    courseName: 'NR-10: Segurança em Instalações e Serviços em Eletricidade',
    workloadHours: '40 horas',
    completionDate: '10 a 21 de Outubro de 2026',
    issueDate: '22 de Outubro de 2026',
    institutionName: 'Centro Técnico de Formação Ocupacional',
    instructorName: 'Eng. Eletricista Cláudio Ramos',
    companyName: 'Indústria Metalúrgica Paulista',
    location: 'Campinas - SP',
    status: 'revoked',
    revocationReason: 'Cancelamento por duplicidade de inscrição no sistema.',
    createdAt: '2026-10-22T16:00:00.000Z',
  },
];

// Instância global para persistência de memória durante o ciclo de vida do servidor
declare global {
  var __certificaflowServerStore: Map<string, PublicCertificateData> | undefined;
}

function getServerStore(): Map<string, PublicCertificateData> {
  if (!global.__certificaflowServerStore) {
    const store = new Map<string, PublicCertificateData>();
    SEED_CERTIFICATES.forEach((c) => store.set(normalizeCertificateCode(c.code), c));
    global.__certificaflowServerStore = store;
  }
  return global.__certificaflowServerStore;
}

export class ServerRegistryStore {
  public static getByCode(code: string): PublicCertificateData | null {
    const clean = normalizeCertificateCode(code);
    const store = getServerStore();
    return store.get(clean) || null;
  }

  public static saveBatch(certs: PublicCertificateData[]): number {
    const store = getServerStore();
    let count = 0;
    for (const cert of certs) {
      if (!cert.code || !cert.recipientName) continue;
      const clean = normalizeCertificateCode(cert.code);
      store.set(clean, {
        ...cert,
        code: clean,
        createdAt: cert.createdAt || new Date().toISOString(),
      });
      count++;
    }
    return count;
  }

  public static revoke(code: string, reason: string): boolean {
    const clean = normalizeCertificateCode(code);
    const store = getServerStore();
    const existing = store.get(clean);
    if (!existing) return false;

    existing.status = 'revoked';
    existing.revocationReason = reason;
    store.set(clean, existing);
    return true;
  }
}
