import { describe, it, expect } from 'vitest';
import { ServerRegistryStore } from '@/lib/server/serverRegistryStore';

describe('Registro de Autenticidade e Verificação (Server & Client)', () => {
  it('deve localizar certificados semente pré-cadastrados', () => {
    const cert = ServerRegistryStore.getByCode('CF-2026-88A1-77BC');
    expect(cert).not.toBeNull();
    expect(cert?.recipientName).toBe('Carlos Eduardo da Silva Mendes');
    expect(cert?.status).toBe('valid');
  });

  it('deve retornar null para códigos inexistentes (sem aprovação fraudulenta)', () => {
    const cert = ServerRegistryStore.getByCode('CODIGO-INEXISTENTE-1234');
    expect(cert).toBeNull();
  });

  it('deve salvar e recuperar novo lote de certificados no servidor', () => {
    const testCode = 'CF-2026-TEST-9988';
    ServerRegistryStore.saveBatch([
      {
        code: testCode,
        documentHash: 'hash-teste-123',
        recipientName: 'Juliana Lima Santos',
        courseName: 'NR-35: Trabalho em Altura',
        workloadHours: '8 horas',
        completionDate: '26/11/2026',
        issueDate: '26/11/2026',
        institutionName: 'Instituto de Segurança',
        instructorName: 'Instrutor Teste',
        companyName: 'Empresa Teste',
        location: 'São Paulo - SP',
        status: 'valid',
        createdAt: new Date().toISOString(),
      },
    ]);

    const found = ServerRegistryStore.getByCode(testCode);
    expect(found).not.toBeNull();
    expect(found?.recipientName).toBe('Juliana Lima Santos');
  });

  it('deve permitir revogação formal de certificado com motivo', () => {
    const testCode = 'CF-2026-TEST-REVOK';
    ServerRegistryStore.saveBatch([
      {
        code: testCode,
        documentHash: 'hash-revog-456',
        recipientName: 'Marcos Vinicius',
        courseName: 'NR-10 Básico',
        workloadHours: '40 horas',
        completionDate: '26/11/2026',
        issueDate: '26/11/2026',
        institutionName: 'Instituto de Segurança',
        instructorName: 'Instrutor Teste',
        companyName: 'Empresa Teste',
        location: 'São Paulo - SP',
        status: 'valid',
        createdAt: new Date().toISOString(),
      },
    ]);

    const revoked = ServerRegistryStore.revoke(testCode, 'Documento emitido com erro na carga horária.');
    expect(revoked).toBe(true);

    const check = ServerRegistryStore.getByCode(testCode);
    expect(check?.status).toBe('revoked');
    expect(check?.revocationReason).toBe('Documento emitido com erro na carga horária.');
  });
});
