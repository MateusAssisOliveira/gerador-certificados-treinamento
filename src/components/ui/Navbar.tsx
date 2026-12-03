'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, Layers, Plus, FileSpreadsheet, ShieldCheck, Menu, X } from 'lucide-react';

interface NavbarProps {
  activeTab?: 'library' | 'editor' | 'batch' | 'verify';
  activeCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab = 'library', activeCount = 4 }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Navigation */}
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
          >
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
              <Award className="w-4 h-4" />
            </div>
            <span className="font-bold text-base text-text tracking-tight">
              Certifica<span className="text-accent">Flow</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Navegação principal">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'library'
                  ? 'bg-accent-soft text-accent font-semibold'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Modelos</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-md font-medium ${
                  activeTab === 'library'
                    ? 'bg-surface text-accent'
                    : 'bg-surface-2 text-text-muted'
                }`}
              >
                {activeCount}
              </span>
            </Link>

            <Link
              href="/lotes"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'batch'
                  ? 'bg-accent-soft text-accent font-semibold'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Geração em Lote</span>
            </Link>

            <Link
              href="/verificar"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'verify'
                  ? 'bg-accent-soft text-accent font-semibold'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verificador</span>
            </Link>
          </nav>
        </div>

        {/* Right Side: Primary CTA (Green) */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/editor"
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Modelo</span>
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                ? 'bg-accent-soft text-accent font-semibold'
                : 'text-text-muted hover:text-text hover:bg-surface-2'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4" />
              <span>Modelos</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-md bg-surface text-text-muted">
              {activeCount}
            </span>
          </Link>

          <Link
            href="/lotes"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
              activeTab === 'batch'
                ? 'bg-accent-soft text-accent font-semibold'
                : 'text-text-muted hover:text-text hover:bg-surface-2'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Geração em Lote</span>
          </Link>

          <Link
            href="/verificar"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
              activeTab === 'verify'
                ? 'bg-accent-soft text-accent font-semibold'
                : 'text-text-muted hover:text-text hover:bg-surface-2'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verificador</span>
          </Link>
        </div>
      )}
    </header>
  );
};
