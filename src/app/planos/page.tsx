'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  X,
  ArrowRight,
  ShieldCheck,
  Building2,
  Package,
  HelpCircle,
  Clock,
  FileCheck2,
  MessageCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { Navbar } from '@/components/ui/Navbar';

/**
 * Configurações comerciais centralizadas — altere valores e contato facilmente aqui.
 */
const WHATSAPP_URL = 'https://wa.me/5500000000000?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20os%20planos%20do%20CertificaFlow.';

const PLANS = [
  {
    id: 'essencial',
    name: 'Essencial',
    audience: 'Instrutores autônomos e pequenas turmas',
    monthlyPrice: 79,
    annualPrice: 63,
    limitLabel: 'Até 100 certificados/mês',
    unitCostAnnual: 'R$ 0,63 / certificado',
    ctaLabel: 'Começar no Essencial',
    highlighted: false,
    features: [
      'Até 100 certificados emitidos por mês',
      'Modelos prontos de NRs (frente e verso A4)',
      'Logo da empresa emissora e da empresa cliente',
      'Emissão individual e em lote (Excel/CSV)',
      'QR Code e portal público de verificação',
      'Mascaramento automático de CPF (LGPD)',
    ],
  },
  {
    id: 'profissional',
    name: 'Profissional',
    audience: 'Consultorias de SST, RH e escolas técnicas',
    monthlyPrice: 189,
    annualPrice: 151,
    limitLabel: 'Até 1.000 certificados/mês',
    unitCostAnnual: 'R$ 0,15 / certificado',
    ctaLabel: 'Assinar Profissional',
    highlighted: true,
    badge: 'Melhor custo-benefício',
    features: [
      'Até 1.000 certificados emitidos por mês',
      'Modelos personalizados ilimitados',
      'Frente e verso com conteúdo programático editável',
      'Geração em lote instantânea com download em ZIP',
      'Histórico de emissões e revogação de códigos',
      'Assinatura criptográfica SHA-256 verificável',
      'Suporte prioritário por WhatsApp e e-mail',
    ],
  },
  {
    id: 'corporativo',
    name: 'Corporativo',
    audience: 'Indústrias, redes de ensino e alto volume',
    monthlyPrice: 449,
    annualPrice: 359,
    limitLabel: 'Certificados ilimitados',
    unitCostAnnual: 'Volume ilimitado',
    ctaLabel: 'Falar com Consultor',
    highlighted: false,
    isEnterprise: true,
    features: [
      'Emissão ilimitada de certificados por mês',
      'Múltiplas unidades e usuários na organização',
      'Domínio próprio no verificador público',
      'Integração via API REST para ERP / LMS',
      'Trilha de auditoria completa de emissões',
      'Implantação assistida e SLA dedicado',
    ],
  },
];

const CREDIT_PACKS = [
  {
    id: 'pack-50',
    quantity: '50 certificados',
    price: 49,
    unitLabel: 'R$ 0,98 por certificado',
    description: 'Para turmas pontuais ou eventos únicos.',
  },
  {
    id: 'pack-250',
    quantity: '250 certificados',
    price: 149,
    unitLabel: 'R$ 0,60 por certificado',
    description: 'Mais escolhido para consultorias com demanda sazonal.',
    popular: true,
  },
  {
    id: 'pack-1000',
    quantity: '1.000 certificados',
    price: 390,
    unitLabel: 'R$ 0,39 por certificado',
    description: 'Ideal para grandes ciclos anuais de NR e SIPAT.',
  },
];

const COMPARISON_ROWS = [
  {
    topic: 'Tempo para emitir 100 certificados',
    manual: '6 a 8 horas editando nome e CPF um por um',
    certificaflow: 'Menos de 1 minuto subindo planilha Excel/CSV',
  },
  {
    topic: 'Frente e Verso (Conteúdo Programático)',
    manual: 'Margens desalinhadas e 2 arquivos separados',
    certificaflow: 'PDF vetorial único de 2 páginas pronto para imprimir',
  },
  {
    topic: 'Autenticidade em auditoria / MTE',
    manual: 'Sem verificação online, fácil de falsificar',
    certificaflow: 'Código único + QR Code + assinatura SHA-256',
  },
  {
    topic: 'Privacidade e LGPD (CPF)',
    manual: 'CPF exposto em planilhas e documentos abertos',
    certificaflow: 'CPF mascarado (***.456.789-**) e oculto na consulta',
  },
  {
    topic: 'Identidade visual (Emissora + Cliente)',
    manual: 'Ajuste manual de logos em cada arquivo',
    certificaflow: 'Slots prontos para as 2 logos com proporção exata',
  },
];

