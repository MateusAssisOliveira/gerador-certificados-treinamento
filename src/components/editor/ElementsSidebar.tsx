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
  Building2,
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
  pageWidthMm?: number;
  pageHeightMm?: number;
}

const ISSUER_LOGO_NAME = 'Logo Empresa Emissora';
const RECIPIENT_LOGO_NAME = 'Logo Empresa Recebedora';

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
  pageWidthMm = 297,
  pageHeightMm = 210,
}) => {
  const [activeTab, setActiveTab] = useState<'elements' | 'layers' | 'background'>('elements');

  const issuerLogo = elements.find((el) => el.type === 'image' && el.name === ISSUER_LOGO_NAME);
  const recipientLogo = elements.find((el) => el.type === 'image' && el.name === RECIPIENT_LOGO_NAME);

  const handleCompanyLogoUpload = (
    role: 'issuer' | 'recipient',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const existing = role === 'issuer' ? issuerLogo : recipientLogo;

      if (existing) {
        onUpdateElement(existing.id, { imageUrl: dataUrl, hidden: false });
        onSelectElement(existing.id);
      } else {
        const logoW = 42;
        const logoH = 20;
        const xMm = role === 'issuer' ? 12 : Math.max(12, pageWidthMm - logoW - 12);
        onAddElement({
          type: 'image',
          name: role === 'issuer' ? ISSUER_LOGO_NAME : RECIPIENT_LOGO_NAME,
          xMm,
          yMm: 11,
          widthMm: logoW,
          heightMm: logoH,
          imageUrl: dataUrl,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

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
    <aside className="w-full lg:w-72 xl:w-80 lg:border-r border-border bg-surface flex flex-col h-full select-none">
      {/* Sidebar Tabs */}
      <div className="flex items-center border-b border-border p-1 bg-surface-2 text-xs">
        <button
          onClick={() => setActiveTab('elements')}
          className={`flex-1 py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'elements'
              ? 'bg-surface text-accent font-semibold shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Square className="w-3.5 h-3.5" />
          <span>Adicionar</span>
        </button>

        <button
          onClick={() => setActiveTab('layers')}
          className={`flex-1 py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'layers'
              ? 'bg-surface text-accent font-semibold shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Camadas ({elements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('background')}
          className={`flex-1 py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'background'
              ? 'bg-surface text-accent font-semibold shadow-xs'
              : 'text-text-muted hover:text-text'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Fundo</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeTab === 'elements' && (
          <>
            {/* Logos das Empresas (Emissora e Recebedora) */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-accent" />
                Logos das Empresas
              </span>
              <p className="text-[11px] text-text-muted leading-snug">
                Envie a logo da sua empresa e da empresa cliente. Elas se posicionam automaticamente no topo.
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Logo Empresa Emissora */}
                <div className="rounded-lg bg-surface-2 border border-border p-2.5 flex flex-col justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[11px] text-text">Empresa Emissora</p>
                    <p className="text-[10px] text-text-muted">Topo esquerdo</p>
                  </div>

                  {issuerLogo?.imageUrl ? (
                    <div className="space-y-1.5">
                      <div
                        onClick={() => onSelectElement(issuerLogo.id)}
                        className="h-10 rounded bg-white border border-border p-1 flex items-center justify-center cursor-pointer"
                      >
                        <img
                          src={issuerLogo.imageUrl}
                          alt="Logo Emissora"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <label className="flex-1 text-center py-1 rounded bg-surface hover:bg-accent-soft text-[10px] font-semibold text-accent border border-border cursor-pointer transition-colors">
                          Trocar
                          <input
                            type="file"
                            accept="image/png,image/jpeg"
                            onChange={(e) => handleCompanyLogoUpload('issuer', e)}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={() => onDeleteElement(issuerLogo.id)}
                          className="p-1 rounded bg-surface hover:bg-danger/10 text-text-muted hover:text-danger border border-border transition-colors cursor-pointer"
                          title="Remover logo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="py-2 rounded-md border border-dashed border-accent/40 bg-surface hover:bg-accent-soft text-accent font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors">
                      <Upload className="w-3 h-3" />
                      <span>Enviar</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={(e) => handleCompanyLogoUpload('issuer', e)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Logo Empresa Recebedora */}
                <div className="rounded-lg bg-surface-2 border border-border p-2.5 flex flex-col justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[11px] text-text">Empresa Cliente</p>
                    <p className="text-[10px] text-text-muted">Topo direito</p>
                  </div>

                  {recipientLogo?.imageUrl ? (
                    <div className="space-y-1.5">
                      <div
                        onClick={() => onSelectElement(recipientLogo.id)}
                        className="h-10 rounded bg-white border border-border p-1 flex items-center justify-center cursor-pointer"
                      >
                        <img
                          src={recipientLogo.imageUrl}
                          alt="Logo Cliente"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <label className="flex-1 text-center py-1 rounded bg-surface hover:bg-accent-soft text-[10px] font-semibold text-accent border border-border cursor-pointer transition-colors">
                          Trocar
                          <input
                            type="file"
                            accept="image/png,image/jpeg"
                            onChange={(e) => handleCompanyLogoUpload('recipient', e)}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={() => onDeleteElement(recipientLogo.id)}
                          className="p-1 rounded bg-surface hover:bg-danger/10 text-text-muted hover:text-danger border border-border transition-colors cursor-pointer"
                          title="Remover logo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="py-2 rounded-md border border-dashed border-accent/40 bg-surface hover:bg-accent-soft text-accent font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors">
                      <Upload className="w-3 h-3" />
                      <span>Enviar</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={(e) => handleCompanyLogoUpload('recipient', e)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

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
                      widthMm: Math.min(240, pageWidthMm - 32),
                      heightMm: 20,
                      style: {
                        fontFamily: 'Cinzel',
                        fontSize: 34,
                        fontWeight: '700',
                        color: '#0B1218',
                        textAlign: 'center',
                        lineHeight: 1.1,
                        letterSpacing: 4,
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
                >
                  <p className="font-bold text-text">Título</p>
                  <p className="text-[10px] text-text-muted">Grande e solene</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'text',
                      name: 'Subtítulo',
                      content: 'DE CONCLUSÃO E PARTICIPAÇÃO',
                      widthMm: Math.min(220, pageWidthMm - 32),
                      heightMm: 10,
                      style: {
                        fontFamily: 'Montserrat',
                        fontSize: 11,
                        fontWeight: '600',
                        color: '#0D7A5F',
                        textAlign: 'center',
                        lineHeight: 1.2,
                        letterSpacing: 2,
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
                >
                  <p className="font-bold text-text">Subtítulo</p>
                  <p className="text-[10px] text-text-muted">Médio / Destaque</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'text',
                      name: 'Texto do Certificado',
                      content:
                        'Certificamos que {{nome_colaborador}}, CPF {{cpf}}, concluiu com aproveitamento o curso de {{nome_curso}}, com carga horária de {{carga_horaria}}, realizado em {{data_realizacao}}.',
                      widthMm: Math.min(260, pageWidthMm - 32),
                      heightMm: 32,
                      style: {
                        fontFamily: 'Inter',
                        fontSize: 12,
                        fontWeight: '400',
                        color: '#0B1218',
                        textAlign: 'center',
                        lineHeight: 1.6,
                        letterSpacing: 0,
                      },
                    })
                  }
                  className="col-span-2 p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
                >
                  <p className="font-bold text-text">Texto Principal (com campos)</p>
                  <p className="text-[10px] text-text-muted">
                    Você pode clicar nos campos automáticos ao editar o texto
                  </p>
                </button>
              </div>
            </div>

            {/* Shapes, Borders & Signatures */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-brand" />
                Moldura, Assinatura & QR Code
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() =>
                    onAddElement({
                      type: 'frame',
                      name: 'Moldura Dupla A4',
                      xMm: 5,
                      yMm: 5,
                      widthMm: pageWidthMm - 10,
                      heightMm: pageHeightMm - 10,
                      zIndex: 1,
                      frameType: 'classic-double',
                      border: {
                        borderWidth: 2,
                        borderColor: '#0D7A5F',
                        borderStyle: 'double',
                        borderRadius: 3,
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
                >
                  <p className="font-bold text-text">Moldura A4</p>
                  <p className="text-[10px] text-text-muted">Borda de 5mm</p>
                </button>

                <button
                  onClick={() =>
                    onAddElement({
                      type: 'line',
                      name: 'Linha de Assinatura',
                      widthMm: 80,
                      heightMm: 1,
                      border: {
                        borderWidth: 1,
                        borderColor: '#64748B',
                        borderStyle: 'solid',
                      },
                    })
                  }
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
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
                  className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
                >
                  <p className="font-bold text-text">QR Code</p>
                  <p className="text-[10px] text-text-muted">Autenticidade</p>
                </button>

                <label className="p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer flex flex-col justify-center">
                  <p className="font-bold text-text flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-text-muted" />
                    Outra Imagem
                  </p>
                  <p className="text-[10px] text-text-muted">Selo ou assinatura</p>
                  <input type="file" accept="image/png,image/jpeg" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* Dynamic Variables as Standalone Blocks (collapsed/secondary since now available inside any text) */}
            <details className="group pt-2 border-t border-border">
              <summary className="text-[11px] font-bold uppercase tracking-wider text-text-muted flex items-center justify-between cursor-pointer list-none">
                <span className="flex items-center gap-1.5">
                  <Variable className="w-3.5 h-3.5 text-accent-text" />
                  Campos Isolados (Avançado)
                </span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <p className="text-[11px] text-text-muted mt-2 mb-2">
                Adicione um campo automático separado para destacar (ex: Nome do Aluno em tamanho grande):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DYNAMIC_VARIABLES.map((v) => (
                  <button
                    key={v.tag}
                    onClick={() =>
                      onAddElement({
                        type: 'variable',
                        name: v.label,
                        content: `{{${v.tag}}}`,
                        variableTag: v.tag,
                        widthMm: v.tag === 'nome_colaborador' ? 240 : 120,
                        heightMm: v.tag === 'nome_colaborador' ? 16 : 10,
                        style: {
                          fontFamily: v.tag === 'nome_colaborador' ? 'Cinzel' : 'Inter',
                          fontSize: v.tag === 'nome_colaborador' ? 24 : 12,
                          fontWeight: '700',
                          color: v.tag === 'nome_colaborador' ? '#1D4ED8' : '#0B1218',
                          textAlign: 'center',
                          lineHeight: 1.2,
                          letterSpacing: 0.5,
                          shrinkToFit: true,
                        },
                      })
                    }
                    className="px-2.5 py-1 rounded-md bg-accent-soft/70 hover:bg-accent-soft border border-accent/30 text-[11px] text-accent-text font-medium transition-all cursor-pointer"
                    title={v.description}
                  >
                    + {v.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </details>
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
                        ? 'bg-accent-soft border-accent/40 text-accent font-semibold'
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
                        {el.hidden ? <EyeOff className="w-3.5 h-3.5 text-accent" /> : <Eye className="w-3.5 h-3.5" />}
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
                        className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger"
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
                  { name: 'Gelo Institucional', color: '#F5F8FB' },
                  { name: 'Marfim Sutil', color: '#FAFAF7' },
                  { name: 'Cinza Suave', color: '#F8FAFC' },
                ].map((c) => (
                  <button
                    key={c.color}
                    onClick={() => onBackgroundColorChange(c.color)}
                    className={`w-7 h-7 rounded-md border shadow-xs transition-transform cursor-pointer ${
                      backgroundColor === c.color ? 'ring-2 ring-accent border-white scale-110' : 'border-border'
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
                <Upload className="w-3.5 h-3.5 text-accent" />
                Imagem de Fundo (Marca d&apos;água)
              </span>

              {backgroundImageUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-accent/40 p-1 bg-surface-2">
                  <img
                    src={backgroundImageUrl}
                    alt="Fundo"
                    className="w-full h-24 object-cover rounded"
                  />
                  <button
                    onClick={() => onBackgroundImageChange(undefined)}
                    className="mt-2 w-full py-1 text-xs text-danger hover:bg-danger/10 rounded transition-colors cursor-pointer"
                  >
                    Remover Imagem de Fundo
                  </button>
                </div>
              ) : (
                <label className="p-4 rounded-lg border-2 border-dashed border-border hover:border-accent/40 bg-surface-2 text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all">
                  <Upload className="w-5 h-5 text-accent" />
                  <span className="text-xs font-semibold text-text">Carregar imagem de fundo</span>
                  <span className="text-[10px] text-text-muted">PNG ou JPEG em alta resolução</span>
                  <input type="file" accept="image/png,image/jpeg" onChange={handleBackgroundUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* Presets List */}
            <div className="space-y-2 pt-2 border-t border-border">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Carregar Modelo Pronto
              </span>
              <p className="text-[11px] text-text-muted">
                Substitui os elementos atuais por um modelo oficial:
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
                    className="w-full p-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-left transition-all cursor-pointer"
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
