'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  Award,
  Building2,
  Calendar,
  Clock,
  User,
  Hash,
  XCircle,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { Navbar } from '@/components/ui/Navbar';
import { CertificateRegistry, RegisteredCertificate } from '@/lib/storage/certificateRegistry';

export default function VerificarPage() {
  const [searchCode, setSearchCode] = useState<string>('');
  const [result, setResult] = useState<RegisteredCertificate | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchCode.trim().toUpperCase();
    if (!clean) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const found = await CertificateRegistry.findByCode(clean);
      setResult(found);
    } catch (err) {
      console.error('Falha ao consultar registro:', err);
      setResult(null);
    } finally {
      setIsSearching(false);
    }
  };

  const handleQuickCode = async (code: string) => {
    setSearchCode(code);
    setIsSearching(true);
    setHasSearched(true);
    try {
      const found = await CertificateRegistry.findByCode(code);
      setResult(found);
    } catch {
      setResult(null);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text selection:bg-brand-soft selection:text-brand">
      <Navbar activeTab="verify" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand/20 text-brand text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Portal Oficial de Verificação Pública</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-text tracking-tight">
            Validação de Autenticidade de <span className="text-brand">Certificados</span>
          </h1>

          <p className="text-sm text-text-muted max-w-xl mx-auto leading-relaxed">
            Consulte a autenticidade e validade de certificados regulamentares (NRs, CIPA, SST) emitidos pela plataforma CertificaFlow.
          </p>
        </div>

        {/* Search Card */}
        <div className="rounded-xl bg-surface border border-border p-6 shadow-xs">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Hash className="w-4 h-4 absolute left-3.5 top-3.5 text-text-muted" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Exemplo: CF-2026-88A1-77BC"
                className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-lg text-sm font-mono text-text placeholder:text-text-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all uppercase tracking-wider"
              />
            </div>

            <button
              type="submit"
              disabled={isSearching || !searchCode.trim()}
              className="px-6 py-2.5 rounded-lg font-bold text-xs sm:text-sm bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-brand-fg shadow-xs transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[2.5]" />
              <span>{isSearching ? 'Consultando...' : 'Verificar Certificado'}</span>
            </button>
          </form>

          {/* Quick test pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-text-muted">
            <span className="text-[11px]">Exemplos para conferência:</span>
            <button
              type="button"
              onClick={() => handleQuickCode('CF-2026-88A1-77BC')}
              className="px-2.5 py-1 rounded-md bg-surface-2 hover:bg-brand-soft border border-border text-brand font-mono text-[11px] transition-colors"
            >
              CF-2026-88A1-77BC (Válido)
            </button>
            <button
              type="button"
              onClick={() => handleQuickCode('CF-2026-11C3-99DE')}
              className="px-2.5 py-1 rounded-md bg-surface-2 hover:bg-danger/10 border border-border text-danger font-mono text-[11px] transition-colors"
            >
              CF-2026-11C3-99DE (Revogado)
            </button>
          </div>
        </div>

        {/* Result Display */}
        {hasSearched && (
          <div>
            {result ? (
              <div
                className={`rounded-xl bg-surface border overflow-hidden shadow-xs animate-in zoom-in-95 duration-200 ${
                  result.status === 'valid' ? 'border-brand/40' : 'border-danger/40'
                }`}
              >
                {/* Result Header Banner */}
                <div
                  className={`px-6 py-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    result.status === 'valid'
                      ? 'bg-brand-soft/60 border-brand/20'
                      : 'bg-danger/10 border-danger/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-lg border flex items-center justify-center shadow-xs shrink-0 ${
                        result.status === 'valid'
                          ? 'bg-brand text-brand-fg border-brand'
                          : 'bg-danger text-white border-danger'
                      }`}
                    >
                      {result.status === 'valid' ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        <XCircle className="w-6 h-6" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                          Código de Registro
                        </span>
                        <code className="px-2 py-0.5 rounded bg-surface border border-border font-mono font-bold text-xs text-text">
                          {result.code}
                        </code>
                      </div>

                      <h2 className="text-base font-extrabold text-text mt-0.5">
                        {result.status === 'valid'
                          ? 'Certificado Válido e Autêntico'
                          : 'Certificado Revogado / Invalidadado'}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                        result.status === 'valid'
                          ? 'bg-brand-soft text-brand border-brand/30'
                          : 'bg-danger/10 text-danger border-danger/30'
                      }`}
                    >
                      {result.status === 'valid' ? 'Status: Regular' : 'Status: Revogado'}
                    </span>
                  </div>
                </div>

                {/* Revocation Warning if applicable */}
                {result.status === 'revoked' && (
                  <div className="px-6 py-3 bg-danger/10 border-b border-danger/20 flex items-center gap-2 text-xs text-danger">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Este certificado foi oficialmente revogado pelo emissor
                      {result.revocationReason ? `: "${result.revocationReason}"` : '.'}
                    </span>
                  </div>
                )}

                {/* Certificate Details Grid */}
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-1">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <User className="w-3.5 h-3.5 text-brand" />
                      <span className="font-semibold uppercase tracking-wider text-[10px]">Titular / Colaborador</span>
                    </div>
                    <p className="text-sm font-bold text-text truncate">{result.recipientName}</p>
                    <p className="text-[11px] text-text-muted">CPF com mascaramento de privacidade</p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-1">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <Award className="w-3.5 h-3.5 text-brand" />
                      <span className="font-semibold uppercase tracking-wider text-[10px]">Curso / Treinamento</span>
                    </div>
                    <p className="text-sm font-bold text-text truncate">{result.courseName}</p>
                    <p className="text-[11px] text-text-muted">Treinamento Regulamentar</p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-1">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <Clock className="w-3.5 h-3.5 text-brand" />
                      <span className="font-semibold uppercase tracking-wider text-[10px]">Carga Horária</span>
                    </div>
                    <p className="text-sm font-bold text-text">{result.workloadHours || '-'}</p>
                    <p className="text-[11px] text-text-muted">Conforme Norma Regulamentadora</p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-1">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <Calendar className="w-3.5 h-3.5 text-brand" />
                      <span className="font-semibold uppercase tracking-wider text-[10px]">Data de Emissão</span>
                    </div>
                    <p className="text-sm font-bold text-text">{result.issueDate || '-'}</p>
                    <p className="text-[11px] text-text-muted">Registro em sistema</p>
                  </div>

                  <div className="sm:col-span-2 p-3.5 rounded-lg bg-surface-2 border border-border space-y-1">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <Building2 className="w-3.5 h-3.5 text-brand" />
                      <span className="font-semibold uppercase tracking-wider text-[10px]">Emissor Responsável</span>
                    </div>
                    <p className="text-sm font-bold text-text">{result.institutionName || result.companyName || 'Organização Certificadora'}</p>
                  </div>

                  {result.documentHash && (
                    <div className="sm:col-span-2 p-3.5 rounded-lg bg-surface-2 border border-border space-y-1">
                      <div className="flex items-center gap-1.5 text-text-muted">
                        <FileText className="w-3.5 h-3.5 text-brand" />
                        <span className="font-semibold uppercase tracking-wider text-[10px]">Assinatura Criptográfica (SHA-256)</span>
                      </div>
                      <p className="font-mono text-[11px] text-text truncate select-all">{result.documentHash}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Not Found Card */
              <div className="rounded-xl bg-surface border border-border p-8 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-surface-2 text-text-muted flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-text">Certificado Não Encontrado</h3>
                <p className="text-xs text-text-muted max-w-md mx-auto leading-relaxed">
                  Não foi localizado nenhum certificado ativo ou registrado com o código digitado (
                  <strong className="font-mono text-text">{searchCode.trim().toUpperCase()}</strong>
                  ). Verifique a digitação ou consulte a instituição emissora.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
