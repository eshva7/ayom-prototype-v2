import { useState, useEffect } from 'react';
import { PageId } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import StudioPage from './components/StudioPage';
import DevelopersPage from './components/DevelopersPage';
import ProductsPage from './components/ProductsPage';
import SolutionsPage from './components/SolutionsPage';
import ShowcasePage from './components/ShowcasePage';
import PricingPage from './components/PricingPage';
import AboutPage from './components/AboutPage';
import RequestDemoModal from './components/RequestDemoModal';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('studio');
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  // Automatically scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  const renderActivePage = () => {
    switch (activePage) {
      case 'studio':
        return <StudioPage onRequestDemo={() => setDemoModalOpen(true)} />;
      case 'developers':
        return <DevelopersPage onRequestDemo={() => setDemoModalOpen(true)} onNavigate={(p) => setActivePage(p as PageId)} />;
      case 'products':
        return <ProductsPage onRequestDemo={() => setDemoModalOpen(true)} />;
      case 'solutions':
        return <SolutionsPage onRequestDemo={() => setDemoModalOpen(true)} />;
      case 'showcase':
        return <ShowcasePage onRequestDemo={() => setDemoModalOpen(true)} />;
      case 'pricing':
        return <PricingPage onRequestDemo={() => setDemoModalOpen(true)} />;
      case 'about':
        return <AboutPage />;
      default:
        return <StudioPage onRequestDemo={() => setDemoModalOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfaf8] text-[#1c1b1b] font-sans antialiased flex flex-col selection:bg-[#ffdbd1] selection:text-[#b12e00]">
      {/* Decorative Warm Ambient Glow Background */}
      <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-[#ffdbd1]/20 to-transparent pointer-events-none -z-10" />

      {/* Luxury Pill Header */}
      <Header
        activePage={activePage}
        onPageChange={setActivePage}
        onRequestDemo={() => setDemoModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-grow max-w-[1440px] w-full mx-auto px-6 md:px-20 pt-32 pb-24 md:pt-40">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderActivePage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Interactive Request Demo Slide-Over/Modal */}
      <AnimatePresence>
        {demoModalOpen && (
          <RequestDemoModal
            isOpen={demoModalOpen}
            onClose={() => setDemoModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Luxury Footer */}
      <Footer onPageChange={setActivePage} />
    </div>
  );
}
