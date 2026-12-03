'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Eye, FileDown, UserCheck } from 'lucide-react';
import { CertificateTemplate } from '@/types/certificate';
import { MOCK_PARTICIPANTS } from '@/lib/constants/variables';
import { generateCertificatePdfBytes, downloadPdfBlob } from '@/lib/pdf/pdfExport';

interface LivePreviewModalProps {
  template: CertificateTemplate | null;
  onClose: () => void;
  onToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  customParticipantData?: Record<string, string>;
  customTitle?: string;
}

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({
  template,
  onClose,
  onToast,
  customParticipantData,
}) => {
  const [previewMode, setPreviewMode] = useState<'tags' | 'simulated'>('simulated');
  const [previewSide, setPreviewSide] = useState<'front' | 'back'>('front');
  const [selectedMockIndex, setSelectedMockIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  // Close on Escape key press
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (template) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [template, handleKeyDown]);

  if (!template) return null;

  const activeParticipantData = customParticipantData || MOCK_PARTICIPANTS[selectedMockIndex].data;
  const isLandscape = template.orientation === 'landscape';
  const widthMm = isLandscape ? 297 : 210;
  const heightMm = isLandscape ? 210 : 297;
  const hasBack = Boolean(template.hasBackPage && template.backElements && template.backElements.length > 0);
  const activeSide = hasBack ? previewSide : 'front';
  const activeBg =
    activeSide === 'front'
      ? template.background
      : template.backBackground || { type: 'color' as const, color: '#FFFFFF' };
  const activeElements = activeSide === 'front' ? template.elements : template.backElements || [];

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      const data = previewMode === 'simulated' ? activeParticipantData : {};
      const pdfBytes = await generateCertificatePdfBytes(template, data);
      const filename = `${template.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_previa.pdf`;
      downloadPdfBlob(pdfBytes, filename);
      onToast('PDF em alta resolução baixado com sucesso!', 'success');
    } catch (e) {
      console.error(e);
      onToast('Erro ao renderizar PDF', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const substitute = (text: string) => {
    if (previewMode === 'tags') return text;
    let out = text;
    for (const [key, val] of Object.entries(activeParticipantData)) {
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'gi');
      out = out.replace(regex, val);
    }
    return out;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="w-full max-w-5xl max-h-[95vh] rounded-xl bg-surface border border-border flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-surface-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <h2 id="preview-modal-title" className="text-sm font-bold text-text flex items-center gap-2">
                Pré-visualização do Certificado
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface text-text-muted border border-border font-normal">
                  A4 {isLandscape ? 'Paisagem (297×210mm)' : 'Retrato (210×297mm)'}
                </span>
              </h2>
              <p className="text-xs text-text-muted line-clamp-1">{template.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand hover:bg-brand-hover text-brand-fg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Renderizando...' : 'Baixar PDF'}</span>
            </button>

            <button
              onClick={onClose}
              aria-label="Fechar pré-visualização"
              className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="px-5 py-2.5 border-b border-border bg-surface flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            {hasBack && (
              <div className="flex items-center gap-1.5">
                <span className="text-text-muted font-medium">Face:</span>
                <div className="flex items-center p-0.5 rounded-md bg-surface-2 border border-border">
                  <button
                    onClick={() => setPreviewSide('front')}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                      activeSide === 'front'
                        ? 'bg-surface text-accent font-semibold shadow-xs'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    Frente
                  </button>
                  <button
                    onClick={() => setPreviewSide('back')}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                      activeSide === 'back'
                        ? 'bg-surface text-accent font-semibold shadow-xs'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    Verso
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-text-muted font-medium">Modo:</span>
              <div className="flex items-center p-0.5 rounded-md bg-surface-2 border border-border">
                <button
                  onClick={() => setPreviewMode('simulated')}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${previewMode === 'simulated'
                      ? 'bg-surface text-brand font-semibold shadow-xs'
                      : 'text-text-muted hover:text-text'
                    }`}
                >
                  Dados Simulados
                </button>
                <button
                  onClick={() => setPreviewMode('tags')}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${previewMode === 'tags'
                      ? 'bg-surface text-brand font-semibold shadow-xs'
                      : 'text-text-muted hover:text-text'
                    }`}
                >
                  Tags {'{{variavel}}'}
                </button>
              </div>
            </div>
          </div>

          {previewMode === 'simulated' && !customParticipantData && (
            <div className="flex items-center gap-2">
              <UserCheck className="w-3.5 h-3.5 text-brand" />
              <span className="text-text-muted">Participante de Teste:</span>
              <select
                value={selectedMockIndex}
                onChange={(e) => setSelectedMockIndex(Number(e.target.value))}
                className="bg-surface-2 border border-border text-text rounded-md px-2 py-1 text-xs focus:outline-none focus:border-brand"
              >
                {MOCK_PARTICIPANTS.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {p.label} ({p.data.cpf})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Certificate Display Area */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 studio-canvas-bg flex items-center justify-center min-h-[400px]">
          <div
            className="relative bg-white certificate-paper-shadow overflow-hidden transition-all duration-300 max-w-full"
            style={{
              aspectRatio: `${widthMm} / ${heightMm}`,
              width: isLandscape ? '820px' : '580px',
              backgroundColor: activeBg.color || '#FFFFFF',
            }}
          >
            {/* Background Image */}
            {activeBg.imageUrl && (
              <img
                src={activeBg.imageUrl}
                alt="Fundo do Certificado"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{ opacity: activeBg.opacity || 1 }}
              />
            )}

            {/* Elements Rendering */}
            {activeElements.map((el) => {
              if (el.hidden) return null;

              const leftPct = (el.xMm / widthMm) * 100;
              const topPct = (el.yMm / heightMm) * 100;
              const widthPct = (el.widthMm / widthMm) * 100;
              const heightPct = (el.heightMm / heightMm) * 100;

              if (el.type === 'frame') {
                return (
                  <div
                    key={el.id}
                    className="absolute pointer-events-none"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                      borderWidth: `${el.border?.borderWidth || 1}px`,
                      borderColor: el.border?.borderColor || '#0F4C3A',
                      borderStyle: el.border?.borderStyle || 'solid',
                      borderRadius: `${el.border?.borderRadius || 0}px`,
                      zIndex: el.zIndex,
                    }}
                  />
                );
              }

              if (el.type === 'line') {
                return (
                  <div
                    key={el.id}
                    className="absolute pointer-events-none"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${el.border?.borderWidth || 1}px`,
                      backgroundColor: el.border?.borderColor || '#0F4C3A',
                      zIndex: el.zIndex,
                    }}
                  />
                );
              }

              if (el.type === 'image') {
                return (
                  <div
                    key={el.id}
                    className="absolute pointer-events-none flex items-center justify-center overflow-hidden"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                      zIndex: el.zIndex,
                    }}
                  >
                    {el.imageUrl && (
                      <img
                        src={el.imageUrl}
                        alt={el.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    )}
                  </div>
                );
              }

              if (el.type === 'qrcode') {
                return (
                  <div
                    key={el.id}
                    className="absolute pointer-events-none border border-border bg-surface-2/80 flex flex-col items-center justify-center p-1 text-[8px] text-text-muted"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                      zIndex: el.zIndex,
                    }}
                  >
                    <div className="w-full h-full border border-dashed border-border flex flex-col items-center justify-center">
                      <span className="font-bold text-[9px] text-brand">QR CODE</span>
                      <span className="text-[7px]">Autenticidade</span>
                    </div>
                  </div>
                );
              }

              // Text or Variable
              const rawContent = el.content || (el.variableTag ? `{{${el.variableTag}}}` : '');
              const renderedContent = substitute(rawContent);

              return (
                <div
                  key={el.id}
                  className="absolute pointer-events-none overflow-hidden"
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                    zIndex: el.zIndex,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent:
                      el.style?.textAlign === 'center'
                        ? 'center'
                        : el.style?.textAlign === 'right'
                          ? 'flex-end'
                          : 'flex-start',
                  }}
                >
                  <p
                    className="whitespace-pre-line leading-relaxed"
                    style={{
                      fontFamily: el.style?.fontFamily || 'Inter',
                      fontSize: `${Math.max(8, (el.style?.fontSize || 14) * 0.95)}px`,
                      fontWeight: el.style?.fontWeight || 'normal',
                      color: el.style?.color || '#142420',
                      textAlign: el.style?.textAlign || 'left',
                      letterSpacing: el.style?.letterSpacing ? `${el.style.letterSpacing}px` : undefined,
                      textTransform: el.style?.textTransform || 'none',
                    }}
                  >
                    {renderedContent}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
