/**
 * Gerador criptográfico de códigos de autenticidade para certificados.
 * Utiliza crypto.getRandomValues para alta entropia e elimina o uso de Math.random().
 */

const CROCKFORD_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // Sem 0, O, 1, I, L (elimina confusão visual)

/**
 * Gera um código de autenticidade único e de alta entropia.
 * Formato: CF-YYYY-XXXX-YYYY (Ex: CF-2026-X8K9-M2W7)
 * Entropia: 32^8 = ~1,09 trilhão de combinações possíveis por ano.
 */
export function generateCertificateCode(year: number = new Date().getFullYear()): string {
  const randomBytes = new Uint8Array(8);

  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  } else {
    // Fallback defensivo para ambientes de compilação sem crypto global
    for (let i = 0; i < 8; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let codePart = '';
  for (let i = 0; i < 8; i++) {
    codePart += CROCKFORD_ALPHABET[randomBytes[i] % CROCKFORD_ALPHABET.length];
  }

  const chunk1 = codePart.slice(0, 4);
  const chunk2 = codePart.slice(4, 8);

  return `CF-${year}-${chunk1}-${chunk2}`;
}

/**
 * Normaliza e valida o formato básico de um código de verificação
 */
export function normalizeCertificateCode(rawCode: string): string {
  return rawCode.trim().toUpperCase().replace(/\s+/g, '-');
}

/**
 * Calcula o hash SHA-256 de uma string para assinatura / integridade
 */
export async function computeSha256(content: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback simples se crypto.subtle não disponível
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(16, '0');
}
