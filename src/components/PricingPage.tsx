import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown, Check, Info, ShieldAlert } from 'lucide-react';
import { FAQItem } from '../types';

interface PricingPageProps {
  onRequestDemo: () => void;
}

export default function PricingPage({ onRequestDemo }: PricingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const plans = [
    {
      name: 'Starter Atelier',
      price: '$499',
      period: '/mo',
      description: 'Ideal for independent fashion designers, small boutiques, and design schools.',
      cta: 'Request Access Sandbox',
      features: [
        'Single-layer drape solver (VTO Light)',
        '2 digital models (Amara and Julian)',
        'Standard Shopify integration',
        'Standard CDN delivery nodes',
        'Default visual campaign environments',
        'Community discord & email support'
      ],
      popular: false
    },
    {
      name: 'Professional Studio',
      price: '$1,999',
      period: '/mo',
      description: 'Best for progressive luxury labels, active fashion houses, and design hubs.',
      cta: 'Deploy Pro Sandbox',
      features: [
        'Multi-layer fabric drape solver (VTO Core)',
        '8 completely custom autonomous brand models',
        'Full REST API and Node/Python SDK support',
        'Custom lookbook scenery backgrounds',
        'Dedicated high-priority GPU compute slots',
        'Dedicated solutions manager SLA (8hr response)'
      ],
      popular: true
    },
    {
      name: 'Bespoke Enterprise',
      price: 'Custom',
      period: '',
      description: 'For global retail conglomerates, historic fashion houses, and volume creators.',
      cta: 'Contact Architecture Desk',
      features: [
        'Unlimited custom fine-tuned brand models',
        'Dedicated secure GPU compute clusters',
        'Proprietary physical textile weave uploads',
        'On-prem database isolates (GDPR / CCPA)',
        'SOC 2 Type II priority audits & compliance',
        '24/7 custom engineering SLA response'
      ],
      popular: false
    }
  ];

  const faqs: FAQItem[] = [
    {
      question: "How accurate is the physical drape solver?",
      answer: "Extremely accurate. Unlike standard computer graphics morph overlays, Vyom's engine evaluates actual physics tensor fields. It calculates warp, weft, shear, density, and gravitational acceleration against multi-million vertex avatars to output true-to-life folds and seams."
    },
    {
      question: "Can we integrate Vyom into our custom headless e-commerce system?",
      answer: "Yes, our API and SDK modules are highly optimized for custom and headless architectures. We support standard JSON schemas, customizable webhooks, and provide pre-built SDKs for Node.js, Python, and Swift."
    },
    {
      question: "Are the autonomous model faces unique to our brand?",
      answer: "Yes. In our Professional and Enterprise tiers, any generated autonomous models are fully proprietary. They are calculated based on specialized custom seeds that ensure no other fashion brand shares the same visual identity."
    },
    {
      question: "Does Vyom support custom fabric/pattern uploads?",
      answer: "Yes. Enterprise clients can upload proprietary 3D CAD pattern files (e.g. DXF, ASTM) and raw fabric scans. Our neural system translates high-res textures into physical elasticity curves and volumetric shadows."
    }
  ];

  return (
    <div className="w-full">
      {/* Intro Header */}
      <section className="mb-20 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ffdbd1] rounded-full text-[#b12e00] font-mono text-xs font-bold uppercase mb-6">
          <Info size={12} />
          Pricing Plans
        </div>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-gray-900 mb-6">
          Plans Scaled for <br />
          <span className="italic font-light text-[#907067]">Elite Commerce</span>.
        </h1>
        <p className="font-sans text-lg text-gray-500 leading-relaxed">
          From independent couture boutiques to global luxury retail networks. Select the computational modeling tier that aligns with your design volume.
        </p>
      </section>

      {/* Pricing Cards Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-24 items-stretch">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-3xl p-8 md:p-10 border flex flex-col justify-between ${
              plan.popular
                ? 'bg-white border-[#b12e00] shadow-md ring-1 ring-[#b12e00]'
                : 'bg-white/75 border-[rgba(10,17,32,0.08)] shadow-sm'
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#b12e00] text-white text-[10px] font-mono uppercase tracking-widest font-bold px-4 py-1.5 rounded-full shadow-sm">
                MOST POPULAR PRESET
              </span>
            )}

            <div>
              <div className="mb-6">
                <h3 className="font-headline text-2xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                <p className="text-gray-500 text-xs min-h-[40px] leading-relaxed">{plan.description}</p>
              </div>

              <div className="flex items-baseline gap-1 mb-8">
                <span className="font-headline text-5xl font-extrabold text-gray-900 tracking-tight">{plan.price}</span>
                <span className="font-mono text-xs text-gray-400 uppercase tracking-widest">{plan.period}</span>
              </div>

              <div className="h-px bg-gray-100 mb-8"></div>

              <ul className="space-y-4 mb-10">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <span className="p-0.5 rounded-full bg-orange-50 text-[#b12e00] mt-0.5 flex-shrink-0">
                      <Check size={12} />
                    </span>
                    <span className="text-xs text-gray-600 leading-normal">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={onRequestDemo}
              className={`w-full py-4 rounded-xl font-mono text-xs uppercase tracking-widest font-bold cursor-pointer transition-all ${
                plan.popular
                  ? 'bg-[#b12e00] hover:bg-[#ff5724] text-white shadow-md'
                  : 'bg-[#1c1b1b] hover:bg-black text-white'
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </section>

      {/* Technical Specifications Matrix */}
      <section className="bg-white rounded-3xl p-8 md:p-12 border border-[rgba(10,17,32,0.08)] shadow-sm mb-24 overflow-x-auto">
        <h3 className="font-headline text-2xl font-bold mb-8">Technical Specifications</h3>
        <table className="w-full text-left font-sans text-sm min-w-[600px]">
          <thead>
            <tr className="border-b border-gray-100 font-mono text-xs text-gray-400 uppercase tracking-widest">
              <th className="py-4 font-semibold">Infrastructure Metric</th>
              <th className="py-4 font-semibold">Starter</th>
              <th className="py-4 font-semibold">Professional</th>
              <th className="py-4 font-semibold font-bold text-gray-700">Enterprise</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <tr>
              <td className="py-4 font-semibold text-gray-900">Maximum Mesh Resolution</td>
              <td className="py-4 text-gray-500">20,000 polygons</td>
              <td className="py-4 text-gray-500">250,000 polygons</td>
              <td className="py-4 font-semibold text-gray-700">Unlimited (True Weave CAD)</td>
            </tr>
            <tr>
              <td className="py-4 font-semibold text-gray-900">API Rate Limit</td>
              <td className="py-4 text-gray-500">60 req / min</td>
              <td className="py-4 text-gray-500">600 req / min</td>
              <td className="py-4 font-semibold text-gray-700">Custom dedicated slots</td>
            </tr>
            <tr>
              <td className="py-4 font-semibold text-gray-900">Custom Brand Models</td>
              <td className="py-4 text-gray-500">2 standard presets</td>
              <td className="py-4 text-gray-500">8 completely custom seeds</td>
              <td className="py-4 font-semibold text-gray-700">Unlimited fine-tuning</td>
            </tr>
            <tr>
              <td className="py-4 font-semibold text-gray-900">Uptime SLA Guarantee</td>
              <td className="py-4 text-gray-500">Best effort</td>
              <td className="py-4 text-gray-500">99.9% Uptime</td>
              <td className="py-4 font-semibold text-green-600">99.998% (Multi-Cluster)</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Interactive FAQ Accordion */}
      <section className="mb-24 max-w-3xl mx-auto">
        <h3 className="font-headline text-3xl font-bold text-center mb-12">Frequently Asked Questions</h3>
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-[rgba(10,17,32,0.06)] shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left cursor-pointer transition-colors hover:bg-gray-50"
                >
                  <span className="font-headline font-semibold text-gray-900 pr-4">{faq.question}</span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-gray-400"
                  >
                    <ChevronDown size={20} />
                  </motion.div>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-6 text-sm text-[#5b4039] leading-relaxed border-t border-gray-50 pt-4">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
