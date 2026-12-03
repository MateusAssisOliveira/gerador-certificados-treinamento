'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  User,
  FileSpreadsheet,
  ArrowRight,
  ArrowLeft,
  FileDown,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';
import { CertificateTemplate } from '@/types/certificate';
import { generateCertificatePdfBytes, downloadPdfBlob } from '@/lib/pdf/pdfExport';
import { maskCpfValue } from '@/lib/pdf/batchGenerator';
import { generateCertificateCode, computeSha256 } from '@/lib/crypto/codeGenerator';
import { CertificateRegistry } from '@/lib/storage/certificateRegistry';

interface UseTemplateModalProps {
  template: CertificateTemplate | null;
  onClose: () => void;
  onToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const UseTemplateModal: React.FC<UseTemplateModalProps> = ({
  template,
  onClose,
  onToast,
}) => {
  const [step, setStep] = useState<'choose' | 'individual' | 'done'>('choose');
  const [isGenerating, setIsGenerating] = useState(false);
  const [maskCpf, setMaskCpf] = useState(true);
  const [generatedCode, setGeneratedCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const [form, setForm] = useState({
    nome_colaborador: '',
    cpf: '',
    nome_curso: template?.name || '',
    carga_horaria: '8 horas',
    data_realizacao: new Date().toLocaleDateString('pt-BR'),
    nome_empresa: '',
    instituicao_ensino: '',
    instrutor: '',
    cidade_estado: '',
  });

  useEffect(() => {
    if (!template) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [template, onClose]);

  if (!template) return null;

  const handleGenerateIndividual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome_colaborador.trim()) {
      onToast('Informe o nome do colaborador/aluno.', 'error');
      return;
    }

    setIsGenerating(true);
    try {
      const code = generateCertificateCode();
      const todayStr = new Date().toLocaleDateString('pt-BR');
      const cpfFormatted = maskCpf ? maskCpfValue(form.cpf) : form.cpf;

      const participantData: Record<string, string> = {
        nome_colaborador: form.nome_colaborador.trim(),
        cpf: cpfFormatted || '***.***.***-**',
        nome_curso: form.nome_curso.trim() || template.name,
        carga_horaria: form.carga_horaria.trim() || '8 horas',
        data_realizacao: form.data_realizacao.trim() || todayStr,
        data_emissao: todayStr,
        nome_empresa: form.nome_empresa.trim() || 'Empresa Contratante',
        instituicao_ensino: form.instituicao_ensino.trim() || 'Organização Emissora',
        instrutor: form.instrutor.trim() || 'Instrutor Responsável',
        cidade_estado: form.cidade_estado.trim() || 'Brasil',
        codigo_autenticidade: code,
      };

      const pdfBytes = await generateCertificatePdfBytes(template, participantData);
      const safeName = form.nome_colaborador
        .trim()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_');

      downloadPdfBlob(pdfBytes, `Certificado_${safeName}.pdf`);

      const docHash = await computeSha256(
        `${code}|${participantData.nome_colaborador}|${participantData.nome_curso}|${todayStr}`
      );

      await CertificateRegistry.registerBatch([
        {
          code,
          documentHash: docHash,
          recipientName: participantData.nome_colaborador,
          courseName: participantData.nome_curso,
          workloadHours: participantData.carga_horaria,
          completionDate: participantData.data_realizacao,
          issueDate: todayStr,
          institutionName: participantData.instituicao_ensino,
          instructorName: participantData.instrutor,
          companyName: participantData.nome_empresa,
          location: participantData.cidade_estado,
          status: 'valid',
          createdAt: new Date().toISOString(),
        },
      ]);

      setGeneratedCode(code);
      setStep('done');
      onToast('Certificado gerado e registrado com sucesso!', 'success');
    } catch (err) {
      console.error(err);
      onToast('Erro ao gerar o certificado individual.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyCode = () => {
    if (!generatedCode) return;
    navigator.clipboard?.writeText(generatedCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="use-template-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in"
    >
      <div className="w-full max-w-xl rounded-2xl bg-surface border border-border shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-surface-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="use-template-title" className="text-base font-bold text-text truncate">
              {step === 'choose' && 'Como deseja emitir este certificado?'}
              {step === 'individual' && 'Emitir Certificado Individual'}
              {step === 'done' && 'Certificado Emitido'}
            </h2>
            <p className="text-xs text-text-muted truncate">{template.name}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Choose Individual vs Batch */}
        {step === 'choose' && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Individual Option */}
              <button
                type="button"
                onClick={() => setStep('individual')}
                className="group p-5 rounded-xl bg-surface hover:bg-accent-soft/50 border border-border hover:border-accent text-left transition-all flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-text group-hover:text-accent transition-colors">
                      Individual (1 pessoa)
                    </h3>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">
                      Preencha os dados de um participante agora e baixe o PDF pronto com QR Code.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-accent flex items-center gap-1">
                  Preencher dados <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>

              {/* Batch Option */}
              <Link
                href={`/lotes?templateId=${encodeURIComponent(template.id)}`}
                onClick={onClose}
                className="group p-5 rounded-xl bg-surface hover:bg-brand-soft/50 border border-border hover:border-brand text-left transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-text group-hover:text-brand transition-colors">
                      Em Lote (Planilha)
                    </h3>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">
                      Suba uma planilha Excel ou CSV e gere dezenas ou centenas de PDFs em um ZIP.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand flex items-center gap-1">
                  Abrir emissão em lote <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* Step 2: Individual Form */}
        {step === 'individual' && (
          <form onSubmit={handleGenerateIndividual} className="p-6 overflow-y-auto space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-text mb-1">
                  Nome Completo do Participante *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={form.nome_colaborador}
                  onChange={(e) => setForm({ ...form, nome_colaborador: e.target.value })}
                  placeholder="Ex: Maria Clara de Oliveira"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">CPF</label>
                <input
                  type="text"
                  value={form.cpf}
                  onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                  placeholder="000.000.000-00"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text font-mono focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">Carga Horária</label>
                <input
                  type="text"
                  value={form.carga_horaria}
                  onChange={(e) => setForm({ ...form, carga_horaria: e.target.value })}
                  placeholder="Ex: 16 horas"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-text mb-1">Curso / Treinamento</label>
                <input
                  type="text"
                  value={form.nome_curso}
                  onChange={(e) => setForm({ ...form, nome_curso: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">Data de Realização</label>
                <input
                  type="text"
                  value={form.data_realizacao}
                  onChange={(e) => setForm({ ...form, data_realizacao: e.target.value })}
                  placeholder="Ex: 03/12/2026"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">Empresa Cliente</label>
                <input
                  type="text"
                  value={form.nome_empresa}
                  onChange={(e) => setForm({ ...form, nome_empresa: e.target.value })}
                  placeholder="Opcional"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">Instrutor</label>
                <input
                  type="text"
                  value={form.instrutor}
                  onChange={(e) => setForm({ ...form, instrutor: e.target.value })}
                  placeholder="Opcional"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text mb-1">Cidade / Estado</label>
                <input
                  type="text"
                  value={form.cidade_estado}
                  onChange={(e) => setForm({ ...form, cidade_estado: e.target.value })}
                  placeholder="Ex: São Paulo - SP"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={maskCpf}
                onChange={(e) => setMaskCpf(e.target.checked)}
                className="w-4 h-4 rounded text-accent cursor-pointer"
              />
              <span>
                Mascarar CPF no PDF (<span className="font-mono text-text">***.456.789-**</span> — LGPD)
              </span>
            </label>

            <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep('choose')}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-text-muted hover:text-text hover:bg-surface-2 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>

              <button
                type="submit"
                disabled={isGenerating}
                className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand hover:bg-brand-hover text-brand-fg shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <FileDown className="w-4 h-4" />
                <span>{isGenerating ? 'Gerando PDF...' : 'Gerar e Baixar PDF'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Done */}
        {step === 'done' && (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-brand-soft text-brand flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-text">PDF baixado com sucesso!</h3>
              <p className="text-xs text-text-muted mt-1">
                O certificado de <strong>{form.nome_colaborador}</strong> foi registrado para consulta pública no Verificador.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-2 border border-border">
              <span className="text-[11px] text-text-muted">Código:</span>
              <code className="font-mono font-bold text-xs text-text">{generatedCode}</code>
              <button
                type="button"
                onClick={handleCopyCode}
                className="p-1 rounded hover:bg-surface text-accent cursor-pointer"
                title="Copiar código"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-brand" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, nome_colaborador: '', cpf: '' }));
                  setStep('individual');
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-surface-2 hover:bg-accent-soft text-text hover:text-accent border border-border transition-colors cursor-pointer"
              >
                Emitir outro certificado
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
