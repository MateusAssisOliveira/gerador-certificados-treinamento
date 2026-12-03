'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  Eye,
  MoreVertical,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
  FileDown,
  Download,
  Calendar,
  Play,
} from 'lucide-react';
import { CertificateTemplate } from '@/types/certificate';
import { TemplateThumbnail } from './TemplateThumbnail';
import { generateCertificatePdfBytes, downloadPdfBlob } from '@/lib/pdf/pdfExport';
import { MOCK_PARTICIPANTS } from '@/lib/constants/variables';

interface TemplateCardProps {
  template: CertificateTemplate;
  onUse: (template: CertificateTemplate) => void;
  onPreview: (template: CertificateTemplate) => void;
  onDuplicate: (template: CertificateTemplate) => void;
  onToggleArchive: (template: CertificateTemplate) => void;
  onDelete: (template: CertificateTemplate) => void;
  onToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onUse,
  onPreview,
  onDuplicate,
  onToggleArchive,
  onDelete,
  onToast,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const formattedDate = new Date(template.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleDownloadTestPdf = async () => {
    setIsExporting(true);
    setMenuOpen(false);
    try {
      const mockData = MOCK_PARTICIPANTS[0].data;
      const pdfBytes = await generateCertificatePdfBytes(template, mockData);
      const filename = `${template.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_teste.pdf`;
      downloadPdfBlob(pdfBytes, filename);
      onToast(`PDF de teste gerado com sucesso: ${filename}`, 'success');
    } catch (e) {
      console.error(e);
      onToast('Erro ao exportar PDF de teste', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = () => {
    setMenuOpen(false);
    const jsonStr = JSON.stringify(template, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `modelo_${template.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Modelo exportado em formato JSON.', 'info');
  };

  return (
    <div className="group relative rounded-xl border border-border bg-surface overflow-hidden transition-all duration-200 hover:shadow-md hover:border-accent/40 flex flex-col">
      {/* Top badges */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-surface/95 backdrop-blur-md text-accent border border-border shadow-xs">
          {template.category}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-surface/90 text-text-muted border border-border uppercase">
            A4 {template.orientation === 'landscape' ? 'Paisagem' : 'Retrato'}
          </span>
          {template.isArchived && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-accent-soft text-accent-text border border-accent/30">
              Arquivado
            </span>
          )}
        </div>
      </div>

      {/* Thumbnail clickable area */}
      <div
        onClick={() => onPreview(template)}
        className="cursor-pointer p-3 pt-11 bg-surface-2 border-b border-border relative overflow-hidden flex items-center justify-center min-h-[190px]"
      >
        <TemplateThumbnail template={template} />

        {/* Hover overlay hint */}
        <div className="absolute inset-0 bg-text/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 backdrop-blur-[1px]">
          <span className="px-3 py-1.5 rounded-lg bg-surface text-text border border-border font-semibold text-xs flex items-center gap-1.5 shadow-md transform -translate-y-1 group-hover:translate-y-0 transition-transform duration-200">
            <Eye className="w-3.5 h-3.5 text-accent" />
            Visualizar Prévia
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm text-text group-hover:text-accent transition-colors line-clamp-1">
              {template.name}
            </h3>

            {/* Context Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-1 rounded-md text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
                title="Mais ações"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-48 rounded-lg bg-surface border border-border shadow-xl z-30 py-1 text-xs">
                    <button
                      onClick={handleDownloadTestPdf}
                      disabled={isExporting}
                      className="w-full px-3 py-2 text-left text-text hover:bg-surface-2 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-brand" />
                      <span>{isExporting ? 'Gerando...' : 'Baixar PDF Teste'}</span>
                    </button>

                    <button
                      onClick={handleExportJson}
                      className="w-full px-3 py-2 text-left text-text hover:bg-surface-2 flex items-center gap-2 transition-colors"
                    >
                      <FileDown className="w-3.5 h-3.5 text-text-muted" />
                      <span>Exportar como JSON</span>
                    </button>

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onDuplicate(template);
                      }}
                      className="w-full px-3 py-2 text-left text-text hover:bg-surface-2 flex items-center gap-2 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5 text-text-muted" />
                      <span>Duplicar Modelo</span>
                    </button>

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onToggleArchive(template);
                      }}
                      className="w-full px-3 py-2 text-left text-text hover:bg-surface-2 flex items-center gap-2 transition-colors"
                    >
                      {template.isArchived ? (
                        <>
                          <ArchiveRestore className="w-3.5 h-3.5 text-brand" />
                          <span>Desarquivar</span>
                        </>
                      ) : (
                        <>
                          <Archive className="w-3.5 h-3.5 text-text-muted" />
                          <span>Arquivar</span>
                        </>
                      )}
                    </button>

                    <div className="my-1 border-t border-border" />

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(template);
                      }}
                      className="w-full px-3 py-2 text-left text-danger hover:bg-danger/10 flex items-center gap-2 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Excluir Modelo</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="text-xs text-text-muted mt-1 line-clamp-2 leading-relaxed">
            {template.description || 'Modelo profissional configurado com elementos vetoriais.'}
          </p>
        </div>

        {/* Card Footer: Metadata and Primary/Secondary Actions */}
        <div className="pt-3 mt-3 border-t border-border flex items-center justify-between gap-2 text-xs text-text-muted">
          <div className="flex items-center gap-1 shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-[11px]">{formattedDate}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/editor?id=${template.id}`}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-surface-2 hover:bg-accent-soft text-text hover:text-accent border border-border flex items-center gap-1 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar</span>
            </Link>

            <button
              type="button"
              onClick={() => onUse(template)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-brand hover:bg-brand-hover text-brand-fg flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Usar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
