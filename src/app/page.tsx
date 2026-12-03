'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  FileText,
  Building2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '@/components/ui/Navbar';
import { TemplateGrid } from '@/components/library/TemplateGrid';
import { LivePreviewModal } from '@/components/library/LivePreviewModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { CertificateTemplate } from '@/types/certificate';
import { TemplateStorage } from '@/lib/storage/templateStorage';

export default function HomePage() {
  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [previewTarget, setPreviewTarget] = useState<CertificateTemplate | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadTemplates = React.useCallback(() => {
    const list = TemplateStorage.getAll('tenant-demo', true);
    setTemplates(list);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTemplates();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadTemplates]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      type,
      message,
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text selection:bg-accent-soft selection:text-accent">
      <Navbar activeTab="library" activeCount={templates.filter((t) => !t.isArchived).length} />

      <main className="flex-1">
        {/* Topo enxuto com proposta + 3 passos rápidos (produto já visível na 1ª dobra) */}
        <section className="border-b border-border bg-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-text tracking-tight">
                  Emita certificados de treinamento em minutos — frente, verso e QR Code.
                </h1>
                <p className="text-xs sm:text-sm text-text-muted mt-0.5">
                  Personalize em A4 com logos da emissora e do cliente, emita individual ou em lote (Excel/CSV) com proteção LGPD.
                </p>
              </div>
              <Link
                href="/planos"
                className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Ver planos e pacotes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 3 passos horizontais compactos */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-surface-2/80 border border-border">
                <span className="w-5 h-5 rounded-full bg-accent text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="text-text font-medium">
                  Escolha um modelo abaixo ou crie no Editor
                </span>
              </div>

              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-surface-2/80 border border-border">
                <span className="w-5 h-5 rounded-full bg-accent text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="text-text font-medium">
                  Clique em <strong>Usar</strong> (Individual ou Planilha)
                </span>
              </div>

              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-brand-soft/80 border border-brand/20">
                <span className="w-5 h-5 rounded-full bg-brand text-brand-fg font-bold text-[11px] flex items-center justify-center shrink-0">
                  3
                </span>
                <span className="text-text font-medium">
                  Baixe o PDF pronto com código verificável
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Produto real já na primeira dobra: Modelos prontos com Usar / Editar */}
        <section>
          {isLoaded ? (
            <TemplateGrid
              initialTemplates={templates}
              onOpenPreview={(tpl) => setPreviewTarget(tpl)}
              onToast={addToast}
              onRefresh={loadTemplates}
              compactHeader
            />
          ) : (
            <div className="min-h-[40vh] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-text-muted">Carregando modelos...</p>
              </div>
            </div>
          )}
        </section>

        {/* Faixa de Diferenciais + Chamada para Planos */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl bg-surface border border-border p-5 text-xs">
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-text">Frente e Verso A4</p>
                <p className="text-text-muted mt-0.5">Conteúdo programático em 2 páginas com margem de 5mm.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-text">2 Logos no Topo</p>
                <p className="text-text-muted mt-0.5">Espaço próprio para empresa emissora e empresa cliente.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <QrCode className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-text">Verificação Pública</p>
                <p className="text-text-muted mt-0.5">Código único e assinatura SHA-256 conferidos online.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-text">Conformidade LGPD</p>
                <p className="text-text-muted mt-0.5">CPF mascarado no PDF e nunca exposto na verificação.</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-text text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-bold text-sm sm:text-base">
                Precisa emitir em escala para sua consultoria ou empresa?
              </p>
              <p className="text-xs text-white/75 mt-0.5">
                Confira nossos planos mensais ou pacotes avulsos sem mensalidade.
              </p>
            </div>
            <Link
              href="/planos"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-brand hover:bg-brand-hover text-white transition-colors inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
            >
              <span>Ver Planos e Pacotes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <LivePreviewModal
        template={previewTarget}
        onClose={() => setPreviewTarget(null)}
        onToast={addToast}
      />

      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
