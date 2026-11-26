/**
 * Registro de Autenticidade de Certificados.
 * Gerencia persistência, busca pública e revogação sem expor CPF.
 * Arquitetura Híbrida: Tenta Route Handler de Servidor com fallback transparente para localStorage.
 * Em conformidade estrita com a LGPD (Lei nº 13.709/2018).
 */

import { normalizeCertificateCode } from '@/lib/crypto/codeGenerator';
import { PublicCertificateData } from '@/types/registry';

export type RegisteredCertificate = PublicCertificateData;

const REGISTRY_STORAGE_KEY = 'certificaflow_registry_v1';

// Sementes iniciais com códigos padronizados para demonstração
const INITIAL_REGISTRY_SEEDS: RegisteredCertificate[] = [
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

export class CertificateRegistry {
  private static getStoredLocal(): RegisteredCertificate[] {
    if (typeof window === 'undefined') {
      return INITIAL_REGISTRY_SEEDS;
    }

    try {
      const raw = localStorage.getItem(REGISTRY_STORAGE_KEY);
      if (!raw) {
        this.saveAllLocal(INITIAL_REGISTRY_SEEDS);
        return INITIAL_REGISTRY_SEEDS;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return INITIAL_REGISTRY_SEEDS;
    } catch {
      return INITIAL_REGISTRY_SEEDS;
    }
  }

  private static saveAllLocal(list: RegisteredCertificate[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn('Aviso: Armazenamento local do registro de certificados excedido.', e);
    }
  }

  /**
   * Registra em lote os certificados gerados (envia para API e espelha em cache local)
   */
  public static async registerBatch(certs: RegisteredCertificate[]): Promise<void> {
    const list = this.getStoredLocal();
    const map = new Map<string, RegisteredCertificate>();

    list.forEach((c) => map.set(normalizeCertificateCode(c.code), c));

    certs.forEach((c) => {
      const cleanCode = normalizeCertificateCode(c.code);
      map.set(cleanCode, {
        ...c,
        code: cleanCode,
        createdAt: c.createdAt || new Date().toISOString(),
      });
    });

    this.saveAllLocal(Array.from(map.values()));

    // Tenta registrar na API do servidor
    if (typeof window !== 'undefined') {
      try {
        await fetch('/api/certificados/registrar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ certificates: certs }),
        });
      } catch (e) {
        console.warn('Aviso: Não foi possível sincronizar o lote com a API remota, mantido no registro local:', e);
      }
    }
  }

  /**
   * Consulta pública por código de autenticidade (tenta API remota com fallback para cache local)
   */
  public static async findByCode(rawCode: string): Promise<RegisteredCertificate | null> {
    const clean = normalizeCertificateCode(rawCode);
    if (!clean || clean.length < 4) return null;

    // 1. Tenta consulta ao Route Handler do servidor
    if (typeof window !== 'undefined') {
      try {
        const res = await fetch(`/api/verificar/${encodeURIComponent(clean)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.certificate) {
            return data.certificate;
          }
        }
      } catch {
        // Fallback para cache local se rede falhar
      }
    }

    // 2. Fallback para cache local
    const list = this.getStoredLocal();
    const found = list.find((c) => normalizeCertificateCode(c.code) === clean);
    return found || null;
  }

  /**
   * Revoga formalmente um certificado com registro de motivo
   */
  public static async revoke(rawCode: string, reason: string): Promise<boolean> {
    const clean = normalizeCertificateCode(rawCode);
    const list = this.getStoredLocal();
    const target = list.find((c) => normalizeCertificateCode(c.code) === clean);

    if (!target) return false;

    target.status = 'revoked';
    target.revocationReason = reason || 'Revogação administrativa formal.';
    this.saveAllLocal(list);
    return true;
  }

  /**
   * Retorna todos os certificados registrados localmente
   */
  public static async getAll(): Promise<RegisteredCertificate[]> {
    return this.getStoredLocal();
  }
}
