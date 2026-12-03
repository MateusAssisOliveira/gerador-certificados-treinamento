'use client';

import React, { useRef } from 'react';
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
  ChevronDown,
  Plus,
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
  { label: 'Padrão (Limpa)', value: 'Inter' },
  { label: 'Cinzel (Clássica / Solene)', value: 'Cinzel' },
  { label: 'Playfair (Elegante)', value: 'Playfair Display' },
  { label: 'Montserrat (Moderna)', value: 'Montserrat' },
];

const QUICK_FIELD_CHIPS = [
  { tag: 'nome_colaborador', label: 'Nome do Aluno' },
  { tag: 'cpf', label: 'CPF' },
  { tag: 'nome_curso', label: 'Curso' },
  { tag: 'carga_horaria', label: 'Carga Horária' },
  { tag: 'data_realizacao', label: 'Data' },
  { tag: 'nome_empresa', label: 'Empresa Cliente' },
  { tag: 'instituicao_ensino', label: 'Emissora' },
  { tag: 'instrutor', label: 'Instrutor' },
  { tag: 'codigo_autenticidade', label: 'Código' },
];

export const PropertyInspector: React.FC<PropertyInspectorProps> = ({
  element,
  onUpdate,
  onDuplicate,
  onDelete,
  pageWidthMm,
  pageHeightMm,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  if (!element) {
    return (
      <aside className="w-full lg:w-72 xl:w-80 lg:border-l border-border bg-surface flex flex-col items-center justify-center p-6 text-center select-none h-full">
        <div className="w-10 h-10 rounded-lg bg-surface-2 flex items-center justify-center text-text-muted mb-3">
          <Type className="w-5 h-5" />
        </div>
        <p className="font-semibold text-xs text-text">Clique em qualquer item do certificado</p>
        <p className="text-[11px] text-text-muted mt-1 leading-relaxed">
          Selecione um texto, nome, logo ou moldura na folha ao lado para editar de forma rápida.
        </p>
      </aside>
    );
  }

  const isTextOrVar = element.type === 'text' || element.type === 'variable';

  // Insere {{tag}} exatamente na posição do cursor dentro do texto
  const handleInsertVariableIntoText = (tag: string) => {
    const token = `{{${tag}}}`;
    const currentText = element.content || '';
    const textarea = textareaRef.current;

    if (textarea) {
      const start = textarea.selectionStart ?? currentText.length;
      const end = textarea.selectionEnd ?? currentText.length;
      const before = currentText.slice(0, start);
      const after = currentText.slice(end);
      const needsSpaceBefore = before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n');
      const inserted = `${needsSpaceBefore ? ' ' : ''}${token}`;
      const nextValue = before + inserted + after;

      onUpdate({ content: nextValue });

      requestAnimationFrame(() => {
        textarea.focus();
        const cursorPos = start + inserted.length;
        textarea.setSelectionRange(cursorPos, cursorPos);
      });
    } else {
      const separator = currentText && !currentText.endsWith(' ') ? ' ' : '';
      onUpdate({ content: `${currentText}${separator}${token}` });
    }
  };

  const handleAlign = (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    switch (type) {
      case 'left':
        onUpdate({ xMm: 10 });
        break;
      case 'center':
        onUpdate({ xMm: Math.round((pageWidthMm - element.widthMm) / 2) });
        break;
      case 'right':
        onUpdate({ xMm: Math.round(pageWidthMm - element.widthMm - 10) });
        break;
      case 'top':
        onUpdate({ yMm: 10 });
        break;
      case 'middle':
        onUpdate({ yMm: Math.round((pageHeightMm - element.heightMm) / 2) });
        break;
      case 'bottom':
        onUpdate({ yMm: Math.round(pageHeightMm - element.heightMm - 10) });
        break;
    }
  };

  return (
    <aside className="w-full lg:w-72 xl:w-80 lg:border-l border-border bg-surface flex flex-col h-full select-none">
      {/* Header */}
      <div className="p-3 border-b border-border bg-surface-2 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <input
            type="text"
            value={element.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className="bg-transparent hover:bg-surface focus:bg-surface px-1.5 py-0.5 rounded text-xs font-bold text-text focus:outline-none focus:ring-1 focus:ring-accent truncate max-w-[175px]"
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onDuplicate(element.id)}
            className="p-1.5 rounded-md hover:bg-surface text-text-muted hover:text-text transition-colors cursor-pointer"
            title="Duplicar (Ctrl+D)"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(element.id)}
            className="p-1.5 rounded-md hover:bg-danger/10 text-text-muted hover:text-danger transition-colors cursor-pointer"
            title="Excluir (Delete)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
        {/* === MODO SIMPLES (sempre visível) === */}

        {/* Dynamic Variable Quick Selector */}
        {element.type === 'variable' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-accent flex items-center gap-1.5">
              <Variable className="w-3.5 h-3.5" />
              Qual dado preencher aqui?
            </span>
            <select
              value={element.variableTag || ''}
              onChange={(e) => {
                const tag = e.target.value;
                const found = DYNAMIC_VARIABLES.find((v) => v.tag === tag);
                onUpdate({
                  variableTag: tag,
                  content: `{{${tag}}}`,
                  name: found ? found.label : `Campo: ${tag}`,
                });
              }}
              className="w-full px-3 py-2 rounded-lg bg-surface border border-accent/40 text-text font-medium text-xs focus:outline-none focus:border-accent cursor-pointer"
            >
              {DYNAMIC_VARIABLES.map((v) => (
                <option key={v.tag} value={v.tag}>
                  {v.label}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-text-muted">
              Substituído automaticamente pelos dados da planilha na emissão em lote.
            </p>
          </div>
        )}

        {/* Text Content + Easy Click-to-Insert Dynamic Fields */}
        {element.type === 'text' && (
          <div className="space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-accent" />
              Texto do Bloco
            </span>
            <textarea
              ref={textareaRef}
              value={element.content || ''}
              onChange={(e) => onUpdate({ content: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text text-xs focus:outline-none focus:border-accent leading-relaxed resize-y"
              placeholder="Escreva o texto aqui..."
            />

            {/* Chips clicáveis para inserir campos automáticos no texto */}
            <div className="p-2.5 rounded-lg bg-surface-2 border border-border space-y-2">
              <p className="text-[10px] font-semibold text-text">
                Clique para inserir um dado automático no texto:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_FIELD_CHIPS.map((chip) => (
                  <button
                    key={chip.tag}
                    type="button"
                    onClick={() => handleInsertVariableIntoText(chip.tag)}
                    className="px-2 py-1 rounded-md bg-surface hover:bg-accent-soft border border-border hover:border-accent/40 text-[10px] font-semibold text-accent transition-colors flex items-center gap-1 cursor-pointer"
                    title={`Insere {{${chip.tag}}} na posição do cursor`}
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Essential Typography Controls */}
        {isTextOrVar && (
          <div className="space-y-3 pt-2 border-t border-border">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Aparência do Texto
            </span>

            {/* Font Family */}
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Fonte</label>
              <select
                value={element.style?.fontFamily || 'Inter'}
                onChange={(e) =>
                  onUpdate({
                    style: { ...element.style!, fontFamily: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs focus:outline-none focus:border-accent"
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
                <label className="text-[10px] text-text-muted mb-1 block">
                  Tamanho ({element.style?.fontSize || 12} pt)
                </label>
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
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Estilo</label>
                <select
                  value={element.style?.fontWeight || '400'}
                  onChange={(e) =>
                    onUpdate({
                      style: { ...element.style!, fontWeight: e.target.value as TextStyle['fontWeight'] },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text text-xs focus:outline-none focus:border-accent"
                >
                  <option value="400">Normal</option>
                  <option value="600">Semi-Negrito</option>
                  <option value="700">Negrito</option>
                  <option value="800">Extra-Negrito</option>
                </select>
              </div>
            </div>

            {/* Text Color & Align */}
            <div className="grid grid-cols-2 gap-2 items-end">
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Cor</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={element.style?.color || '#0B1218'}
                    onChange={(e) =>
                      onUpdate({
                        style: { ...element.style!, color: e.target.value },
                      })
                    }
                    className="w-7 h-7 rounded border border-border cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={element.style?.color || '#0B1218'}
                    onChange={(e) =>
                      onUpdate({
                        style: { ...element.style!, color: e.target.value },
                      })
                    }
                    className="w-full px-2 py-1.5 rounded-md bg-surface border border-border text-text font-mono text-[11px] uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Alinhamento</label>
                <div className="grid grid-cols-4 gap-0.5 p-0.5 rounded-md bg-surface-2 border border-border">
                  {(['left', 'center', 'right', 'justify'] as const).map((align) => (
                    <button
                      key={align}
                      onClick={() =>
                        onUpdate({
                          style: { ...element.style!, textAlign: align },
                        })
                      }
                      className={`py-1 rounded flex items-center justify-center transition-colors cursor-pointer ${
                        element.style?.textAlign === align
                          ? 'bg-surface text-accent font-bold shadow-xs'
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
            </div>
          </div>
        )}

        {/* Frame & Border Controls (visible directly when frame or line is selected) */}
        {(element.type === 'frame' || element.type === 'line' || element.border) && (
          <div className="space-y-3 pt-2 border-t border-border">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Cor & Espessura da Moldura
            </span>

            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Cor</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={element.border?.borderColor || '#0D7A5F'}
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
                  value={element.border?.borderColor || '#0D7A5F'}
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
                        borderColor: element.border?.borderColor || '#0D7A5F',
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
                        borderColor: element.border?.borderColor || '#0D7A5F',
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

        {/* Quick Center Button (always handy) */}
        <div className="pt-2 border-t border-border">
          <button
            onClick={() => handleAlign('center')}
            className="w-full py-1.5 rounded-lg bg-surface-2 hover:bg-accent-soft text-text hover:text-accent border border-border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <AlignCenter className="w-3.5 h-3.5" />
            <span>Centralizar na Folha</span>
          </button>
        </div>

        {/* === OPÇÕES AVANÇADAS (recolhido por padrão para não burocratizar) === */}
        <details className="group pt-2 border-t border-border">
          <summary className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center justify-between cursor-pointer list-none">
            <span>Opções Avançadas (medidas em mm)</span>
            <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
          </summary>

          <div className="mt-3 space-y-4">
            {/* Quick Align to Sheet */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold text-text-muted">Alinhamento na Folha</span>
              <div className="grid grid-cols-6 gap-1 p-1 rounded-lg bg-surface-2 border border-border text-text">
                <button
                  onClick={() => handleAlign('left')}
                  className="p-1 rounded hover:bg-surface flex items-center justify-center cursor-pointer"
                  title="Alinhar à Esquerda"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleAlign('center')}
                  className="p-1 rounded hover:bg-surface flex items-center justify-center cursor-pointer"
                  title="Centralizar Horizontalmente"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleAlign('right')}
                  className="p-1 rounded hover:bg-surface flex items-center justify-center cursor-pointer"
                  title="Alinhar à Direita"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleAlign('top')}
                  className="p-1 rounded hover:bg-surface flex items-center justify-center cursor-pointer"
                  title="Alinhar ao Topo"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleAlign('middle')}
                  className="p-1 rounded hover:bg-surface flex items-center justify-center cursor-pointer"
                  title="Centralizar Verticalmente"
                >
                  <Maximize className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleAlign('bottom')}
                  className="p-1 rounded hover:bg-surface flex items-center justify-center cursor-pointer"
                  title="Alinhar à Base"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Position & Dimensions (mm) */}
            <div className="grid grid-cols-2 gap-2 font-mono">
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Posição X (mm)</label>
                <input
                  type="number"
                  value={Math.round(element.xMm)}
                  onChange={(e) => onUpdate({ xMm: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Posição Y (mm)</label>
                <input
                  type="number"
                  value={Math.round(element.yMm)}
                  onChange={(e) => onUpdate({ yMm: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Largura (mm)</label>
                <input
                  type="number"
                  value={Math.round(element.widthMm)}
                  onChange={(e) => onUpdate({ widthMm: Math.max(5, Number(e.target.value)) })}
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="text-[10px] text-text-muted mb-1 block">Altura (mm)</label>
                <input
                  type="number"
                  value={Math.round(element.heightMm)}
                  onChange={(e) => onUpdate({ heightMm: Math.max(1, Number(e.target.value)) })}
                  className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            {/* Shrink-to-fit toggle */}
            {isTextOrVar && (
              <div className="p-2.5 rounded-lg bg-surface-2 border border-border flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-text">Auto-Ajuste para nomes longos</p>
                  <p className="text-[10px] text-text-muted">Reduz a fonte automaticamente se passar da largura</p>
                </div>
                <input
                  type="checkbox"
                  checked={element.style?.shrinkToFit ?? true}
                  onChange={(e) =>
                    onUpdate({
                      style: { ...element.style!, shrinkToFit: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-accent focus:ring-0 cursor-pointer"
                />
              </div>
            )}
          </div>
        </details>
      </div>
    </aside>
  );
};
