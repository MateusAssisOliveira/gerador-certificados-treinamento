'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Layers, Sliders, Maximize2, X } from 'lucide-react';
import { EditorHeader } from '@/components/editor/EditorHeader';
import { ElementsSidebar } from '@/components/editor/ElementsSidebar';
import { CertificateCanvas } from '@/components/editor/CertificateCanvas';
import { PropertyInspector } from '@/components/editor/PropertyInspector';
import { LivePreviewModal } from '@/components/library/LivePreviewModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { CertificateTemplate, CanvasElement } from '@/types/certificate';
import { TemplateStorage } from '@/lib/storage/templateStorage';
import { INITIAL_PRESETS, createDefaultBackElements } from '@/lib/constants/presets';
import { generateCertificatePdfBytes, downloadPdfBlob } from '@/lib/pdf/pdfExport';
import { MOCK_PARTICIPANTS } from '@/lib/constants/variables';

function CertificateStudioInner() {
  const searchParams = useSearchParams();
  const templateId = searchParams.get('id');

  // Active Template State
  const [template, setTemplate] = useState<CertificateTemplate>(() => {
    if (templateId) {
      const found = TemplateStorage.getById(templateId);
      if (found) return JSON.parse(JSON.stringify(found));
    }
    return JSON.parse(JSON.stringify(INITIAL_PRESETS[0]));
  });

  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [zoom, setZoom] = useState<number>(0.85);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [mobileDrawer, setMobileDrawer] = useState<'none' | 'elements' | 'properties'>('none');

  // History stack for Undo / Redo
  const [history, setHistory] = useState<CertificateTemplate[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Responsive auto-fit zoom calculated from actual viewport & orientation
  const computeFitZoom = useCallback((orientation: 'landscape' | 'portrait') => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isDesktop = w >= 1024;
    const sidebarAllowance = isDesktop ? (w >= 1280 ? 640 : 576) : 0;
    const availW = Math.max(260, w - sidebarAllowance - 48);
    const availH = Math.max(260, h - (isDesktop ? 56 : 104) - 48);

    const canvasW = (orientation === 'landscape' ? 297 : 210) * 3.6;
    const canvasH = (orientation === 'landscape' ? 210 : 297) * 3.6;
    const fit = Math.min(availW / canvasW, availH / canvasH, 1.0);
    return Math.max(0.25, Math.round(fit * 100) / 100);
  }, []);

  useEffect(() => {
    const updateZoomForViewport = () => {
      setZoom(computeFitZoom(template.orientation));
    };

    updateZoomForViewport();
    window.addEventListener('resize', updateZoomForViewport);
    return () => window.removeEventListener('resize', updateZoomForViewport);
  }, [computeFitZoom, template.orientation]);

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

  // Push current state to undo history
  const pushHistory = (newTemplate: CertificateTemplate) => {
    setHistory((prev) => {
      const currentSlice = prev.slice(0, historyIndex + 1);
      return [...currentSlice, JSON.parse(JSON.stringify(newTemplate))].slice(-30);
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 29));
    setIsDirty(true);
  };

  // Initial load if templateId changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (templateId) {
        const found = TemplateStorage.getById(templateId);
        if (found) {
          setTemplate(JSON.parse(JSON.stringify(found)));
          setHistory([JSON.parse(JSON.stringify(found))]);
          setHistoryIndex(0);
          setIsDirty(false);
        }
      } else {
        setHistory([JSON.parse(JSON.stringify(INITIAL_PRESETS[0]))]);
        setHistoryIndex(0);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [templateId]);

  // Handle Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setTemplate(JSON.parse(JSON.stringify(history[newIndex])));
      setIsDirty(true);
    }
  }, [history, historyIndex]);

  // Handle Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setTemplate(JSON.parse(JSON.stringify(history[newIndex])));
      setIsDirty(true);
    }
  }, [history, historyIndex]);

  // Save handler
  const handleSave = useCallback(() => {
    const saved = TemplateStorage.save(template);
    setTemplate(saved);
    setIsDirty(false);
    addToast(`Modelo "${saved.name}" salvo com sucesso!`, 'success');
  }, [template]);

  // Global keyboard shortcuts (Ctrl+S, Ctrl+Z, Ctrl+Y)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (!['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        if (!['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, handleSave]);

  // Helpers for active side (front vs back)
  const activeElements = activeSide === 'front' ? template.elements : template.backElements || [];
  const activeBackground =
    activeSide === 'front'
      ? template.background
      : template.backBackground || { type: 'color' as const, color: '#FFFFFF' };

  const updateActiveElements = (nextElements: CanvasElement[]) => {
    const updatedTemplate: CertificateTemplate =
      activeSide === 'front'
        ? { ...template, elements: nextElements }
        : { ...template, hasBackPage: true, backElements: nextElements };
    setTemplate(updatedTemplate);
    pushHistory(updatedTemplate);
  };

  const handleChangeSide = (side: 'front' | 'back') => {
    if (side === 'back' && !template.hasBackPage) {
      const defaultBack = createDefaultBackElements(template.orientation);
      const updatedTemplate: CertificateTemplate = {
        ...template,
        hasBackPage: true,
        backBackground: template.backBackground || { type: 'color', color: '#FFFFFF' },
        backElements:
          template.backElements && template.backElements.length > 0
            ? template.backElements
            : defaultBack,
      };
      setTemplate(updatedTemplate);
      pushHistory(updatedTemplate);
    }
    setSelectedElementId(null);
    setActiveSide(side);
  };

  const handleRemoveBackPage = () => {
    if (confirm('Deseja remover o verso e manter este certificado com apenas 1 página (Frente)?')) {
      const updatedTemplate: CertificateTemplate = {
        ...template,
        hasBackPage: false,
      };
      setTemplate(updatedTemplate);
      pushHistory(updatedTemplate);
      setSelectedElementId(null);
      setActiveSide('front');
    }
  };

  // Element actions
  const handleAddElement = (partialEl: Partial<CanvasElement>) => {
    const isLandscape = template.orientation === 'landscape';
    const pageWidthMm = isLandscape ? 297 : 210;
    const pageHeightMm = isLandscape ? 210 : 297;

    const widthMm = partialEl.widthMm || 80;
    const heightMm = partialEl.heightMm || 20;

    const maxZ = activeElements.reduce((max, el) => Math.max(max, el.zIndex), 0);

    const newElement: CanvasElement = {
      id: `el-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: partialEl.type || 'text',
      name: partialEl.name || 'Novo Elemento',
      xMm: partialEl.xMm ?? Math.round((pageWidthMm - widthMm) / 2),
      yMm: partialEl.yMm ?? Math.round((pageHeightMm - heightMm) / 2),
      widthMm,
      heightMm,
      zIndex: maxZ + 1,
      content: partialEl.content,
      variableTag: partialEl.variableTag,
      imageUrl: partialEl.imageUrl,
      frameType: partialEl.frameType,
      style: partialEl.style,
      border: partialEl.border,
      hidden: false,
      locked: false,
    };

    updateActiveElements([...activeElements, newElement]);
    setSelectedElementId(newElement.id);
  };

  const handleUpdateElement = (id: string, updates: Partial<CanvasElement>) => {
    const updatedElements = activeElements.map((el) => {
      if (el.id === id) {
        return { ...el, ...updates };
      }
      return el;
    });

    updateActiveElements(updatedElements);
  };

  const handleDeleteElement = (id: string) => {
    const updatedElements = activeElements.filter((el) => el.id !== id);
    updateActiveElements(updatedElements);
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  const handleDuplicateElement = (id: string) => {
    const target = activeElements.find((el) => el.id === id);
    if (!target) return;

    const maxZ = activeElements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const duplicated: CanvasElement = {
      ...JSON.parse(JSON.stringify(target)),
      id: `el-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: `${target.name} (Cópia)`,
      xMm: target.xMm + 5,
      yMm: target.yMm + 5,
      zIndex: maxZ + 1,
    };

    updateActiveElements([...activeElements, duplicated]);
    setSelectedElementId(duplicated.id);
  };

  const handleReorderElement = (id: string, direction: 'up' | 'down') => {
    const index = activeElements.findIndex((el) => el.id === id);
    if (index === -1) return;

    const updatedElements = [...activeElements];
    if (direction === 'up' && index < updatedElements.length - 1) {
      const temp = updatedElements[index].zIndex;
      updatedElements[index].zIndex = updatedElements[index + 1].zIndex;
      updatedElements[index + 1].zIndex = temp;
      const swap = updatedElements[index];
      updatedElements[index] = updatedElements[index + 1];
      updatedElements[index + 1] = swap;
    } else if (direction === 'down' && index > 0) {
      const temp = updatedElements[index].zIndex;
      updatedElements[index].zIndex = updatedElements[index - 1].zIndex;
      updatedElements[index - 1].zIndex = temp;
      const swap = updatedElements[index];
      updatedElements[index] = updatedElements[index - 1];
      updatedElements[index - 1] = swap;
    }

    updateActiveElements(updatedElements);
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const mockData = MOCK_PARTICIPANTS[0].data;
      const pdfBytes = await generateCertificatePdfBytes(template, mockData);
      const filename = `${template.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`;
      downloadPdfBlob(pdfBytes, filename);
      addToast('PDF vetorial gerado com sucesso!', 'success');
    } catch (e) {
      console.error(e);
      addToast('Erro ao exportar PDF', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const selectedElement = activeElements.find((el) => el.id === selectedElementId) || null;
  const isLandscape = template.orientation === 'landscape';
  const pageWidthMm = isLandscape ? 297 : 210;
  const pageHeightMm = isLandscape ? 210 : 297;

  return (
    <div className="h-[100dvh] flex flex-col bg-surface-canvas text-text overflow-hidden selection:bg-accent-soft selection:text-accent">
      {/* Top Bar */}
      <EditorHeader
        templateName={template.name}
        onNameChange={(name) => {
          const upd = { ...template, name };
          setTemplate(upd);
          pushHistory(upd);
        }}
        category={template.category}
        onCategoryChange={(cat) => {
          const upd = { ...template, category: cat };
          setTemplate(upd);
          pushHistory(upd);
        }}
        orientation={template.orientation}
        onOrientationChange={(ori) => {
          const upd = { ...template, orientation: ori };
          setTemplate(upd);
          pushHistory(upd);
        }}
        activeSide={activeSide}
        hasBackPage={Boolean(template.hasBackPage)}
        onChangeSide={handleChangeSide}
        onRemoveBackPage={handleRemoveBackPage}
        zoom={zoom}
        onZoomIn={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 10) / 10))}
        onZoomOut={() => setZoom((z) => Math.max(0.25, Math.round((z - 0.1) * 10) / 10))}
        onZoomFit={() => setZoom(computeFitZoom(template.orientation))}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        isDirty={isDirty}
        onSave={handleSave}
        onPreview={() => setIsPreviewOpen(true)}
        onExportPdf={handleExportPdf}
        isExporting={isExporting}
      />

      {/* Studio Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left: Elements, Layers & Background (Desktop permanent, Mobile drawer) */}
        <div className="hidden lg:flex h-full shrink-0">
          <ElementsSidebar
            onAddElement={handleAddElement}
            elements={activeElements}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onUpdateElement={handleUpdateElement}
            onDeleteElement={handleDeleteElement}
            onDuplicateElement={handleDuplicateElement}
            onReorderElement={handleReorderElement}
            backgroundColor={activeBackground.color || '#FFFFFF'}
            pageWidthMm={pageWidthMm}
            pageHeightMm={pageHeightMm}
            onBackgroundColorChange={(color) => {
              const upd =
                activeSide === 'front'
                  ? { ...template, background: { ...template.background, color } }
                  : { ...template, backBackground: { ...activeBackground, color } };
              setTemplate(upd);
              pushHistory(upd);
            }}
            backgroundImageUrl={activeBackground.imageUrl}
            onBackgroundImageChange={(url) => {
              const nextBg = {
                ...activeBackground,
                type: url ? ('image' as const) : ('color' as const),
                imageUrl: url,
              };
              const upd =
                activeSide === 'front'
                  ? { ...template, background: nextBg }
                  : { ...template, backBackground: nextBg };
              setTemplate(upd);
              pushHistory(upd);
            }}
            onLoadPreset={(preset) => {
              const loaded = {
                ...JSON.parse(JSON.stringify(preset)),
                id: template.id,
                name: template.name,
              };
              setTemplate(loaded);
              pushHistory(loaded);
            }}
          />
        </div>

        {/* Center: Live Interactive A4 Canvas */}
        <div className="flex-1 h-full overflow-hidden flex flex-col">
          <CertificateCanvas
            orientation={template.orientation}
            backgroundColor={activeBackground.color || '#FFFFFF'}
            backgroundImageUrl={activeBackground.imageUrl}
            elements={activeElements}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onUpdateElement={handleUpdateElement}
            onDeleteElement={handleDeleteElement}
            onDuplicateElement={handleDuplicateElement}
            zoom={zoom}
          />
        </div>

        {/* Right: Property Inspector (Desktop permanent, Mobile drawer) */}
        <div className="hidden lg:flex h-full shrink-0">
          <PropertyInspector
            element={selectedElement}
            onUpdate={(updates) => {
              if (selectedElementId) {
                handleUpdateElement(selectedElementId, updates);
              }
            }}
            onDuplicate={handleDuplicateElement}
            onDelete={handleDeleteElement}
            pageWidthMm={pageWidthMm}
            pageHeightMm={pageHeightMm}
          />
        </div>

        {/* Mobile / Tablet Bottom Drawer Modal */}
        {mobileDrawer !== 'none' && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileDrawer('none');
            }}
            className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs animate-in fade-in"
          >
            <div className="w-full max-h-[80vh] bg-surface rounded-t-2xl border-t border-border flex flex-col overflow-hidden shadow-2xl">
              <div className="p-3 border-b border-border flex items-center justify-between bg-surface-2">
                <span className="text-xs font-bold text-text">
                  {mobileDrawer === 'elements' ? 'Elementos & Camadas' : 'Propriedades do Elemento'}
                </span>
                <button
                  onClick={() => setMobileDrawer('none')}
                  className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                {mobileDrawer === 'elements' ? (
                  <ElementsSidebar
                    onAddElement={(el) => {
                      handleAddElement(el);
                      setMobileDrawer('none');
                    }}
                    elements={activeElements}
                    selectedElementId={selectedElementId}
                    onSelectElement={(id) => {
                      setSelectedElementId(id);
                      if (id) setMobileDrawer('properties');
                    }}
                    onUpdateElement={handleUpdateElement}
                    onDeleteElement={handleDeleteElement}
                    onDuplicateElement={handleDuplicateElement}
                    onReorderElement={handleReorderElement}
                    backgroundColor={activeBackground.color || '#FFFFFF'}
                    pageWidthMm={pageWidthMm}
                    pageHeightMm={pageHeightMm}
                    onBackgroundColorChange={(color) => {
                      const upd =
                        activeSide === 'front'
                          ? { ...template, background: { ...template.background, color } }
                          : { ...template, backBackground: { ...activeBackground, color } };
                      setTemplate(upd);
                      pushHistory(upd);
                    }}
                    backgroundImageUrl={activeBackground.imageUrl}
                    onBackgroundImageChange={(url) => {
                      const nextBg = {
                        ...activeBackground,
                        type: url ? ('image' as const) : ('color' as const),
                        imageUrl: url,
                      };
                      const upd =
                        activeSide === 'front'
                          ? { ...template, background: nextBg }
                          : { ...template, backBackground: nextBg };
                      setTemplate(upd);
                      pushHistory(upd);
                    }}
                    onLoadPreset={(preset) => {
                      const loaded = {
                        ...JSON.parse(JSON.stringify(preset)),
                        id: template.id,
                        name: template.name,
                      };
                      setTemplate(loaded);
                      pushHistory(loaded);
                      setMobileDrawer('none');
                    }}
                  />
                ) : (
                  <PropertyInspector
                    element={selectedElement}
                    onUpdate={(updates) => {
                      if (selectedElementId) {
                        handleUpdateElement(selectedElementId, updates);
                      }
                    }}
                    onDuplicate={handleDuplicateElement}
                    onDelete={handleDeleteElement}
                    pageWidthMm={pageWidthMm}
                    pageHeightMm={pageHeightMm}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation Toolbar */}
      <div className="lg:hidden h-12 border-t border-border bg-surface px-3 flex items-center justify-around z-20 shrink-0">
        <button
          onClick={() => setMobileDrawer((cur) => (cur === 'elements' ? 'none' : 'elements'))}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            mobileDrawer === 'elements'
              ? 'bg-accent-soft text-accent'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Elementos</span>
        </button>

        <button
          onClick={() => setMobileDrawer((cur) => (cur === 'properties' ? 'none' : 'properties'))}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            mobileDrawer === 'properties'
              ? 'bg-accent-soft text-accent'
              : selectedElement
              ? 'bg-accent text-white shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>{selectedElement ? 'Editar Selecionado' : 'Propriedades'}</span>
        </button>

        <button
          onClick={() => setZoom(computeFitZoom(template.orientation))}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-text-muted hover:text-text flex items-center gap-1.5 cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
          <span>{Math.round(zoom * 100)}%</span>
        </button>
      </div>

      {/* Realistic Live Preview Modal */}
      {isPreviewOpen && (
        <LivePreviewModal
          template={template}
          onClose={() => setIsPreviewOpen(false)}
          onToast={addToast}
        />
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default function CertificateStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen bg-bg flex items-center justify-center text-text-muted text-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
            <p className="text-xs">Carregando Estúdio de Certificados...</p>
          </div>
        </div>
      }
    >
      <CertificateStudioInner />
    </Suspense>
  );
}