const FAQS = [
  {
    q: 'Os certificados têm validade para fiscalizações de NRs (MTE)?',
    a: 'Sim. Os modelos já seguem o formato A4 frente e verso com espaço para conteúdo programático, carga horária, identificação do instrutor/responsável técnico, assinaturas e código de autenticidade verificável.',
  },
  {
    q: 'Como funciona a proteção de dados (LGPD)?',
    a: 'O CPF dos participantes é mascarado localmente (***.456.789-**) na geração do PDF e nunca é exibido na página pública de verificação.',
  },
  {
    q: 'Não emito todo mês. Preciso pagar mensalidade?',
    a: 'Não! Você pode comprar um Pacote Avulso de créditos (50, 250 ou 1.000 certificados). Os créditos não expiram e não existe cobrança recorrente.',
  },
  {
    q: 'Posso testar antes de assinar ou cancelar quando quiser?',
    a: 'Sim. Você já pode testar o editor e a geração diretamente na plataforma, e nos planos mensais não existe multa nem fidelidade.',
  },
];

export default function PlanosPage() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [monthlyVolume, setMonthlyVolume] = useState<number>(250);

  // Cálculo real de economia: média conservadora de 4 minutos por certificado no método manual
  const hoursSaved = Math.max(1, Math.round((monthlyVolume * 4) / 60));
  const recommendedPlan =
    monthlyVolume <= 100
      ? PLANS[0]
      : monthlyVolume <= 1000
      ? PLANS[1]
      : PLANS[2];
  const recommendedPrice =
    billing === 'annual' ? recommendedPlan.annualPrice : recommendedPlan.monthlyPrice;

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text selection:bg-accent-soft selection:text-accent">
      <Navbar activeTab="plans" />

      <main className="flex-1">
        {/* Hero Comercial focada em Dor + ROI */}
        <section className="border-b border-border bg-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-3xl mx-auto text-center space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-accent">
                Planos & Pacotes CertificaFlow
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text tracking-tight leading-[1.12]">
                Pare de perder horas montando certificados um por um no Word.
              </h1>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-2xl mx-auto">
                Emita turmas inteiras de NR e treinamentos corporativos com frente, verso, duas logos e QR Code verificável em segundos — por centavos por certificado.
              </p>

              {/* Provas rápidas de confiança */}
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brand" /> Sem fidelidade no mensal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brand" /> Nota Fiscal (NFS-e) para empresas
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brand" /> 100% adequado à LGPD
                </span>
              </div>

              {/* Toggle Mensal / Anual */}
              <div className="pt-3 flex items-center justify-center">
                <div className="inline-flex items-center p-1 rounded-xl bg-surface-2 border border-border text-xs">
                  <button
                    type="button"
                    onClick={() => setBilling('monthly')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                      billing === 'monthly'
                        ? 'bg-text text-white'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    Mensal
                  </button>
                  <button
                    type="button"
                    onClick={() => setBilling('annual')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                      billing === 'annual'
                        ? 'bg-text text-white'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    <span>Anual</span>
                    <span className="px-1.5 py-0.5 rounded bg-brand text-white text-[10px] font-bold">
                      Economize 20%
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
          {/* Grid de Planos Recorrentes */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PLANS.map((plan) => {
              const price = billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;
              const annualSavings = (plan.monthlyPrice - plan.annualPrice) * 12;

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl bg-surface p-7 flex flex-col justify-between transition-all ${
                    plan.highlighted
                      ? 'border-2 border-accent shadow-xl relative lg:-translate-y-1'
                      : 'border border-border'
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3.5 left-6 px-3 py-1 rounded-full bg-accent text-white text-[11px] font-bold shadow-xs">
                      {plan.badge}
                    </span>
                  )}

                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-bold text-text">{plan.name}</h2>
                        <span className="text-[11px] font-semibold text-accent bg-accent-soft px-2 py-0.5 rounded-md">
                          {plan.limitLabel}
                        </span>
                      </div>
                      <p className="text-xs text-text-muted mt-1">{plan.audience}</p>
                    </div>

                    <div className="pb-5 border-b border-border space-y-1">
                      {billing === 'annual' && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="line-through text-text-muted">
                            R$ {plan.monthlyPrice}/mês
                          </span>
                          <span className="text-brand font-semibold">
                            Economize R$ {annualSavings}/ano
                          </span>
                        </div>
                      )}

                      <div className="flex items-baseline gap-1">
                        <span className="text-xs font-semibold text-text-muted">R$</span>
                        <span className="text-4xl font-extrabold text-text tracking-tight">
                          {price}
                        </span>
                        <span className="text-xs text-text-muted">/mês</span>
                      </div>

                      <p className="text-[11px] text-text-muted">
                        {plan.unitCostAnnual} •{' '}
                        {billing === 'annual'
                          ? `R$ ${price * 12} cobrados anualmente`
                          : 'Cobrança mensal'}
                      </p>
                    </div>

                    <ul className="space-y-2.5 text-xs text-text">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-7 space-y-2">
                    {plan.isEnterprise ? (
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-text hover:bg-text/90 text-white flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{plan.ctaLabel}</span>
                      </a>
                    ) : (
                      <Link
                        href="/"
                        className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                          plan.highlighted
                            ? 'bg-brand hover:bg-brand-hover text-brand-fg shadow-sm'
                            : 'bg-surface-2 hover:bg-accent-soft text-text hover:text-accent border border-border'
                        }`}
                      >
                        <span>{plan.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    <p className="text-[10px] text-center text-text-muted">
                      Ativação imediata • Cancele quando quiser
                    </p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Calculadora Interativa de Economia e Recomendação */}
          <section className="rounded-2xl bg-surface border border-border p-6 sm:p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2 text-accent text-xs font-bold uppercase tracking-wider">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Simule sua economia mensal</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-text tracking-tight">
                  Quantos certificados sua operação emite por mês?
                </h2>

                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-muted">Volume estimado:</span>
                    <span className="font-extrabold text-accent text-lg">
                      {monthlyVolume >= 1500 ? '1.500+ certificados/mês' : `${monthlyVolume} certificados/mês`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={1500}
                    step={50}
                    value={monthlyVolume}
                    onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                    aria-label="Volume mensal de certificados"
                    className="w-full accent-[#1D4ED8] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-text-muted font-mono">
                    <span>50</span>
                    <span>250</span>
                    <span>500</span>
                    <span>1.000</span>
                    <span>1.500+</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-surface-2 border border-border p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-surface border border-border p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                      <Clock className="w-3.5 h-3.5 text-brand" />
                      <span>Tempo ganho</span>
                    </div>
                    <p className="text-xl font-extrabold text-text mt-1">~{hoursSaved}h/mês</p>
                  </div>
                  <div className="rounded-lg bg-surface border border-border p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                      <FileCheck2 className="w-3.5 h-3.5 text-accent" />
                      <span>Plano ideal</span>
                    </div>
                    <p className="text-xl font-extrabold text-accent mt-1">
                      {recommendedPlan.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div>
                    <p className="text-[11px] text-text-muted">Investimento estimado</p>
                    <p className="text-lg font-extrabold text-text">
                      R$ {recommendedPrice}
                      <span className="text-xs font-normal text-text-muted">/mês</span>
                    </p>
                  </div>
                  <Link
                    href="/"
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-brand hover:bg-brand-hover text-brand-fg transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>Testar agora</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Comparativo Direto: Manual vs CertificaFlow */}
          <section className="space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-xl sm:text-2xl font-bold text-text tracking-tight">
                Por que consultorias migram do Word/Canva para o CertificaFlow?
              </h2>
              <p className="text-xs sm:text-sm text-text-muted mt-1">
                O tempo economizado na primeira turma já paga o plano do mês inteiro.
              </p>
            </div>

            <div className="rounded-xl bg-surface border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-2 border-b border-border text-[11px] uppercase tracking-wider text-text-muted">
                    <tr>
                      <th className="py-3.5 px-5 font-bold text-text">Rotina de Emissão</th>
                      <th className="py-3.5 px-5 font-semibold">Jeito Manual (Word / Canva)</th>
                      <th className="py-3.5 px-5 font-bold text-brand">Com CertificaFlow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.topic} className="hover:bg-surface-2/50 transition-colors">
                        <td className="py-3.5 px-5 font-semibold text-text">{row.topic}</td>
                        <td className="py-3.5 px-5 text-text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <X className="w-3.5 h-3.5 text-danger shrink-0" />
                            <span>{row.manual}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-text font-medium">
                          <span className="inline-flex items-center gap-1.5">
                            <Check className="w-4 h-4 text-brand shrink-0" />
                            <span>{row.certificaflow}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Pacotes Avulsos (sem mensalidade) */}
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text">
                    Emite só de vez em quando? Use Pacotes Avulsos
                  </h2>
                  <p className="text-xs text-text-muted">
                    Sem mensalidade e sem validade: compre os créditos uma vez e use quando precisar.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {CREDIT_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className={`rounded-xl bg-surface p-6 flex flex-col justify-between gap-5 ${
                    pack.popular ? 'border-2 border-brand shadow-md' : 'border border-border'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-accent uppercase tracking-wider">
                        {pack.quantity}
                      </span>
                      {pack.popular && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-soft text-brand">
                          Mais pedido
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs font-semibold text-text-muted">R$</span>
                      <span className="text-3xl font-extrabold text-text">{pack.price}</span>
                      <span className="text-xs text-text-muted">pagamento único</span>
                    </div>
                    <p className="text-[11px] font-semibold text-brand">{pack.unitLabel}</p>
                    <p className="text-xs text-text-muted leading-relaxed pt-1">
                      {pack.description}
                    </p>
                  </div>

                  <Link
                    href="/"
                    className={`w-full py-2 px-4 rounded-lg text-xs font-semibold text-center transition-colors ${
                      pack.popular
                        ? 'bg-brand hover:bg-brand-hover text-brand-fg'
                        : 'bg-surface-2 hover:bg-accent-soft text-text hover:text-accent border border-border'
                    }`}
                  >
                    Comprar pacote avulso
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Garantias + FAQ */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
            <div className="rounded-xl bg-surface border border-border p-6 space-y-4 h-fit">
              <div className="flex items-center gap-2 text-brand font-bold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>Garantia e Conformidade</span>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                Todos os planos e pacotes incluem frente e verso em A4, logos da emissora e da contratante, QR Code verificável e mascaramento automático de CPF conforme a LGPD.
              </p>
              <div className="pt-2 border-t border-border flex items-center gap-2 text-xs text-text">
                <Building2 className="w-4 h-4 text-accent shrink-0" />
                <span>Emissão de Nota Fiscal (NFS-e) para empresas.</span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h2 className="text-lg font-bold text-text flex items-center gap-2 mb-2">
                <HelpCircle className="w-5 h-5 text-accent" />
                <span>Dúvidas antes de contratar</span>
              </h2>
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl bg-surface border border-border p-4 text-xs"
                >
                  <summary className="font-semibold text-text cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{item.q}</span>
                    <span className="text-text-muted group-open:rotate-45 transition-transform text-base leading-none">
                      +
                    </span>
                  </summary>
                  <p className="text-text-muted mt-2.5 leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* CTA Final de Fechamento */}
          <section className="rounded-2xl bg-text text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Pronto para emitir sua próxima turma em menos de 1 minuto?
              </h2>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                Teste o editor e a geração de certificados agora mesmo ou fale com nossa equipe para um plano corporativo.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-brand hover:bg-brand-hover text-white transition-colors inline-flex items-center gap-2"
              >
                <span>Começar Gratuitamente</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
