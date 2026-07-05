import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Compass, Award, Calendar, ChevronRight, BarChart2 } from 'lucide-react';

export default function AboutPage() {
  const [activeResearchTab, setActiveResearchTab] = useState<'weaving' | 'shaders' | 'colliders'>('weaving');

  const researchPillars = {
    weaving: {
      title: 'Volumetric Weaving Mesh',
      description: 'Calculates the real-time physical mesh intersections of custom threads down to the micrometer level.',
      metrics: [
        { label: 'Mesh Grid Vertices', value: '450,000 / drape' },
        { label: 'Collision Check Frequency', value: '1,200 hz' },
        { label: 'Elasticity Tensor Decay', value: '0.042 ms' }
      ]
    },
    shaders: {
      title: 'Raymarched Shadow Synthesizer',
      description: 'Solves how light bounces, reflects, and absorbs through layered organic and inorganic fabric fibers.',
      metrics: [
        { label: 'Volumetric Depth Bounds', value: '32 rays / pixel' },
        { label: 'Weave Optical Density', value: '98.4%' },
        { label: 'Direct Raymarch Latency', value: '14 ms' }
      ]
    },
    colliders: {
      title: 'Multi-layer Gravitational Collider',
      description: 'Simulates fluid dynamics and friction between multiple layered garments (e.g., silk dress underneath wool trench).',
      metrics: [
        { label: 'Multi-layer Collision Limit', value: '4 layers deep' },
        { label: 'Frictional Coefficient', value: '0.12 μ' },
        { label: 'Air Drag Turbulence Multiplier', value: '1.42 cW' }
      ]
    }
  };

  const publications = [
    {
      title: 'Lab of Infinite Forms: Vol. IV (Special Issue)',
      authors: 'Vyom AI Lab, Milan',
      date: 'January 2026',
      summary: 'Establishing custom neural seeds for generative brand talent modeling.'
    },
    {
      title: 'Computational Drapery: A Tensor Field Approach',
      authors: 'A. Laurent, G. Shin, S. Moretti',
      date: 'September 2025',
      summary: 'Proposing a 60FPS real-time model for layered silk and cashmere draping on mobile viewports.'
    },
    {
      title: 'Stochastic Weaving and Volumetric Light Scattering',
      authors: 'Vyom Vision Research Team',
      date: 'April 2025',
      summary: 'A new framework for rendering ultra-premium metallic weaves and ambient occlusion folds.'
    }
  ];

  return (
    <div className="w-full">
      {/* Intro Header */}
      <section className="mb-20 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ffdbd1] rounded-full text-[#b12e00] font-mono text-xs font-bold uppercase mb-6">
          <Award size={12} />
          Scientific Vision
        </div>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-gray-900 mb-6">
          The Synergy of <br />
          <span className="italic font-light text-[#907067]">Cognitive Science & Couture</span>.
        </h1>
        <p className="font-sans text-lg text-gray-500 leading-relaxed">
          At Vyom, we believe luxury is not just a visual attribute—it is a physical constant. Our laboratory is dedicated to resolving the complex geometry of fashion.
        </p>
      </section>

      {/* Narrative & Philosophy Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h3 className="font-headline text-2xl font-bold">The Neural Stitch</h3>
          <p className="text-[#5b4039] text-sm leading-relaxed">
            Founded in Paris and Milan by a syndicate of luxury pattern makers, machine learning scientists, and computer graphics researchers, Vyom AI stands at the crossroads of classic drape craftsmanship and neural intelligence.
          </p>
          <p className="text-gray-500 text-sm leading-relaxed">
            Traditional digital clothing feels flat and artificial because standard engines ignore the micro-friction and specific elasticity matrices of raw yarns. By creating the world's first material-aware neural network, we honor the legacy of master tailors while powering global commerce of the next century.
          </p>
          
          <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="block text-[#b12e00] font-bold">PARIS LAB</span>
              <span className="text-gray-400">Rue du Faubourg Saint-Honoré</span>
            </div>
            <div>
              <span className="block text-[#b12e00] font-bold">MILANO HEADQUARTERS</span>
              <span className="text-gray-400">Via Monte Napoleone</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/3] border border-gray-100">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800"
              className="w-full h-full object-cover"
              alt="Luxury fashion studio"
            />
          </div>
        </div>
      </section>

      {/* Interactive Research Pillars Block */}
      <section className="p-8 md:p-12 bg-white rounded-3xl border border-[rgba(10,17,32,0.08)] shadow-sm mb-24">
        <div className="text-center mb-10">
          <span className="font-mono text-xs text-[#b12e00] font-bold tracking-widest uppercase">INTERACTIVE LAB DOCUMENTATION</span>
          <h3 className="font-headline text-3xl font-bold mt-2">Active Research Pillars</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Research Selector Buttons */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {(Object.keys(researchPillars) as Array<keyof typeof researchPillars>).map((key) => {
              const active = activeResearchTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveResearchTab(key)}
                  className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#b12e00] bg-[#fdf8f6] shadow-sm'
                      : 'border-gray-100 bg-white hover:border-gray-200'
                  }`}
                >
                  <h4 className={`font-headline font-bold text-base ${active ? 'text-[#b12e00]' : 'text-gray-900'}`}>
                    {researchPillars[key].title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {researchPillars[key].description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Research Visual Metrics display */}
          <div className="lg:col-span-7 bg-[#fdf8f6] rounded-2xl p-6 md:p-10 border border-[#e4beb4] flex flex-col justify-between">
            <div>
              <span className="font-mono text-[10px] text-gray-400 uppercase tracking-widest font-bold">PHYSICAL PARAMETERS & INDICES</span>
              <h4 className="font-headline text-2xl font-bold text-gray-900 mt-2 mb-4">
                {researchPillars[activeResearchTab].title}
              </h4>
              <p className="text-[#5b4039] text-sm leading-relaxed mb-6">
                Active real-time solver configuration compiled inside our Paris Node CDN array. Adjusting model details changes these core factors:
              </p>
            </div>

            <div className="space-y-4">
              {researchPillars[activeResearchTab].metrics.map((metric) => (
                <div key={metric.label} className="bg-white p-4 rounded-xl border border-[rgba(10,17,32,0.06)] flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-600">{metric.label}</span>
                  <span className="font-mono text-sm font-bold text-[#b12e00]">{metric.value}</span>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-gray-200 mt-6 flex justify-between items-center text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <BarChart2 size={14} className="text-[#b12e00]" /> High-Fidelity Physics Solver Active
              </span>
              <span>v4.8 release</span>
            </div>
          </div>
        </div>
      </section>

      {/* Publications / Journals Section */}
      <section className="mb-24 space-y-8">
        <h3 className="font-headline text-3xl font-bold text-center mb-10">Laboratory Publications</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {publications.map((pub, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl border border-[rgba(10,17,32,0.06)] shadow-sm hover:border-[#b12e00] transition-colors flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2 text-xs font-mono text-[#b12e00] font-bold">
                    <BookOpen size={14} /> JOURNAL ARTICLE
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">{pub.date}</span>
                </div>
                <h4 className="font-headline font-bold text-lg text-gray-900 line-clamp-2">{pub.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">{pub.summary}</p>
              </div>
              <div className="pt-6 border-t border-gray-100 mt-6 flex justify-between items-center">
                <span className="text-[11px] text-gray-400 font-medium italic">{pub.authors}</span>
                <ChevronRight size={16} className="text-gray-300" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
