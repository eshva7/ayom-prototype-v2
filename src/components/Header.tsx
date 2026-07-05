import { PageId } from '../types';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  activePage: PageId;
  onPageChange: (page: PageId) => void;
  onRequestDemo: () => void;
}

export default function Header({ activePage, onPageChange, onRequestDemo }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const links: { id: PageId; label: string }[] = [
    { id: 'studio', label: 'Studio ✦' },
    { id: 'products', label: 'Products' },
    { id: 'solutions', label: 'Solutions' },
    { id: 'showcase', label: 'Showcase' },
    { id: 'developers', label: 'Developers' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'about', label: 'About' },
  ];

  return (
    <>
      {/* Desktop Standardized Three-Pill Header */}
      <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 w-fit max-w-[95%] pointer-events-none select-none">
        {/* Logo Pill */}
        <div className="pill-bg py-2.5 px-5 shadow-lg bg-[rgba(18,18,18,0.85)] backdrop-blur-md border border-[rgba(255,255,255,0.15)] rounded-full flex items-center justify-center pointer-events-auto">
          <button
            onClick={() => {
              onPageChange('developers');
              setMobileMenuOpen(false);
            }}
            className="font-headline font-bold text-[18px] tracking-tighter text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            VYOM
          </button>
        </div>

        {/* Links Pill (Desktop Only) */}
        <nav className="hidden md:flex pill-bg py-2 px-2 relative bg-[rgba(18,18,18,0.85)] backdrop-blur-md border border-[rgba(255,255,255,0.15)] rounded-full items-center gap-1 pointer-events-auto">
          {links.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onPageChange(link.id)}
                className={`relative px-4 py-1.5 font-sans font-medium text-sm rounded-full transition-colors cursor-pointer ${
                  isActive ? 'text-[#b12e00]' : 'text-gray-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-pill-bg"
                    className="absolute inset-0 bg-white rounded-full -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* CTA Pill (Desktop Only) */}
        <div className="hidden md:block bg-white rounded-full py-2.5 px-6 shadow-lg hover:bg-opacity-95 transition-all cursor-pointer pointer-events-auto active:scale-95 border border-[rgba(0,0,0,0.05)]">
          <button
            onClick={onRequestDemo}
            className="text-black font-headline font-bold text-xs uppercase tracking-widest cursor-pointer"
          >
            Request Demo
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="md:hidden flex items-center justify-center bg-[rgba(18,18,18,0.85)] backdrop-blur-md border border-[rgba(255,255,255,0.15)] rounded-full w-11 h-11 pointer-events-auto">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white hover:opacity-80 transition-opacity cursor-pointer"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Mobile Menu Slidedown */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={mobileMenuOpen ? { y: 0, opacity: 1 } : { y: -100, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={`fixed inset-x-0 top-24 mx-4 p-6 bg-[rgba(18,18,18,0.95)] backdrop-blur-lg border border-[rgba(255,255,255,0.15)] rounded-2xl z-40 md:hidden flex flex-col gap-4 shadow-xl ${
          mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="flex flex-col gap-2">
          {links.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  onPageChange(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-3 font-sans font-medium text-base rounded-xl transition-all ${
                  isActive ? 'bg-[#b12e00] text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>
        <div className="h-px bg-white/10 my-1" />
        <button
          onClick={() => {
            setMobileMenuOpen(false);
            onRequestDemo();
          }}
          className="w-full bg-white text-black font-headline font-bold text-sm py-3.5 rounded-xl uppercase tracking-widest text-center shadow-md cursor-pointer hover:bg-gray-100 transition-colors"
        >
          Request Demo
        </button>
      </motion.div>
    </>
  );
}
