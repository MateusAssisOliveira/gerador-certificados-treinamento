'use client';

import React from 'react';
import {
  Copy,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ArrowUp,
  ArrowDown,
  Maximize,
  Type,
  Variable,
} from 'lucide-react';
import { CanvasElement, TextStyle, BorderStyle } from '@/types/certificate';
import { DYNAMIC_VARIABLES } from '@/lib/constants/variables';

interface PropertyInspectorProps {
  element: CanvasElement | null;
  onUpdate: (updates: Partial<CanvasElement>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  pageWidthMm: number;
  pageHeightMm: number;
}

const FONT_FAMILIES = [
  { label: 'Geist Sans (Padrão)', value: 'Inter' },
  { label: 'Cinzel (Solene / Clássica)', value: 'Cinzel' },
  { label: 'Playfair Display (Serifada Elegante)', value: 'Playfair Display' },
  { label: 'Montserrat (Moderna Geométrica)', value: 'Montserrat' },
];

export const PropertyInspector: React.FC<PropertyInspectorProps> = ({
  element,
  onUpdate,
  onDuplicate,
  onDelete,
  pageWidthMm,
  pageHeightMm,
}) => {
  if (!element) {
    return (
      <aside className="w-80 border-l border-border bg-surface flex flex-col items-center justify-center p-6 text-center select-none h-full">
        <div className="w-10 h-10 rounded-lg bg-surface-2 flex items-center justify-center text-text-muted mb-3">
          <Type className="w-5 h-5" />
        </div>
        <p className="font-semibold text-xs text-text">Nenhum elemento selecionado</p>
        <p className="text-[11px] text-text-muted mt-1 leading-relaxed">
          Clique em um texto, moldura ou variável no certificado para editar dimensões, tipografia e propriedades.
        </p>
      </aside>
    );
  }

  const isTextOrVar = element.type === 'text' || element.type === 'variable';

  const handleAlign = (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    switch (type) {
      case 'left':
        onUpdate({ xMm: 15 });
        break;
      case 'center':
        onUpdate({ xMm: Math.round((pageWidthMm - element.widthMm) / 2) });
        break;
      case 'right':
        onUpdate({ xMm: Math.round(pageWidthMm - element.widthMm - 15) });
        break;
      case 'top':
        onUpdate({ yMm: 15 });
        break;
      case 'middle':
        onUpdate({ yMm: Math.round((pageHeightMm - element.heightMm) / 2) });
        break;
      case 'bottom':
        onUpdate({ yMm: Math.round(pageHeightMm - element.heightMm - 15) });
        break;
    }
  };

  return (
    <aside className="w-80 border-l border-border bg-surface flex flex-col h-full select-none">
      {/* Header */}
      <div className="p-3 border-b border-border bg-surface-2 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-soft text-brand border border-brand/20">
            {element.type}
          </span>
          <input
            type="text"
            value={element.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className="bg-transparent hover:bg-surface focus:bg-surface px-1.5 py-0.5 rounded text-xs font-semibold text-text focus:outline-none focus:ring-1 focus:ring-brand truncate max-w-[150px]"
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onDuplicate(element.id)}
            className="p-1.5 rounded-md hover:bg-surface text-text-muted hover:text-text transition-colors"
            title="Duplicar (Ctrl+D)"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(element.id)}
            className="p-1.5 rounded-md hover:bg-rose-50 text-text-muted hover:text-danger transition-colors"
            title="Excluir (Delete)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
        {/* Quick Align to Sheet */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Alinhamento Rápido na Folha
          </span>
          <div className="grid grid-cols-6 gap-1 p-1 rounded-lg bg-surface-2 border border-border text-text">
            <button
              onClick={() => handleAlign('left')}
              className="p-1 rounded hover:bg-surface flex items-center justify-center"
              title="Alinhar à Esquerda da Folha"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleAlign('center')}
              className="p-1 rounded hover:bg-surface flex items-center justify-center font-bold"
              title="Centralizar Horizontalmente"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleAlign('right')}
              className="p-1 rounded hover:bg-surface flex items-center justify-center"
              title="Alinhar à Direita da Folha"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleAlign('top')}
              className="p-1 rounded hover:bg-surface flex items-center justify-center"
              title="Alinhar ao Topo"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleAlign('middle')}
              className="p-1 rounded hover:bg-surface flex items-center justify-center"
              title="Centralizar Verticalmente"
            >
              <Maximize className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleAlign('bottom')}
              className="p-1 rounded hover:bg-surface flex items-center justify-center"
              title="Alinhar à Base"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Position & Dimensions (mm) */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Posição & Dimensões (mm)
          </span>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Posição X (mm)</label>
              <input
                type="number"
                value={Math.round(element.xMm)}
                onChange={(e) => onUpdate({ xMm: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Posição Y (mm)</label>
              <input
                type="number"
                value={Math.round(element.yMm)}
                onChange={(e) => onUpdate({ yMm: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Largura W (mm)</label>
              <input
                type="number"
                value={Math.round(element.widthMm)}
                onChange={(e) => onUpdate({ widthMm: Math.max(5, Number(e.target.value)) })}
                className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Altura H (mm)</label>
              <input
                type="number"
                value={Math.round(element.heightMm)}
                onChange={(e) => onUpdate({ heightMm: Math.max(1, Number(e.target.value)) })}
                className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-brand"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Variable Selection if type === 'variable' */}
        {element.type === 'variable' && (
          <div className="space-y-2 pt-2 border-t border-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand flex items-center gap-1.5">
              <Variable className="w-3.5 h-3.5" />
              Tag da Variável Dinâmica
            </span>
            <select
              value={element.variableTag || ''}
              onChange={(e) => {
                const tag = e.target.value;
                onUpdate({
                  variableTag: tag,
                  content: `{{${tag}}}`,
                  name: `Campo: ${tag}`,
                });
              }}
              className="w-full px-3 py-2 rounded-lg bg-surface border border-brand/30 text-brand font-mono text-xs focus:outline-none focus:border-brand cursor-pointer"
            >
              {DYNAMIC_VARIABLES.map((v) => (
                <option key={v.tag} value={v.tag}>
                  {`{{${v.tag}}}`} — {v.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Text Content if type === 'text' */}
        {element.type === 'text' && (
          <div className="space-y-2 pt-2 border-t border-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-brand" />
              Conteúdo do Texto
            </span>
            <textarea
              value={element.content || ''}
              onChange={(e) => onUpdate({ content: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text text-xs focus:outline-none focus:border-brand leading-relaxed resize-none"
              placeholder="Digite o texto ou insira tags..."
            />
          </div>
        )}

        {/* Typography Controls */}
        {isTextOrVar && (
          <div className="space-y-3 pt-2 border-t border-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Estilo de Tipografia
            </span>

            {/* Font Family */}
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Família da Fonte</label>
              <select
                value={element.style?.fontFamily || 'Inter'}
                onChange={(e) =>
                  onUpdate({
                    style: { ...element.style!, fontFamily: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs focus:outline-none focus:border-brand"
              >
                {FONT_FAMILIES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Font Size & Weight */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Tamanho ({element.style?.fontSize || 12} pt)</label>
                <input
                  type="number"
                  min={6}
                  max={72}
                  value={element.style?.fontSize || 12}
                  onChange={(e) =>
                    onUpdate({
                      style: { ...element.style!, fontSize: Number(e.target.value) },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Peso (Weight)</label>
                <select
                  value={element.style?.fontWeight || '400'}
                  onChange={(e) =>
                    onUpdate({
                      style: { ...element.style!, fontWeight: e.target.value as TextStyle['fontWeight'] },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs focus:outline-none focus:border-brand"
                >
                  <option value="300">300 - Leve</option>
                  <option value="400">400 - Normal</option>
                  <option value="500">500 - Médio</option>
                  <option value="600">600 - Semi-Bold</option>
                  <option value="700">700 - Negrito</option>
                  <option value="800">800 - Extra-Bold</option>
                </select>
              </div>
            </div>

            {/* Text Color */}
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Cor do Texto</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={element.style?.color || '#142420'}
                  onChange={(e) =>
                    onUpdate({
                      style: { ...element.style!, color: e.target.value },
                    })
                  }
                  className="w-7 h-7 rounded border border-border cursor-pointer"
                />
                <input
                  type="text"
                  value={element.style?.color || '#142420'}
                  onChange={(e) =>
                    onUpdate({
                      style: { ...element.style!, color: e.target.value },
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-md bg-surface border border-border text-text font-mono text-xs uppercase"
                />
              </div>
            </div>

            {/* Text Align */}
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Alinhamento do Texto</label>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-surface-2 border border-border">
                {(['left', 'center', 'right', 'justify'] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() =>
                      onUpdate({
                        style: { ...element.style!, textAlign: align },
                      })
                    }
                    className={`py-1 rounded flex items-center justify-center transition-colors ${
                      element.style?.textAlign === align
                        ? 'bg-surface text-brand font-bold shadow-xs'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    {align === 'left' && <AlignLeft className="w-3.5 h-3.5" />}
                    {align === 'center' && <AlignCenter className="w-3.5 h-3.5" />}
                    {align === 'right' && <AlignRight className="w-3.5 h-3.5" />}
                    {align === 'justify' && <AlignJustify className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Shrink-to-fit toggle */}
            <div className="p-2.5 rounded-lg bg-surface-2 border border-border flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-text">Auto-Ajuste (Shrink-to-fit)</p>
                <p className="text-[10px] text-text-muted">Reduz tamanho para nomes longos</p>
              </div>
              <input
                type="checkbox"
                checked={element.style?.shrinkToFit ?? true}
                onChange={(e) =>
                  onUpdate({
                    style: { ...element.style!, shrinkToFit: e.target.checked },
                  })
                }
                className="w-4 h-4 rounded text-brand focus:ring-0 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Frame & Border Controls */}
        {(element.type === 'frame' || element.type === 'line' || element.border) && (
          <div className="space-y-3 pt-2 border-t border-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Estilo da Borda / Moldura
            </span>

            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Cor da Moldura</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={element.border?.borderColor || '#0F4C3A'}
                  onChange={(e) =>
                    onUpdate({
                      border: {
                        borderColor: e.target.value,
                        borderWidth: element.border?.borderWidth || 1,
                        borderStyle: element.border?.borderStyle || 'solid',
                        borderRadius: element.border?.borderRadius || 0,
                      },
                    })
                  }
                  className="w-7 h-7 rounded border border-border cursor-pointer"
                />
                <input
                  type="text"
                  value={element.border?.borderColor || '#0F4C3A'}
                  onChange={(e) =>
                    onUpdate({
                      border: {
                        borderColor: e.target.value,
                        borderWidth: element.border?.borderWidth || 1,
                        borderStyle: element.border?.borderStyle || 'solid',
                        borderRadius: element.border?.borderRadius || 0,
                      },
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-md bg-surface border border-border text-text font-mono text-xs uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Espessura (pt)</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={element.border?.borderWidth || 1}
                  onChange={(e) =>
                    onUpdate({
                      border: {
                        borderColor: element.border?.borderColor || '#0F4C3A',
                        borderWidth: Number(e.target.value),
                        borderStyle: element.border?.borderStyle || 'solid',
                        borderRadius: element.border?.borderRadius || 0,
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Estilo</label>
                <select
                  value={element.border?.borderStyle || 'solid'}
                  onChange={(e) =>
                    onUpdate({
                      border: {
                        borderColor: element.border?.borderColor || '#0F4C3A',
                        borderWidth: element.border?.borderWidth || 1,
                        borderStyle: e.target.value as BorderStyle['borderStyle'],
                        borderRadius: element.border?.borderRadius || 0,
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs"
                >
                  <option value="solid">Sólida</option>
                  <option value="double">Dupla</option>
                  <option value="dashed">Tracejada</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
