import { NextRequest, NextResponse } from 'next/server';
import { ServerRegistryStore } from '@/lib/server/serverRegistryStore';
import { VerifyCertificateResponse } from '@/types/registry';

// Rate limiting simples em memória por IP (60 requisições por minuto por IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
    return true;
  }

  if (entry.count >= 60) {
    return false;
  }

  entry.count++;
  return true;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ codigo: string }> }
): Promise<NextResponse<VerifyCertificateResponse>> {
  const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';

  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Limite de requisições excedido. Tente novamente em um minuto.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': '60',
        },
      }
    );
  }

  try {
    const { codigo } = await params;

    if (!codigo || codigo.trim().length < 4 || codigo.length > 50) {
      return NextResponse.json(
        {
          success: false,
          error: 'Código de verificação em formato inválido.',
        },
        { status: 400 }
      );
    }

    const cleanCode = codigo.trim().toUpperCase();
    const certificate = ServerRegistryStore.getByCode(cleanCode);

    if (!certificate) {
      return NextResponse.json(
        {
          success: false,
          error: 'Certificado não encontrado no registro público oficial.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        certificate,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('Erro ao consultar autenticidade do certificado:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno ao processar validação.',
      },
      { status: 500 }
    );
  }
}
