import { NextRequest, NextResponse } from 'next/server';
import { ServerRegistryStore } from '@/lib/server/serverRegistryStore';
import {
  PublicCertificateData,
  RegisterCertificatesResponse,
} from '@/types/registry';

export async function POST(
  request: NextRequest
): Promise<NextResponse<RegisterCertificatesResponse>> {
  try {
    const body = await request.json();

    if (!body || !Array.isArray(body.certificates)) {
      return NextResponse.json(
        {
          success: false,
          registeredCount: 0,
          message: 'Payload inválido. O corpo da requisição deve conter o array "certificates".',
        },
        { status: 400 }
      );
    }

    const incoming: unknown[] = body.certificates;
    if (incoming.length === 0) {
      return NextResponse.json(
        {
          success: false,
          registeredCount: 0,
          message: 'Nenhum certificado informado no lote.',
        },
        { status: 400 }
      );
    }

    if (incoming.length > 2000) {
      return NextResponse.json(
        {
          success: false,
          registeredCount: 0,
          message: 'O lote excede o limite máximo de 2.000 certificados por requisição.',
        },
        { status: 413 }
      );
    }

    const validated: PublicCertificateData[] = [];

    for (const item of incoming) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;

      // Bloqueio de segurança e conformidade LGPD: CPF NUNCA pode ser persistido no servidor
      if ('cpf' in rec || 'rg' in rec) {
        return NextResponse.json(
          {
            success: false,
            registeredCount: 0,
            message: 'Violação de conformidade LGPD: CPF e dados pessoais sensíveis não devem ser enviados para a API de registro público.',
          },
          { status: 422 }
        );
      }

      if (
        typeof rec.code === 'string' &&
        typeof rec.recipientName === 'string' &&
        typeof rec.courseName === 'string'
      ) {
        validated.push({
          code: String(rec.code).trim().toUpperCase(),
          documentHash: String(rec.documentHash || ''),
          recipientName: String(rec.recipientName).trim(),
          courseName: String(rec.courseName).trim(),
          workloadHours: String(rec.workloadHours || 'Carga Horária Regulamentar').trim(),
          completionDate: String(rec.completionDate || new Date().toLocaleDateString('pt-BR')).trim(),
          issueDate: String(rec.issueDate || new Date().toLocaleDateString('pt-BR')).trim(),
          institutionName: String(rec.institutionName || 'Instituição Certificadora').trim(),
          instructorName: String(rec.instructorName || 'Instrutor Responsável').trim(),
          companyName: String(rec.companyName || 'Organização Contratante').trim(),
          location: String(rec.location || 'Brasil').trim(),
          status: rec.status === 'revoked' ? 'revoked' : 'valid',
          revocationReason: rec.revocationReason ? String(rec.revocationReason) : undefined,
          createdAt: new Date().toISOString(),
        });
      }
    }

    if (validated.length === 0) {
      return NextResponse.json(
        {
          success: false,
          registeredCount: 0,
          message: 'Nenhum certificado válido para registro foi encontrado.',
        },
        { status: 400 }
      );
    }

    const registeredCount = ServerRegistryStore.saveBatch(validated);

    return NextResponse.json(
      {
        success: true,
        registeredCount,
        message: `${registeredCount} certificados registrados com sucesso para consulta pública.`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao registrar lote de certificados:', error);
    return NextResponse.json(
      {
        success: false,
        registeredCount: 0,
        message: 'Falha interna ao registrar certificados no servidor.',
      },
      { status: 500 }
    );
  }
}
