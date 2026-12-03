'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex items-center justify-center bg-[#F5F8FB] text-[#0B1218] p-4 font-sans">
        <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-white border border-[#CFDCE8] shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-[#C81E1E] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#0B1218]">Falha Crítica do Sistema</h1>
            <p className="text-xs text-[#4A5D6E]">
              Ocorreu um erro no nível raiz da aplicação. Tente recarregar o sistema.
            </p>
          </div>

          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D7A5F] hover:bg-[#095E49] text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Recarregar Aplicação</span>
          </button>
        </div>
      </body>
    </html>
  );
}
