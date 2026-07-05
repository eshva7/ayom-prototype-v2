import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';

interface RequestDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RequestDemoModal({ isOpen, onClose }: RequestDemoModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    size: 'Atelier / Boutique',
    interest: 'Virtual Try-On',
    notes: '',
  });

  const [loadingStep, setLoadingStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadingPhrases = [
    'Analyzing brand profile...',
    'Generating secure API keys...',
    'Checking compute server capacity...',
    'Finalizing sandbox environment...',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.company) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    setLoadingStep(0);

    // Simulate multi-step advanced provisioner
    const timer1 = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= loadingPhrases.length - 1) {
          clearInterval(timer1);
          setIsSubmitting(false);
          setIsSuccess(true);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      company: '',
      size: 'Atelier / Boutique',
      interest: 'Virtual Try-On',
      notes: '',
    });
    setIsSuccess(false);
    setIsSubmitting(false);
    setLoadingStep(0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
      />

      {/* Main glass card container */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25 }}
        className="relative bg-[#fdf8f6] dark:bg-[#1c1b1b] rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[rgba(10,17,32,0.12)] shadow-2xl z-10"
      >
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-6 right-6 text-gray-400 hover:text-[#1c1b1b] dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
        >
          <X size={20} />
        </button>

        {!isSubmitting && !isSuccess ? (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#b12e00] animate-pulse"></span>
              <span className="font-mono text-xs text-[#b12e00] font-bold tracking-widest uppercase">
                Interactive Provisioning
              </span>
            </div>
            <h3 className="font-headline text-3xl font-bold tracking-tight mb-2 text-[#1c1b1b] dark:text-white">
              Request Platform Access
            </h3>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Provision a sandbox workspace containing Vyom's advanced neural drape engines and fabric-aware vision APIs.
            </p>

            {errorMsg && (
              <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#5b4039] uppercase tracking-wider mb-2">
                    Corporate Representative *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="E.g., Charlotte Laurent"
                    className="w-full px-4 py-3 text-sm bg-white border border-[rgba(10,17,32,0.12)] rounded-lg focus:outline-none focus:border-[#b12e00] focus:ring-1 focus:ring-[#b12e00] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#5b4039] uppercase tracking-wider mb-2">
                    Professional Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="E.g., c.laurent@brand.com"
                    className="w-full px-4 py-3 text-sm bg-white border border-[rgba(10,17,32,0.12)] rounded-lg focus:outline-none focus:border-[#b12e00] focus:ring-1 focus:ring-[#b12e00] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#5b4039] uppercase tracking-wider mb-2">
                    Fashion House / Company *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="E.g., Laurent Haute Couture"
                    className="w-full px-4 py-3 text-sm bg-white border border-[rgba(10,17,32,0.12)] rounded-lg focus:outline-none focus:border-[#b12e00] focus:ring-1 focus:ring-[#b12e00] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#5b4039] uppercase tracking-wider mb-2">
                    Scale of Operations
                  </label>
                  <select
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                    className="w-full px-4 py-3 text-sm bg-white border border-[rgba(10,17,32,0.12)] rounded-lg focus:outline-none focus:border-[#b12e00] focus:ring-1 focus:ring-[#b12e00] transition-all"
                  >
                    <option>Atelier / Boutique</option>
                    <option>Design House</option>
                    <option>Global Retailer</option>
                    <option>Enterprise Fashion House</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#5b4039] uppercase tracking-wider mb-2">
                  Primary Integration Area
                </label>
                <select
                  value={formData.interest}
                  onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                  className="w-full px-4 py-3 text-sm bg-white border border-[rgba(10,17,32,0.12)] rounded-lg focus:outline-none focus:border-[#b12e00] focus:ring-1 focus:ring-[#b12e00] transition-all"
                >
                  <option>Virtual Try-On Room (VTO Core)</option>
                  <option>Autonomous Models (Infinite Talent)</option>
                  <option>Generative Lookbooks & Campaigns</option>
                  <option>Real-Time Draping & Physical Fabrics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#5b4039] uppercase tracking-wider mb-2">
                  Special Infrastructure Requirements (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Tell us about your visual draping scale, on-prem specs, or custom fine-tuning interests."
                  className="w-full px-4 py-3 text-sm bg-white border border-[rgba(10,17,32,0.12)] rounded-lg focus:outline-none focus:border-[#b12e00] focus:ring-1 focus:ring-[#b12e00] transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#b12e00] text-white py-4 rounded-lg font-mono text-xs uppercase tracking-widest hover:bg-[#ff5724] transition-all cursor-pointer font-bold shadow-md"
              >
                Provision Workspace Credentials
              </button>
            </form>
          </div>
        ) : isSubmitting ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            {/* Spinning radar graphic */}
            <div className="relative w-20 h-20 mb-8">
              <div className="absolute inset-0 rounded-full border-4 border-gray-100 border-t-[#b12e00] animate-spin"></div>
              <div className="absolute inset-4 rounded-full border-4 border-[#ffb5a0] border-b-[#b12e00] animate-spin-slow"></div>
            </div>
            <h4 className="font-headline text-xl font-semibold mb-2">Provisioning Sandbox</h4>
            <p className="text-[#b12e00] font-mono text-sm font-semibold mb-1 animate-pulse">
              {loadingPhrases[loadingStep]}
            </p>
            <p className="text-gray-400 text-xs">Allocating secure GPU clusters on Vyom-CDN Paris node.</p>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={36} />
            </div>
            <h4 className="font-headline text-2xl font-bold mb-2">Workspace Active!</h4>
            <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">
              Your developers sandbox for <span className="font-semibold text-gray-900">{formData.company}</span> has been compiled and provisioned successfully.
            </p>

            {/* Generated Credentials Block */}
            <div className="bg-[#f7f3f1] p-5 rounded-xl text-left border border-[rgba(10,17,32,0.06)] mb-8 space-y-3">
              <div>
                <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                  SANDBOX API KEY
                </span>
                <span className="font-mono text-xs font-semibold text-[#b12e00] select-all">
                  vyom_live_sandbox_{Math.random().toString(36).substr(2, 9)}_{formData.name.toLowerCase().replace(/\s+/g, '')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-200">
                <div>
                  <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                    COMPUTE NODE
                  </span>
                  <span className="text-xs font-semibold text-gray-700">vyom-vto-gpu-paris-04</span>
                </div>
                <div>
                  <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                    API LATENCY
                  </span>
                  <span className="text-xs font-semibold text-green-600 font-mono">112ms (Optimal)</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-400 mb-6">
              A luxury integration engineer will call you at <span className="font-medium text-gray-600">{formData.email}</span> to authorize live-production pipelines.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 border border-gray-300 py-3 rounded-lg text-xs font-mono uppercase tracking-wider hover:bg-gray-50 transition-colors"
              >
                Reset Form
              </button>
              <button
                onClick={onClose}
                className="flex-1 bg-[#1c1b1b] text-white py-3 rounded-lg text-xs font-mono uppercase tracking-wider hover:bg-black transition-colors"
              >
                Close Window
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
