'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Falha de aplicação capturada pelo ErrorBoundary:', error.message);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-text p-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-surface border border-danger/30 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-danger/10 border border-danger/25 text-danger flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-text">Ocorreu um Erro Inesperado</h1>
          <p className="text-xs text-text-muted">
            Não foi possível completar a operação solicitada. Nenhum dado pessoal foi comprometido.
          </p>
        </div>

        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Tentar Novamente</span>
        </button>
      </div>
    </div>
  );
}
