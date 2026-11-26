'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  RotateCcw,
  Upload,
  Layers,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { CertificateTemplate } from '@/types/certificate';
import { TemplateCard } from './TemplateCard';
import { TemplateStorage } from '@/lib/storage/templateStorage';

interface TemplateGridProps {
  initialTemplates: CertificateTemplate[];
  onOpenPreview: (template: CertificateTemplate) => void;
  onToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onRefresh: () => void;
}

export const TemplateGrid: React.FC<TemplateGridProps> = ({
  initialTemplates,
  onOpenPreview,
  onToast,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [duplicateTarget, setDuplicateTarget] = useState<CertificateTemplate | null>(null);
  const [duplicateName, setDuplicateName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CertificateTemplate | null>(null);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    initialTemplates.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set);
  }, [initialTemplates]);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return initialTemplates.filter((t) => {
      if (statusFilter === 'active' && t.isArchived) return false;
      if (statusFilter === 'archived' && !t.isArchived) return false;

      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = t.name.toLowerCase().includes(q);
        const matchesDesc = (t.description || '').toLowerCase().includes(q);
        const matchesCat = t.category.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) return false;
      }

      return true;
    });
  }, [initialTemplates, search, selectedCategory, statusFilter]);

  const handleDuplicateConfirm = () => {
    if (!duplicateTarget) return;
    const duplicated = TemplateStorage.duplicate(
      duplicateTarget.id,
      duplicateTarget.tenantId,
      duplicateName.trim() || undefined
    );
    if (duplicated) {
      onToast(`Modelo "${duplicated.name}" duplicado com sucesso!`, 'success');
      onRefresh();
    }
    setDuplicateTarget(null);
    setDuplicateName('');
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const ok = TemplateStorage.delete(deleteTarget.id, deleteTarget.tenantId);
    if (ok) {
      onToast(`Modelo "${deleteTarget.name}" excluído.`, 'info');
      onRefresh();
    }
    setDeleteTarget(null);
  };

  const handleToggleArchive = (t: CertificateTemplate) => {
    const updated = TemplateStorage.toggleArchive(t.id, t.tenantId);
    if (updated) {
      onToast(
        updated.isArchived
          ? `Modelo "${updated.name}" arquivado.`
          : `Modelo "${updated.name}" desarquivado.`,
        'info'
      );
      onRefresh();
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Deseja restaurar os modelos oficiais padrão do sistema? Seus modelos personalizados serão mantidos.')) {
      TemplateStorage.resetToDefaults();
      onToast('Modelos padrão oficiais recarregados com sucesso!', 'success');
      onRefresh();
    }
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const imported = TemplateStorage.importJson(content);
        onToast(`Modelo "${imported.name}" importado com sucesso!`, 'success');
        onRefresh();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Erro ao importar arquivo JSON';
        onToast(message, 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 sm:space-y-8">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-soft text-brand border border-brand/20">
              Treinamentos Regulamentares (NRs)
            </span>
            <span className="text-xs text-text-muted">
              {filteredTemplates.length} de {initialTemplates.length} modelos
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Biblioteca de Modelos
          </h1>
          <p className="text-sm text-text-muted mt-1 max-w-2xl leading-relaxed">
            Configure e gerencie modelos visuais com layout vetorial preciso, preparados para impressão e validação por QR Code.
          </p>
        </div>

        {/* Quick Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <label className="px-3 py-2 rounded-lg text-xs font-semibold bg-surface hover:bg-surface-2 border border-border text-text cursor-pointer flex items-center gap-1.5 transition-colors shadow-xs">
            <Upload className="w-3.5 h-3.5 text-text-muted" />
            <span>Importar JSON</span>
            <input type="file" accept=".json" onChange={handleImportJsonFile} className="hidden" />
          </label>

          <button
            onClick={handleResetDefaults}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-surface hover:bg-surface-2 border border-border text-text-muted hover:text-text flex items-center gap-1.5 transition-colors shadow-xs"
            title="Recarregar presets oficiais"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restaurar Presets</span>
          </button>

          <Link
            href="/lotes"
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-surface-2 hover:bg-brand-soft text-brand border border-border flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-brand" />
            <span>Geração em Lote</span>
          </Link>

          <Link
            href="/editor"
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-brand hover:bg-brand-hover text-white shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Criar Modelo</span>
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou categoria..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface border border-border text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Status Segmented Control */}
          <div className="flex items-center p-1 rounded-lg bg-surface-2 border border-border text-xs self-start sm:self-auto">
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                statusFilter === 'active'
                  ? 'bg-surface text-brand font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Ativos
            </button>
            <button
              onClick={() => setStatusFilter('archived')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                statusFilter === 'archived'
                  ? 'bg-surface text-brand font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Arquivados
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-surface text-brand font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Todos
            </button>
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-brand text-white font-semibold'
                : 'bg-surface text-text-muted hover:text-text hover:bg-surface-2 border border-border'
            }`}
          >
            Todas as Categorias
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-brand text-white font-semibold'
                  : 'bg-surface text-text-muted hover:text-text hover:bg-surface-2 border border-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Templates */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onPreview={onOpenPreview}
              onDuplicate={(t) => {
                setDuplicateTarget(t);
                setDuplicateName(`${t.name} (Cópia)`);
              }}
              onToggleArchive={handleToggleArchive}
              onDelete={(t) => setDeleteTarget(t)}
              onToast={onToast}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-16 px-4 rounded-xl border border-dashed border-border bg-surface">
          <div className="w-12 h-12 rounded-xl bg-surface-2 flex items-center justify-center mx-auto mb-4 text-text-muted">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-text">Nenhum modelo encontrado</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
            {search || selectedCategory !== 'all' || statusFilter !== 'active'
              ? 'Tente ajustar os filtros de busca para localizar o modelo desejado.'
              : 'Você ainda não possui modelos salvos. Crie seu primeiro certificado ou restaure os presets oficiais.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {(search || selectedCategory !== 'all' || statusFilter !== 'active') && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                  setStatusFilter('active');
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-surface-2 text-text hover:bg-border transition-colors"
              >
                Limpar Filtros
              </button>
            )}
            <Link
              href="/editor"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-brand text-white hover:bg-brand-hover transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Criar Novo Modelo
            </Link>
          </div>
        </div>
      )}

      {/* Duplicate Modal Dialog */}
      {duplicateTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="duplicate-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
        >
          <div className="w-full max-w-md rounded-xl bg-surface p-6 border border-border shadow-2xl">
            <h3 id="duplicate-dialog-title" className="text-base font-bold text-text mb-1">
              Duplicar Modelo
            </h3>
            <p className="text-xs text-text-muted mb-4">
              Crie uma cópia independente de <strong>&ldquo;{duplicateTarget.name}&rdquo;</strong>.
            </p>
            <div className="space-y-2">
              <label htmlFor="dup-input-name" className="text-xs font-medium text-text">
                Nome do Novo Modelo
              </label>
              <input
                id="dup-input-name"
                type="text"
                value={duplicateName}
                onChange={(e) => setDuplicateName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-sm text-text focus:outline-none focus:border-brand"
                placeholder="Ex: NR-20 Atualização..."
                autoFocus
              />
            </div>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDuplicateTarget(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDuplicateConfirm}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-brand hover:bg-brand-hover text-white transition-colors"
              >
                Confirmar e Duplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
        >
          <div className="w-full max-w-md rounded-xl bg-surface p-6 border border-border shadow-2xl">
            <div className="w-9 h-9 rounded-lg bg-rose-50 text-danger flex items-center justify-center mb-3">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 id="delete-dialog-title" className="text-base font-bold text-text mb-1">
              Excluir Modelo?
            </h3>
            <p className="text-xs text-text-muted mb-5 leading-relaxed">
              Tem certeza que deseja excluir o modelo <strong>&ldquo;{deleteTarget.name}&rdquo;</strong>? Esta ação removerá a configuração do certificado da biblioteca da sua organização.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-danger hover:bg-rose-700 text-white transition-colors"
              >
                Sim, Excluir Modelo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
