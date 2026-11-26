'use client';

import React, { useState } from 'react';
import {
  Type,
  Variable,
  Image as ImageIcon,
  Square,
  Layers,
  Palette,
  Upload,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  PenTool,
} from 'lucide-react';
import { CanvasElement, CertificateTemplate } from '@/types/certificate';
import { DYNAMIC_VARIABLES } from '@/lib/constants/variables';
import { INITIAL_PRESETS } from '@/lib/constants/presets';

interface ElementsSidebarProps {
  onAddElement: (element: Partial<CanvasElement>) => void;
  elements: CanvasElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onDeleteElement: (id: string) => void;
  onDuplicateElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'up' | 'down') => void;
  backgroundColor: string;
  onBackgroundColorChange: (color: string) => void;
  backgroundImageUrl?: string;
  onBackgroundImageChange: (url?: string) => void;
  onLoadPreset: (preset: CertificateTemplate) => void;
}

export const ElementsSidebar: React.FC<ElementsSidebarProps> = ({
  onAddElement,
  elements,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onReorderElement,
  backgroundColor,
  onBackgroundColorChange,
  backgroundImageUrl,
  onBackgroundImageChange,
  onLoadPreset,
}) => {
  const [activeTab, setActiveTab] = useState<'elements' | 'layers' | 'background'>('elements');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onAddElement({
        type: 'image',
        name: file.name.substring(0, 20),
        widthMm: 45,
        heightMm: 25,
        imageUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onBackgroundImageChange(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <aside className="w-80 border-r border-border bg-surface flex flex-col h-full select-none">
      {/* Sidebar Tabs */}
      <div className="flex items-center border-b border-border p-1 bg-surface-2 text-xs">
        <button
          onClick={() => setActiveTab('elements')}
          className={`flex-1 py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'elements'
              ? 'bg-surface text-brand font-semibold shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Square className="w-3.5 h-3.5 text-brand" />
          <span>Elementos</span>
        </button>

        <button
          onClick={() => setActiveTab('layers')}
          className={`flex-1 py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'layers'
              ? 'bg-surface text-brand font-semibold shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-text-muted" />
          <span>Camadas ({elements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('background')}
          className={`flex-1 py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'background'
              ? 'bg-surface text-brand font-semibold shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Palette className="w-3.5 h-3.5 text-text-muted" />
          <span>Fundo</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeTab === 'elements' && (
          <>
            {/* Text Blocks */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-brand" />
                Textos & Títulos
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() =>
                    onAddElement({
                      type: 'text',
                      name: 'Título Principal',
                      content: 'CERTIFICADO',
                      widthMm: 200,
                      heightMm: 20,
                      style: {
                        fontFamily: 'Cinzel',
                        fontSize: 32,
                        fontWeight: '700',
                        color: '#142420',
                        textAlign: 'center',
                        lineHeight: 1.1,
                        letterSpacing: 4,
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                >
                  <p className="font-bold text-text">Título Solene</p>
                  <p className="text-[10px] text-text-muted">Cinzel / Caixa alta</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'text',
                      name: 'Subtítulo',
                      content: 'DE CONCLUSÃO E PARTICIPAÇÃO',
                      widthMm: 180,
                      heightMm: 10,
                      style: {
                        fontFamily: 'Montserrat',
                        fontSize: 11,
                        fontWeight: '600',
                        color: '#0F4C3A',
                        textAlign: 'center',
                        lineHeight: 1.2,
                        letterSpacing: 2,
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                >
                  <p className="font-bold text-text">Subtítulo</p>
                  <p className="text-[10px] text-brand">Verde Petróleo</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'text',
                      name: 'Corpo do Texto',
                      content:
                        'Certificamos que {{nome_colaborador}}, inscrito no CPF {{cpf}}, concluiu com pleno aproveitamento o treinamento de {{nome_curso}} com carga horária de {{carga_horaria}}.',
                      widthMm: 210,
                      heightMm: 30,
                      style: {
                        fontFamily: 'Inter',
                        fontSize: 11,
                        fontWeight: '400',
                        color: '#142420',
                        textAlign: 'center',
                        lineHeight: 1.6,
                        letterSpacing: 0,
                      },
                    })
                  }
                  className="col-span-2 p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                >
                  <p className="font-bold text-text">Parágrafo com Variáveis</p>
                  <p className="text-[10px] text-text-muted">Texto corrido regulamentar com tags</p>
                </button>
              </div>
            </div>

            {/* Dynamic Variables */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Variable className="w-3.5 h-3.5 text-brand" />
                Campos Dinâmicos (Variáveis)
              </span>
              <p className="text-[11px] text-text-muted">
                Insira tags preenchidas dinamicamente na emissão em lote:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DYNAMIC_VARIABLES.map((v) => (
                  <button
                    key={v.tag}
                    onClick={() =>
                      onAddElement({
                        type: 'variable',
                        name: `Campo: ${v.label}`,
                        content: `{{${v.tag}}}`,
                        variableTag: v.tag,
                        widthMm: v.tag === 'nome_colaborador' ? 200 : 100,
                        heightMm: v.tag === 'nome_colaborador' ? 16 : 10,
                        style: {
                          fontFamily: v.tag === 'nome_colaborador' ? 'Cinzel' : 'Inter',
                          fontSize: v.tag === 'nome_colaborador' ? 22 : 12,
                          fontWeight: '700',
                          color: v.tag === 'nome_colaborador' ? '#0F4C3A' : '#142420',
                          textAlign: 'center',
                          lineHeight: 1.2,
                          letterSpacing: 0.5,
                          shrinkToFit: true,
                        },
                      })
                    }
                    className="px-2.5 py-1 rounded-md bg-surface-2 hover:bg-brand-soft border border-border text-[11px] text-brand font-mono transition-all flex items-center gap-1.5"
                    title={v.description}
                  >
                    <span>{`{{${v.tag}}}`}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Shapes, Borders & Frames */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-brand" />
                Molduras, Linhas & QR Code
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() =>
                    onAddElement({
                      type: 'frame',
                      name: 'Moldura Dupla Institucional',
                      widthMm: 270,
                      heightMm: 185,
                      zIndex: 1,
                      frameType: 'classic-double',
                      border: {
                        borderWidth: 2,
                        borderColor: '#0F4C3A',
                        borderStyle: 'double',
                        borderRadius: 2,
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                >
                  <p className="font-bold text-text">Moldura Dupla</p>
                  <p className="text-[10px] text-brand">Verde Petróleo</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'line',
                      name: 'Linha de Assinatura',
                      widthMm: 70,
                      heightMm: 1,
                      border: {
                        borderWidth: 1,
                        borderColor: '#CFE0D8',
                        borderStyle: 'solid',
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                >
                  <p className="font-bold text-text">Linha Assinatura</p>
                  <p className="text-[10px] text-text-muted">Traço horizontal</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'qrcode',
                      name: 'QR Code de Validação',
                      widthMm: 22,
                      heightMm: 22,
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                >
                  <p className="font-bold text-text">QR Code</p>
                  <p className="text-[10px] text-text-muted">Autenticidade</p>
                </button>

                <label className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all cursor-pointer flex flex-col justify-center">
                  <p className="font-bold text-text flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-text-muted" />
                    Enviar Imagem
                  </p>
                  <p className="text-[10px] text-text-muted">PNG ou JPEG</p>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>
          </>
        )}

        {/* Tab 2: Camadas (Layers) */}
        {activeTab === 'layers' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center justify-between">
              <span>Camadas do Certificado</span>
              <span className="text-text-muted font-normal">Topo para Fundo</span>
            </span>

            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
              {[...elements].reverse().map((el, revIndex) => {
                const actualIndex = elements.length - 1 - revIndex;
                const isSelected = selectedElementId === el.id;

                return (
                  <div
                    key={el.id}
                    onClick={() => onSelectElement(el.id)}
                    className={`p-2 rounded-lg border text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-brand-soft border-brand/40 text-brand font-semibold'
                        : 'bg-surface-2 border-border text-text hover:bg-surface'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] text-text-muted font-mono">{el.zIndex}</span>
                      <span className="truncate">{el.name}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onUpdateElement(el.id, { hidden: !el.hidden })}
                        className="p-1 rounded hover:bg-border/50 text-text-muted hover:text-text"
                        title={el.hidden ? 'Mostrar elemento' : 'Ocultar elemento'}
                      >
                        {el.hidden ? <EyeOff className="w-3.5 h-3.5 text-brand" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
                        className="p-1 rounded hover:bg-border/50 text-text-muted hover:text-text"
                        title={el.locked ? 'Desbloquear posição' : 'Bloquear posição'}
                      >
                        {el.locked ? <Lock className="w-3.5 h-3.5 text-accent" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => onReorderElement(el.id, 'up')}
                        disabled={actualIndex === elements.length - 1}
                        className="p-1 rounded hover:bg-border/50 text-text-muted hover:text-text disabled:opacity-20"
                        title="Subir Camada"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onReorderElement(el.id, 'down')}
                        disabled={actualIndex === 0}
                        className="p-1 rounded hover:bg-border/50 text-text-muted hover:text-text disabled:opacity-20"
                        title="Descer Camada"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onDuplicateElement(el.id)}
                        className="p-1 rounded hover:bg-border/50 text-text-muted hover:text-text"
                        title="Duplicar"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onDeleteElement(el.id)}
                        className="p-1 rounded hover:bg-rose-50 text-text-muted hover:text-danger"
                        title="Excluir"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Background & Presets */}
        {activeTab === 'background' && (
          <div className="space-y-5">
            {/* Background Color */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Cor de Fundo da Folha
              </span>
              <div className="flex items-center gap-2">
                {[
                  { name: 'Branco Puro', color: '#FFFFFF' },
                  { name: 'Gelo Institucional', color: '#F4F7F5' },
                  { name: 'Marfim Sutil', color: '#FCFBF7' },
                  { name: 'Cinza Suave', color: '#F8FAFC' },
                ].map((c) => (
                  <button
                    key={c.color}
                    onClick={() => onBackgroundColorChange(c.color)}
                    className={`w-7 h-7 rounded-md border shadow-xs transition-transform ${
                      backgroundColor === c.color ? 'ring-2 ring-brand border-white scale-110' : 'border-border'
                    }`}
                    style={{ backgroundColor: c.color }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Background Image Overlay */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-brand" />
                Imagem de Fundo (Marca d&apos;água)
              </span>

              {backgroundImageUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-brand/40 p-1 bg-surface-2">
                  <img
                    src={backgroundImageUrl}
                    alt="Fundo"
                    className="w-full h-24 object-cover rounded"
                  />
                  <button
                    onClick={() => onBackgroundImageChange(undefined)}
                    className="mt-2 w-full py-1 text-xs text-danger hover:bg-rose-50 rounded transition-colors"
                  >
                    Remover Imagem de Fundo
                  </button>
                </div>
              ) : (
                <label className="p-4 rounded-lg border-2 border-dashed border-border hover:border-brand/40 bg-surface-2 text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all">
                  <Upload className="w-5 h-5 text-brand" />
                  <span className="text-xs font-semibold text-text">Carregar imagem de fundo</span>
                  <span className="text-[10px] text-text-muted">PNG ou JPEG em alta resolução</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleBackgroundUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* Presets List */}
            <div className="space-y-2 pt-2 border-t border-border">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Carregar Modelo Pré-definido
              </span>
              <p className="text-[11px] text-text-muted">
                Substitui os elementos atuais por um modelo oficial regulamentar:
              </p>
              <div className="space-y-1.5">
                {INITIAL_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      if (confirm(`Carregar o modelo "${p.name}"? Os elementos atuais serão substituídos.`)) {
                        onLoadPreset(p);
                      }
                    }}
                    className="w-full p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-brand/40 text-left transition-all"
                  >
                    <p className="font-semibold text-xs text-text">{p.name}</p>
                    <p className="text-[10px] text-text-muted line-clamp-1">{p.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
