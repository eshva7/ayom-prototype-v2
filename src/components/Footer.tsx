import { PageId } from '../types';

interface FooterProps {
  onPageChange: (page: PageId) => void;
}

export default function Footer({ onPageChange }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-20 mt-auto bg-[#ffffff] dark:bg-[#1c1b1b] border-t border-[rgba(10,17,32,0.08)] transition-all">
      <div className="max-w-[1440px] mx-auto px-6 md:px-20 grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Brand Column */}
        <div className="flex flex-col gap-4">
          <button
            onClick={() => onPageChange('developers')}
            className="text-left font-headline text-3xl font-bold tracking-tighter text-[#1c1b1b] dark:text-[#ffffff] hover:opacity-80 transition-opacity cursor-pointer"
          >
            VYOM
          </button>
          <p className="text-gray-500 dark:text-gray-400 font-sans text-sm max-w-[260px] leading-relaxed">
            Precision engineering for high-end fashion AI experiences. The synergy of cognitive science and couture.
          </p>
        </div>

        {/* Platform Column */}
        <div>
          <h5 className="font-mono text-xs text-[#b12e00] font-bold uppercase tracking-widest mb-6">Platform</h5>
          <nav className="flex flex-col gap-3">
            <button
              onClick={() => onPageChange('studio')}
              className="text-left text-[#b12e00] font-semibold hover:text-[#ff5724] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              Vyom Studio ✦
            </button>
            <button
              onClick={() => onPageChange('products')}
              className="text-left text-gray-600 hover:text-[#b12e00] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              Products
            </button>
            <button
              onClick={() => onPageChange('solutions')}
              className="text-left text-gray-600 hover:text-[#b12e00] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              Solutions
            </button>
            <button
              onClick={() => onPageChange('showcase')}
              className="text-left text-gray-600 hover:text-[#b12e00] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              Showcase
            </button>
          </nav>
        </div>

        {/* Resources / Company Column */}
        <div>
          <h5 className="font-mono text-xs text-[#b12e00] font-bold uppercase tracking-widest mb-6">Developers & Company</h5>
          <nav className="flex flex-col gap-3">
            <button
              onClick={() => onPageChange('developers')}
              className="text-left text-gray-600 hover:text-[#b12e00] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              Developers Hub
            </button>
            <button
              onClick={() => onPageChange('pricing')}
              className="text-left text-gray-600 hover:text-[#b12e00] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              Pricing Plans
            </button>
            <button
              onClick={() => onPageChange('about')}
              className="text-left text-gray-600 hover:text-[#b12e00] hover:translate-x-1 duration-200 font-sans text-sm cursor-pointer"
            >
              About Vision
            </button>
          </nav>
        </div>

        {/* Legal Column */}
        <div>
          <h5 className="font-mono text-xs text-[#b12e00] font-bold uppercase tracking-widest mb-6">Legal & Security</h5>
          <nav className="flex flex-col gap-3 text-gray-600 text-sm">
            <span className="cursor-default hover:text-[#b12e00] transition-colors">Privacy Policy</span>
            <span className="cursor-default hover:text-[#b12e00] transition-colors">Terms of Service</span>
            <span className="cursor-default hover:text-[#b12e00] transition-colors">SOC 2 Report</span>
          </nav>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-20 mt-16 pt-8 border-t border-[rgba(10,17,32,0.08)]">
        <p className="text-gray-400 font-sans text-xs opacity-80">
          © {currentYear} VYOM AI. All rights reserved. Precision engineering for high-end fashion.
        </p>
      </div>
    </footer>
  );
}
