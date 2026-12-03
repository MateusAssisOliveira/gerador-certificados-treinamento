'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  Eye,
  Sparkles,
  FileArchive,
  RefreshCw,
  Search,
  Check,
  Sliders,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from '@/components/ui/Navbar';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { LivePreviewModal } from '@/components/library/LivePreviewModal';
import { CertificateTemplate } from '@/types/certificate';
import { TemplateStorage } from '@/lib/storage/templateStorage';
import { DYNAMIC_VARIABLES } from '@/lib/constants/variables';
import {
  parseSpreadsheet,
  autoMapColumns,
  generateSampleSpreadsheetBlob,
  ParsedSpreadsheet,
} from '@/lib/excel/spreadsheetParser';
import {
  generateBatchCertificates,
  BatchProgress,
  BatchGenerationResult,
  maskCpfValue,
} from '@/lib/pdf/batchGenerator';

function LotesPageInner() {
  const searchParams = useSearchParams();
  const initialTemplateId = searchParams.get('templateId') || '';

  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialTemplateId);
  const [spreadsheet, setSpreadsheet] = useState<ParsedSpreadsheet | null>(null);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [maskCpf, setMaskCpf] = useState<boolean>(true);
  const [filenamePattern, setFilenamePattern] = useState<string>('Certificado_{nome_colaborador}');

  // Estado de Processamento
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<BatchProgress | null>(null);
  const [batchResult, setBatchResult] = useState<BatchGenerationResult | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Prévia
  const [previewParticipant, setPreviewParticipant] = useState<Record<string, string> | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 8;

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToasts((prev) => [
      ...prev,
      {
        id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        type,
        message,
      },
    ]);
  };
  const removeToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // Carrega modelos disponíveis
  useEffect(() => {
    const list = TemplateStorage.getAll('tenant-demo', true);
    const timer = setTimeout(() => {
      setTemplates(list);
      if (initialTemplateId && list.some((t) => t.id === initialTemplateId)) {
        setSelectedTemplateId(initialTemplateId);
      } else if (list.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(list[0].id);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [initialTemplateId, selectedTemplateId]);

  const activeTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0] || null;

  // Atualiza mapeamento ao selecionar novo template ou subir nova planilha
  useEffect(() => {
    if (spreadsheet && activeTemplate) {
      const neededTags = DYNAMIC_VARIABLES.map((v) => v.tag);
      const auto = autoMapColumns(spreadsheet.columns, neededTags);
      const timer = setTimeout(() => {
        setColumnMapping(auto);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [spreadsheet, activeTemplate]);

  // Upload de arquivo com validação estrita
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processUploadedFile(file);
    e.target.value = '';
  };

  const processUploadedFile = async (file: File) => {
    // Validação de extensão
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
      addToast('Formato de arquivo inválido. Envie arquivos .xlsx, .xls ou .csv.', 'error');
      return;
    }

    // Validação de tamanho máx: 15MB
    const MAX_SIZE_BYTES = 15 * 1024 * 1024;
    if (file.size > MAX_SIZE_BYTES) {
      addToast('Arquivo muito grande. O limite máximo para processamento é 15 MB.', 'error');
      return;
    }

    try {
      const parsed = await parseSpreadsheet(file);
      if (parsed.totalRows === 0) {
        addToast('A planilha enviada não contém linhas de participantes.', 'error');
        return;
      }
      setSpreadsheet(parsed);
      setBatchResult(null);
      setCurrentPage(1);
      addToast(`Planilha "${file.name}" carregada com ${parsed.totalRows} participantes!`, 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao processar planilha';
      addToast(msg, 'error');
    }
  };

  // Drag and Drop
  const [isDragging, setIsDragging] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processUploadedFile(file);
    }
  };

  // Baixar planilha modelo
  const handleDownloadSample = () => {
    try {
      const blob = generateSampleSpreadsheetBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'modelo_participantes_treinamento.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Planilha de exemplo baixada com sucesso!', 'success');
    } catch (e) {
      console.error(e);
      addToast('Erro ao gerar planilha de exemplo', 'error');
    }
  };

  // Iniciar Geração em Lote
  const handleStartBatch = async () => {
    if (!activeTemplate || !spreadsheet || spreadsheet.rows.length === 0) {
      addToast('Selecione um modelo e carregue uma planilha antes de iniciar.', 'error');
      return;
    }

    setIsProcessing(true);
    setProgress({ current: 0, total: spreadsheet.totalRows, currentItem: 'Iniciando lote...', percentage: 0 });
    setBatchResult(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await generateBatchCertificates({
        template: activeTemplate,
        rows: spreadsheet.rows,
        columnMapping,
        filenamePattern,
        maskCpf,
        onProgress: (p) => setProgress(p),
        signal: controller.signal,
      });

      setBatchResult(result);
      addToast(`Sucesso! ${result.successCount} certificados gerados no pacote ZIP.`, 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha na geração do lote';
      addToast(msg, 'error');
    } finally {
      setIsProcessing(false);
      setProgress(null);
    }
  };

  // Cancelar processamento
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      addToast('Geração do lote cancelada.', 'info');
    }
  };

  // Baixar o ZIP gerado
  const handleDownloadZip = () => {
    if (!batchResult) return;
    const url = URL.createObjectURL(batchResult.zipBlob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    a.download = `Certificados_Lote_${activeTemplate?.name ? activeTemplate.name.replace(/\s+/g, '_') : 'Treinamento'}_${dateStr}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Download do pacote ZIP iniciado!', 'success');
  };

  // Abrir prévia para uma linha específica
  const handlePreviewRow = (row: Record<string, string>) => {
    const data: Record<string, string> = {};
    Object.entries(columnMapping).forEach(([tag, colName]) => {
      let val = row[colName] || '';
      if (tag === 'cpf' && maskCpf) {
        val = maskCpfValue(val);
      }
      data[tag] = val;
    });
    setPreviewParticipant(data);
  };

  // Filtro e paginação da tabela
  const filteredRows = spreadsheet
    ? spreadsheet.rows.filter((r) => {
      if (!searchTerm) return true;
      const s = searchTerm.toLowerCase();
      return Object.values(r).some((val) => String(val).toLowerCase().includes(s));
    })
    : [];

  const totalPages = Math.ceil(filteredRows.length / pageSize) || 1;
  const paginatedRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text selection:bg-brand-soft selection:text-brand">
      <Navbar activeTab="batch" activeCount={templates.filter((t) => !t.isArchived).length} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page Title & Intro */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="w-8 h-8 rounded-lg bg-accent-soft text-accent-text border border-accent/30 flex items-center justify-center">
                <FileArchive className="w-4 h-4" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
                Geração de Certificados em <span className="text-brand">Lote</span>
              </h1>
            </div>
            <p className="text-sm text-text-muted max-w-2xl leading-relaxed">
              Importe sua planilha Excel (.xlsx) ou CSV, revise os participantes e emita lotes completos compactados em ZIP em segundos. Processamento local seguro sem expor dados confidenciais.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadSample}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-surface hover:bg-surface-2 text-text border border-border transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
              title="Baixar planilha padrão com colunas prontas"
            >
              <Download className="w-3.5 h-3.5 text-brand" />
              <span>Baixar Planilha Modelo (.XLSX)</span>
            </button>
          </div>
        </div>

        {/* Stepper Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Seleção do Modelo */}
          <div className="rounded-xl bg-surface border border-border p-5 space-y-4 flex flex-col shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-accent-text text-xs font-bold uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-accent-soft text-accent-text border border-accent/30 flex items-center justify-center text-[10px]">
                  1
                </span>
                <span>Modelo do Certificado</span>
              </div>
              {activeTemplate && (
                <Link
                  href={`/editor?id=${activeTemplate.id}`}
                  className="text-[11px] text-text-muted hover:text-brand flex items-center gap-1 transition-colors"
                  target="_blank"
                >
                  <span>Editar</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="select-template-batch" className="text-xs text-text-muted font-medium">
                Escolha o modelo ativo:
              </label>
              <select
                id="select-template-batch"
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full bg-surface border border-border text-text text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-brand"
              >
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} ({tpl.category}) - {tpl.orientation === 'landscape' ? 'Paisagem' : 'Retrato'}
                  </option>
                ))}
              </select>
            </div>

            {/* Template Info Preview Box */}
            {activeTemplate && (
              <div className="flex-1 rounded-lg bg-surface-2 border border-border p-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-text truncate">{activeTemplate.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-surface text-brand border border-border">
                      {activeTemplate.elements.length} elementos
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted line-clamp-2 mb-2 leading-relaxed">
                    {activeTemplate.description || 'Modelo configurado pronto para emissão.'}
                  </p>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-text-muted">
                  <span>Orientação: <strong className="text-text capitalize">{activeTemplate.orientation}</strong></span>
                  <button
                    onClick={() => setPreviewParticipant({})}
                    className="text-brand hover:text-brand-hover font-medium flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Visualizar</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Upload da Planilha */}
          <div className="rounded-xl bg-surface border border-border p-5 space-y-4 flex flex-col shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-accent-text text-xs font-bold uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-accent-soft text-accent-text border border-accent/30 flex items-center justify-center text-[10px]">
                  2
                </span>
                <span>Upload da Planilha</span>
              </div>
              {spreadsheet && (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-brand-soft text-brand font-semibold flex items-center gap-1">
                  <Check className="w-3 h-3" /> {spreadsheet.totalRows} linhas
                </span>
              )}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 min-h-[140px] rounded-lg border-2 border-dashed transition-all flex flex-col items-center justify-center p-4 text-center cursor-pointer ${isDragging
                  ? 'border-brand bg-brand-soft/40 scale-[1.01]'
                  : spreadsheet
                    ? 'border-brand/40 bg-surface-2 hover:border-brand'
                    : 'border-border bg-surface-2 hover:border-brand/40'
                }`}
            >
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center text-brand mb-2 shadow-xs">
                {spreadsheet ? <FileSpreadsheet className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
              </div>
              <p className="text-xs font-semibold text-text mb-0.5 truncate max-w-[220px]">
                {spreadsheet ? spreadsheet.filename : 'Clique ou arraste sua planilha'}
              </p>
              <p className="text-[10px] text-text-muted">Suporta .xlsx, .xls e .csv (até 15MB)</p>
            </div>

            {spreadsheet && (
              <div className="flex items-center justify-between text-[11px] text-text-muted pt-1">
                <span>{spreadsheet.columns.length} colunas mapeadas</span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-brand hover:text-brand-hover font-medium"
                >
                  Trocar arquivo
                </button>
              </div>
            )}
          </div>

          {/* Card 3: Configurações & Ação de Geração */}
          <div className="rounded-xl bg-surface border border-border p-5 space-y-4 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-accent-text text-xs font-bold uppercase tracking-wider mb-4">
                <span className="w-5 h-5 rounded-full bg-accent-soft text-accent-text border border-accent/30 flex items-center justify-center text-[10px]">
                  3
                </span>
                <span>Configurações & Disparo</span>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2.5 text-xs text-text cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={maskCpf}
                    onChange={(e) => setMaskCpf(e.target.checked)}
                    className="w-4 h-4 rounded text-brand focus:ring-0 bg-surface border-border cursor-pointer"
                  />
                  <span>Mascarar CPF no PDF (<span className="text-brand font-mono font-semibold">***.456.789-**</span>)</span>
                </label>

                <div className="space-y-1">
                  <label htmlFor="filename-pattern-input" className="text-[11px] text-text-muted font-medium block">
                    Padrão do nome dos PDFs:
                  </label>
                  <input
                    id="filename-pattern-input"
                    type="text"
                    value={filenamePattern}
                    onChange={(e) => setFilenamePattern(e.target.value)}
                    className="w-full bg-surface border border-border text-text text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand font-mono"
                    placeholder="Certificado_{nome_colaborador}"
                  />
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="space-y-2 pt-2">
              {isProcessing ? (
                <div className="space-y-2">
                  <div className="w-full h-11 rounded-lg bg-brand-soft border border-brand/30 text-brand text-xs font-bold flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gerando ({progress?.percentage}%)</span>
                  </div>
                  <button
                    onClick={handleCancel}
                    className="w-full py-1 text-center text-xs text-danger hover:underline"
                  >
                    Cancelar Geração
                  </button>
                </div>
              ) : batchResult ? (
                <button
                  onClick={handleDownloadZip}
                  className="w-full py-2.5 rounded-lg font-bold text-xs sm:text-sm bg-brand hover:bg-brand-hover text-brand-fg shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar ZIP ({batchResult.successCount} PDFs)</span>
                </button>
              ) : (
                <button
                  onClick={handleStartBatch}
                  disabled={!spreadsheet || spreadsheet.rows.length === 0}
                  className={`w-full py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${spreadsheet && spreadsheet.rows.length > 0
                      ? 'bg-accent hover:bg-accent-hover text-white shadow-xs'
                      : 'bg-surface-2 text-text-muted border border-border cursor-not-allowed'
                    }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {spreadsheet
                      ? `Gerar ${spreadsheet.totalRows} Certificados em ZIP`
                      : 'Carregue a Planilha para Iniciar'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Barra de Progresso Animada em Tempo Real */}
        {isProcessing && progress && (
          <div className="rounded-xl bg-surface border border-brand/30 p-5 space-y-3 shadow-sm animate-in fade-in">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-brand animate-ping" />
                <span className="font-semibold text-text">Processando certificados localmente...</span>
                <span className="text-text-muted truncate max-w-xs font-mono">({progress.currentItem})</span>
              </div>
              <span className="font-mono font-bold text-brand text-sm">
                {progress.current} / {progress.total} ({progress.percentage}%)
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-surface-2 overflow-hidden border border-border relative">
              <div
                className="h-full bg-brand transition-all duration-200 rounded-full"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Card de Conclusão com Estatísticas */}
        {batchResult && (
          <div className="rounded-xl bg-brand-soft/60 border border-brand/30 p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm animate-in slide-in-from-bottom-2">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-brand text-brand-fg flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text">
                  Lote de Certificados Concluído!
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  {batchResult.successCount} PDFs foram gerados e empacotados com sucesso no arquivo ZIP.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={handleDownloadZip}
                className="flex-1 md:flex-none px-5 py-2.5 rounded-lg font-bold text-xs sm:text-sm bg-brand hover:bg-brand-hover text-brand-fg shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Baixar Pacote ZIP</span>
              </button>
            </div>
          </div>
        )}

        {/* Mapeamento de Colunas */}
        {spreadsheet && (
          <div className="rounded-xl bg-surface border border-border p-5 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand" />
                <h2 className="text-xs font-bold text-text uppercase tracking-wider">
                  Mapeamento Automático de Colunas
                </h2>
              </div>
              <p className="text-xs text-text-muted">
                Associe as colunas da planilha às tags dinâmicas do certificado:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {DYNAMIC_VARIABLES.map((v) => {
                const currentMappedCol = columnMapping[v.tag] || '';
                return (
                  <div
                    key={v.tag}
                    className="p-3 rounded-lg bg-surface-2 border border-border space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text">{v.label}</span>
                      <code className="text-[10px] text-brand bg-brand-soft px-1 rounded font-mono">
                        {`{{${v.tag}}}`}
                      </code>
                    </div>

                    <select
                      value={currentMappedCol}
                      onChange={(e) =>
                        setColumnMapping((prev) => ({ ...prev, [v.tag]: e.target.value }))
                      }
                      className="w-full bg-surface border border-border text-xs rounded-md px-2.5 py-1.5 text-text focus:outline-none focus:border-brand"
                    >
                      <option value="">-- Não mapear --</option>
                      {spreadsheet.columns.map((col) => (
                        <option key={col} value={col}>
                          Coluna: {col}
                        </option>
                      ))}
                    </select>

                    {currentMappedCol && spreadsheet.rows[0] && (
                      <p className="text-[10px] text-text-muted truncate">
                        Exemplo: <span className="text-text font-medium">{spreadsheet.rows[0][currentMappedCol]}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tabela de Conferência dos Participantes */}
        {spreadsheet && (
          <div className="rounded-xl bg-surface border border-border p-5 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-text">Conferência dos Participantes</h2>
                  <p className="text-xs text-text-muted">
                    Total de {spreadsheet.totalRows} participantes carregados da planilha.
                  </p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-2 text-text-muted" />
                <input
                  type="text"
                  placeholder="Buscar participante..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-9 pr-3 py-1.5 bg-surface border border-border rounded-lg text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-brand"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-2 text-text-muted uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Participante</th>
                    <th className="py-2.5 px-3">CPF</th>
                    <th className="py-2.5 px-3">Treinamento</th>
                    <th className="py-2.5 px-3">Carga Horária</th>
                    <th className="py-2.5 px-3">Data</th>
                    <th className="py-2.5 px-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-[11px]">
                  {paginatedRows.map((row, idx) => {
                    const rowGlobalIdx = (currentPage - 1) * pageSize + idx + 1;
                    const nomeCol = columnMapping['nome_colaborador'] || '';
                    const cpfCol = columnMapping['cpf'] || '';
                    const cursoCol = columnMapping['nome_curso'] || '';
                    const chCol = columnMapping['carga_horaria'] || '';
                    const dataCol = columnMapping['data_realizacao'] || '';

                    const nome = row[nomeCol] || '-';
                    const cpfRaw = row[cpfCol] || '-';
                    const cpfDisplay = maskCpf ? maskCpfValue(cpfRaw) : cpfRaw;
                    const curso = row[cursoCol] || activeTemplate?.name || '-';
                    const ch = row[chCol] || '-';
                    const data = row[dataCol] || '-';

                    return (
                      <tr key={idx} className="hover:bg-surface-2 transition-colors">
                        <td className="py-2.5 px-3 text-text-muted font-sans">{rowGlobalIdx}</td>
                        <td className="py-2.5 px-3 font-semibold font-sans text-text truncate max-w-[200px]">
                          {nome}
                        </td>
                        <td className="py-2.5 px-3 text-text-muted">{cpfDisplay}</td>
                        <td className="py-2.5 px-3 text-text font-sans truncate max-w-[200px]">
                          {curso}
                        </td>
                        <td className="py-2.5 px-3 text-text-muted">{ch}</td>
                        <td className="py-2.5 px-3 text-text-muted">{data}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handlePreviewRow(row)}
                            className="px-2.5 py-1 rounded-md bg-surface-2 hover:bg-brand-soft text-brand border border-border transition-colors inline-flex items-center gap-1 font-sans text-[11px]"
                            title="Ver certificado deste participante"
                          >
                            <Eye className="w-3 h-3 text-brand" />
                            <span>Prévia</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-text-muted pt-2">
                <span>
                  Mostrando {(currentPage - 1) * pageSize + 1} a{' '}
                  {Math.min(currentPage * pageSize, filteredRows.length)} de {filteredRows.length}{' '}
                  participantes
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-2.5 py-1 rounded-md bg-surface border border-border disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-2"
                  >
                    Anterior
                  </button>
                  <span className="px-2 py-1 text-text">
                    {currentPage} de {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-2.5 py-1 rounded-md bg-surface border border-border disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-2"
                  >
                    Próxima
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de Prévia Individual do Participante */}
      {previewParticipant && activeTemplate && (
        <LivePreviewModal
          template={activeTemplate}
          customParticipantData={previewParticipant}
          customTitle={`Prévia: ${previewParticipant.nome_colaborador || 'Participante'}`}
          onClose={() => setPreviewParticipant(null)}
          onToast={addToast}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default function LotesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center text-text-muted text-xs">
          Carregando emissão em lote...
        </div>
      }
    >
      <LotesPageInner />
    </Suspense>
  );
}
