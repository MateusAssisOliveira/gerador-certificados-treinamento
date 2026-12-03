import Link from 'next/link';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-text p-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-surface border border-border shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-accent-soft border border-accent/30 text-accent-text flex items-center justify-center mx-auto">
          <FileQuestion className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-text">Página Não Encontrada</h1>
          <p className="text-xs text-text-muted">
            O endereço solicitado não existe ou foi movido. Verifique o link ou retorne para a página inicial.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a Biblioteca</span>
        </Link>
      </div>
    </div>
  );
}
