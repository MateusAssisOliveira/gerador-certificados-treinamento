'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, Layers, Plus, Sparkles, ShieldCheck, Menu, X } from 'lucide-react';

interface NavbarProps {
  activeTab?: 'library' | 'editor' | 'batch' | 'verify';
  activeCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab = 'library', activeCount = 4 }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg">
            <div className="w-9 h-9 rounded-lg bg-brand flex items-center justify-center text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Award className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-text tracking-tight flex items-center gap-1.5">
                Certifica<span className="text-brand">Flow</span>
              </span>
              <span className="text-[11px] text-text-muted hidden sm:block leading-none">
                Gestão e Emissão de Certificados
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-border" aria-label="Navegação principal">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'library'
                  ? 'bg-brand-soft text-brand font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Modelos</span>
              <span className="ml-0.5 text-xs px-1.5 py-0.2 rounded-full bg-surface-2 text-text-muted font-normal">
                {activeCount}
              </span>
            </Link>

            <Link
              href="/lotes"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'batch'
                  ? 'bg-brand-soft text-brand font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Geração em Lote</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-2 text-text-muted font-medium uppercase tracking-wider">
                XLSX/CSV
              </span>
            </Link>

            <Link
              href="/verificar"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'verify'
                  ? 'bg-brand-soft text-brand font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verificador Público</span>
            </Link>
          </nav>
        </div>

        {/* Right Side: LGPD status & New Model Button */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* LGPD Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-2 text-[11px] font-medium text-text-muted border border-border">
            <ShieldCheck className="w-3.5 h-3.5 text-brand" />
            <span>Processamento Seguro LGPD</span>
          </div>

          {/* New Model Button */}
          <Link
            href="/editor"
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-brand hover:bg-brand-hover text-white shadow-xs transition-colors flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Modelo</span>
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-3 space-y-1 shadow-lg animate-in slide-in-from-top-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium ${
              activeTab === 'library'
                ? 'bg-brand-soft text-brand font-semibold'
                : 'text-text-muted hover:text-text hover:bg-surface-2'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4" />
              <span>Modelos</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-surface-2 text-text-muted">
              {activeCount}
            </span>
          </Link>

          <Link
            href="/lotes"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium ${
              activeTab === 'batch'
                ? 'bg-brand-soft text-brand font-semibold'
                : 'text-text-muted hover:text-text hover:bg-surface-2'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4" />
              <span>Geração em Lote</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-2 text-text-muted uppercase">
              XLSX/CSV
            </span>
          </Link>

          <Link
            href="/verificar"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
              activeTab === 'verify'
                ? 'bg-brand-soft text-brand font-semibold'
                : 'text-text-muted hover:text-text hover:bg-surface-2'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verificador Público</span>
          </Link>
        </div>
      )}
    </header>
  );
};
