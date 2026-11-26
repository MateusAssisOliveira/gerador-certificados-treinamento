/**
 * Contratos de dados compartilhados entre Cliente e Servidor para Registro e Verificação.
 * Em estrita conformidade com a LGPD: NUNCA inclui CPF em payloads de servidor.
 */

export type CertificateStatus = 'valid' | 'revoked';

export interface PublicCertificateData {
  code: string;
  documentHash: string;
  recipientName: string;
  courseName: string;
  workloadHours: string;
  completionDate: string;
  issueDate: string;
  institutionName: string;
  instructorName: string;
  companyName: string;
  location: string;
  status: CertificateStatus;
  revocationReason?: string;
  createdAt: string;
}

export interface RegisterCertificatesRequest {
  certificates: PublicCertificateData[];
}

export interface RegisterCertificatesResponse {
  success: boolean;
  registeredCount: number;
  message: string;
}

export interface VerifyCertificateResponse {
  success: boolean;
  certificate?: PublicCertificateData;
  error?: string;
}
