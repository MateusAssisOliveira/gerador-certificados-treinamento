'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Eye,
  FileDown,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Check,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { Orientation } from '@/types/certificate';

interface EditorHeaderProps {
  templateName: string;
  onNameChange: (name: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  orientation: Orientation;
  onOrientationChange: (orientation: Orientation) => void;
  activeSide: 'front' | 'back';
  hasBackPage: boolean;
  onChangeSide: (side: 'front' | 'back') => void;
  onRemoveBackPage: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isDirty: boolean;
  onSave: () => void;
  onPreview: () => void;
  onExportPdf: () => void;
  isExporting: boolean;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  templateName,
  onNameChange,
  category,
  onCategoryChange,
  orientation,
  onOrientationChange,
  activeSide,
  hasBackPage,
  onChangeSide,
  onRemoveBackPage,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isDirty,
  onSave,
  onPreview,
  onExportPdf,
  isExporting,
}) => {
  return (
    <header className="h-14 border-b border-border bg-surface px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 z-30 select-none">
      {/* Left: Back & Template Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link
          href="/"
          className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition-colors shrink-0"
          title="Voltar para Biblioteca de Modelos"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </Link>

        <div className="flex items-center gap-2 min-w-0">
          <input
            type="text"
            value={templateName}
            onChange={(e) => onNameChange(e.target.value)}
            className="bg-transparent hover:bg-surface-2 focus:bg-surface px-2 py-1 rounded-md text-xs sm:text-sm font-bold text-text border border-transparent focus:border-brand focus:outline-none transition-all truncate max-w-[150px] sm:max-w-xs"
            placeholder="Nome do Modelo..."
          />

          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="hidden md:block text-xs bg-surface-2 border border-border text-text rounded-md px-2 py-1 focus:outline-none focus:border-brand"
          >
            <option value="Segurança do Trabalho (NRs)">Segurança do Trabalho (NRs)</option>
            <option value="Corporativo & Liderança">Corporativo & Liderança</option>
            <option value="Acadêmico & Homenagens">Acadêmico & Homenagens</option>
            <option value="Tecnologia & Inovação">Tecnologia & Inovação</option>
            <option value="Geral">Geral</option>
          </select>
        </div>
      </div>

      {/* Middle: Frente/Verso, Undo/Redo, Orientation & Zoom Controls */}
      <div className="flex items-center gap-1.5">
        {/* Frente / Verso Switcher (always visible on all viewports) */}
        <div className="flex items-center p-0.5 rounded-lg bg-surface-2 border border-border text-xs">
          <button
            type="button"
            onClick={() => onChangeSide('front')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
              activeSide === 'front'
                ? 'bg-surface text-text shadow-xs'
                : 'text-text-muted hover:text-text'
            }`}
          >
            Frente
          </button>
          <button
            type="button"
            onClick={() => onChangeSide('back')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
              activeSide === 'back'
                ? 'bg-accent text-white shadow-xs'
                : 'text-text-muted hover:text-text'
            }`}
            title={hasBackPage ? 'Editar Verso do Certificado' : 'Ativar Verso (Conteúdo Programático)'}
          >
            <span>{hasBackPage ? 'Verso' : '+ Verso'}</span>
          </button>
          {hasBackPage && activeSide === 'back' && (
            <button
              type="button"
              onClick={onRemoveBackPage}
              className="p-1 ml-0.5 rounded-md text-text-muted hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
              title="Remover verso (voltar para certificado de 1 página)"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-surface-2 border border-border text-xs">
        {/* Undo / Redo */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="p-1 rounded text-text-muted hover:text-text disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
          title="Desfazer (Ctrl+Z)"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="p-1 rounded text-text-muted hover:text-text disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
          title="Refazer (Ctrl+Y)"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-3.5 bg-border mx-1" />

        {/* Orientation Toggle */}
        <button
          onClick={() => onOrientationChange(orientation === 'landscape' ? 'portrait' : 'landscape')}
          className="px-2 py-0.5 rounded hover:bg-surface text-text font-medium flex items-center gap-1.5 transition-colors"
          title="Alternar Orientação A4"
        >
          <RotateCw className="w-3 h-3 text-brand" />
          <span>A4 {orientation === 'landscape' ? 'Paisagem' : 'Retrato'}</span>
        </button>

        <div className="w-px h-3.5 bg-border mx-1" />

        {/* Zoom */}
        <button
          onClick={onZoomOut}
          className="p-1 rounded text-text-muted hover:text-text transition-colors"
          title="Diminuir Zoom"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="w-10 text-center font-mono font-medium text-text text-[11px]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={onZoomIn}
          className="p-1 rounded text-text-muted hover:text-text transition-colors"
          title="Aumentar Zoom"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onZoomFit}
          className="p-1 rounded text-text-muted hover:text-text transition-colors"
          title="Ajustar à Tela"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        </div>
      </div>

      {/* Right: Preview, Export & Save */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={onPreview}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-2 hover:bg-surface border border-border text-text flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-brand" />
          <span className="hidden sm:inline">Prévia</span>
        </button>

        <button
          onClick={onExportPdf}
          disabled={isExporting}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-2 hover:bg-surface border border-border text-text flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Baixar PDF de teste com motor vetorial"
        >
          <FileDown className="w-3.5 h-3.5 text-text-muted" />
          <span className="hidden sm:inline">{isExporting ? '...' : 'PDF'}</span>
        </button>

        <button
          onClick={onSave}
          className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${
            isDirty
              ? 'bg-accent hover:bg-accent-hover text-white'
              : 'bg-brand hover:bg-brand-hover text-brand-fg'
          }`}
        >
          {isDirty ? (
            <>
              <Save className="w-3.5 h-3.5" />
              <span>Salvar</span>
            </>
          ) : (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Salvo</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
