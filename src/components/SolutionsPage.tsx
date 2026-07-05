import { useState } from 'react';
import { Scale, HeartHandshake, TrendingUp, HelpCircle, DollarSign, Leaf, Zap, RefreshCcw } from 'lucide-react';

interface SolutionsPageProps {
  onRequestDemo: () => void;
}

export default function SolutionsPage({ onRequestDemo }: SolutionsPageProps) {
  // ROI Calculator Interactive State
  const [revenue, setRevenue] = useState(25); // In millions USD
  const [returnRate, setReturnRate] = useState(28); // percentage
  const [transactions, setTransactions] = useState(15); // in thousands monthly

  // Dynamically calculate estimated impact indicators
  const estimatedSavings = (revenue * 1000000 * (returnRate / 100) * 0.35).toFixed(0);
  const formattedSavings = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(parseFloat(estimatedSavings));

  const co2Savings = (transactions * 12 * 2.4).toFixed(0); // 2.4kg of CO2 per transaction saved
  const waterSavedLitres = (transactions * 12 * 150).toFixed(0); // 150 liters saved per sample/return
  const paybackTimeMonths = (4.2 - (revenue / 150)).toFixed(1); // larger brands pay back faster

  return (
    <div className="w-full">
      {/* Intro Header */}
      <section className="mb-20 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ffdbd1] rounded-full text-[#b12e00] font-mono text-xs font-bold uppercase mb-6">
          <HeartHandshake size={12} />
          Enterprise Solutions
        </div>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-gray-900 mb-6">
          Solutions Tailored for <br />
          <span className="italic font-light text-[#907067]">Global Impact</span>.
        </h1>
        <p className="font-sans text-lg text-gray-500 leading-relaxed">
          Aligning design aesthetics with sustainable economics. Vyom's custom models help global fashion houses minimize inventory exposure while amplifying customer loyalty.
        </p>
      </section>

      {/* Trust & Proof Section: Editorial Brands */}
      <section className="mb-24 py-10 border-y border-[rgba(10,17,32,0.08)] bg-white/40 rounded-2xl">
        <p className="text-center font-mono text-[10px] text-gray-400 uppercase tracking-widest mb-8 font-semibold">
          COMPATIBLE WITH WORLD-CLASS COMMERCE CHANNELS
        </p>
        <div className="flex flex-wrap items-center justify-center gap-12 md:gap-24 px-6 opacity-60">
          <span className="font-headline text-lg font-bold tracking-widest text-[#1c1b1b] dark:text-[#ffffff] cursor-default">
            MILANO DIGITAL
          </span>
          <span className="font-serif text-xl italic tracking-tighter text-[#1c1b1b] dark:text-[#ffffff] cursor-default">
            ATELIER COUTURE
          </span>
          <span className="font-sans text-sm font-semibold tracking-widest text-[#1c1b1b] dark:text-[#ffffff] cursor-default">
            PARIS CHAMBER
          </span>
          <span className="font-mono text-xs font-bold tracking-tight text-[#1c1b1b] dark:text-[#ffffff] cursor-default">
            VALENTINE-NET
          </span>
        </div>
      </section>

      {/* Main Specialized Verticals */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-24">
        
        <div className="bg-white rounded-2xl p-8 border border-[rgba(10,17,32,0.08)] shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-[#b12e00] flex items-center justify-center">
            <Leaf size={22} />
          </div>
          <h3 className="font-headline text-xl font-bold text-gray-900">Sustainable Supply Chains</h3>
          <p className="text-gray-500 text-sm leading-relaxed">
            Eliminate excess fabric wastage during the design phase. Create physical samples only when visual fits are perfected virtually. Reduce pattern waste by up to 88%.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-[rgba(10,17,32,0.08)] shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[#b12e00] flex items-center justify-center">
            <TrendingUp size={22} />
          </div>
          <h3 className="font-headline text-xl font-bold text-gray-900">High-Conversion Retail</h3>
          <p className="text-gray-500 text-sm leading-relaxed">
            Boost customer checkout confidence. Eliminate the typical double-size purchase habits of shoppers, resulting in lower return rates and a larger net lifetime value.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-[rgba(10,17,32,0.08)] shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-[#b12e00] flex items-center justify-center">
            <Scale size={22} />
          </div>
          <h3 className="font-headline text-xl font-bold text-gray-900">Bespoke Fitting Services</h3>
          <p className="text-gray-500 text-sm leading-relaxed">
            Catering to high-end couture boutiques. Match client custom avatars to bespoke tailored suits, dresses, and complex knits to guide master tailors perfectly.
          </p>
        </div>

      </section>

      {/* Interactive ROI Calculator Section */}
      <section className="p-8 md:p-12 bg-white rounded-3xl border border-[rgba(10,17,32,0.08)] shadow-sm mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Controls */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="font-mono text-xs text-[#b12e00] font-bold tracking-widest uppercase block mb-2">
                INTERACTIVE IMPACT ESTIMATOR
              </span>
              <h3 className="font-headline text-3xl font-bold text-gray-900 mb-4">Calculate Your Brand Savings</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Adjust the financial parameters to see how implementing the Vyom Neural Drape and VTO core affects your annual bottom-line and environmental score.
              </p>
            </div>

            <div className="space-y-6">
              {/* Annual revenue slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-gray-600 mb-2 font-bold uppercase">
                  <span>Annual E-Commerce Revenue</span>
                  <span className="text-[#b12e00]">${revenue}M USD</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="350"
                  value={revenue}
                  onChange={(e) => setRevenue(parseInt(e.target.value))}
                  className="w-full accent-[#b12e00]"
                />
              </div>

              {/* Monthly Transaction Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-gray-600 mb-2 font-bold uppercase">
                  <span>Monthly Transactions</span>
                  <span className="text-[#b12e00]">{transactions}k orders</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="120"
                  value={transactions}
                  onChange={(e) => setTransactions(parseInt(e.target.value))}
                  className="w-full accent-[#b12e00]"
                />
              </div>

              {/* Return rate slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-gray-600 mb-2 font-bold uppercase">
                  <span>Current Return Rate</span>
                  <span className="text-[#b12e00]">{returnRate}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="55"
                  value={returnRate}
                  onChange={(e) => setReturnRate(parseInt(e.target.value))}
                  className="w-full accent-[#b12e00]"
                />
              </div>
            </div>
          </div>

          {/* Results Grid display */}
          <div className="lg:col-span-7 bg-[#fdf8f6] rounded-2xl p-6 md:p-10 border border-[#e4beb4] grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            
            <div className="bg-white p-6 rounded-xl border border-[rgba(10,17,32,0.06)] shadow-sm text-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">EST. ANNUAL RETURN REDUCTION SAVINGS</span>
              <h4 className="text-3xl font-headline font-extrabold text-[#b12e00] mt-3">{formattedSavings}</h4>
              <p className="text-xs text-gray-400 mt-2">Calculated at standard 35% return decrease using VTO</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[rgba(10,17,32,0.06)] shadow-sm text-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">CO2 CARBON REDUCTION</span>
              <h4 className="text-3xl font-headline font-extrabold text-gray-800 mt-3">{co2Savings} kg</h4>
              <p className="text-xs text-gray-400 mt-2">Saved via reverse logistics travel reductions</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[rgba(10,17,32,0.06)] shadow-sm text-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">FRESH WATER PRESERVED</span>
              <h4 className="text-3xl font-headline font-extrabold text-gray-800 mt-3">{waterSavedLitres} L</h4>
              <p className="text-xs text-gray-400 mt-2">By eliminating physical sampling duplicates</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[rgba(10,17,32,0.06)] shadow-sm text-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">ESTIMATED ROLLOUT PAYBACK</span>
              <h4 className="text-3xl font-headline font-extrabold text-green-600 mt-3">~{parseFloat(paybackTimeMonths) < 1 ? '1.2' : paybackTimeMonths} Months</h4>
              <p className="text-xs text-gray-400 mt-2">System deployment to full return-rate amortization</p>
            </div>

            <div className="sm:col-span-2 pt-4">
              <button
                onClick={onRequestDemo}
                className="w-full bg-[#1c1b1b] text-white py-4 rounded-lg font-mono text-xs uppercase tracking-widest font-bold hover:bg-black transition-colors"
              >
                Request Custom Brand Audits →
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* Detailed Technical Impact Section */}
      <section className="py-24 border-t border-[rgba(10,17,32,0.08)] grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
          <h3 className="font-headline text-3xl font-bold tracking-tight mb-4">Enterprise-grade SLAs</h3>
          <p className="text-gray-500 text-sm leading-relaxed mb-6">
            We operate with dedicated server failovers for elite brand partners, ensuring your checkout visualizers remain online during major high-traffic drops.
          </p>
          <ul className="space-y-3 font-sans text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[#b12e00] rounded-full"></span>
              <span>Uptime guarantee of 99.99% under premium SLA</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[#b12e00] rounded-full"></span>
              <span>GDPR and CCPA compliant shopper sizing database isolation</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[#b12e00] rounded-full"></span>
              <span>24/7 designated solutions engineering support</span>
            </li>
          </ul>
        </div>
        <div className="bg-white p-8 rounded-2xl border border-[rgba(10,17,32,0.08)] flex flex-col justify-between">
          <div>
            <h4 className="font-headline text-xl font-bold mb-2">The Environmental Statement</h4>
            <p className="text-gray-500 text-xs leading-relaxed">
              "By digitalizing fitting and creative workflows, Vyom AI aims to reduce the fashion industry's sampling-related carbon footprint by over 80,000 metric tons by 2030."
            </p>
          </div>
          <div className="h-px bg-gray-100 my-6"></div>
          <div className="flex justify-between items-center text-xs text-gray-400">
            <span>Verified by Paris Green Council</span>
            <span>Ref: VGC-2026-02</span>
          </div>
        </div>
      </section>
    </div>
  );
}
