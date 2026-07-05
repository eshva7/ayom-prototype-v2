import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Image, Compass, Maximize2, Palette, Sun, Flame, Play } from 'lucide-react';

interface ShowcasePageProps {
  onRequestDemo: () => void;
}

export default function ShowcasePage({ onRequestDemo }: ShowcasePageProps) {
  // Campaign creator states
  const [env, setEnv] = useState('Parisian Haussmann Balcony');
  const [lighting, setLighting] = useState('Golden Hour Warmth');
  const [pose, setPose] = useState('Editorial Stride');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthStep, setSynthStep] = useState('');
  const [synthesizedCard, setSynthesizedCard] = useState<any>(null);

  const environments = [
    'Parisian Haussmann Balcony',
    'Neon Cyberpunk Tokyo Alley',
    'Brutalist Exhibition Hall',
    'Sun-Drenched Amalfi Cliffs'
  ];

  const lightings = [
    'Golden Hour Warmth',
    'Moody Backlighting',
    'High-Contrast Studio',
    'Cinematic Overcast Softness'
  ];

  const poses = [
    'Editorial Stride',
    'Statuesque Portrait',
    'Candid Motion Blur'
  ];

  // Map settings to high-quality unsplash images to simulate lookbook outputs
  const getLookbookImage = (environment: string) => {
    switch (environment) {
      case 'Parisian Haussmann Balcony':
        return 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800';
      case 'Neon Cyberpunk Tokyo Alley':
        return 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800';
      case 'Brutalist Exhibition Hall':
        return 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=800';
      case 'Sun-Drenched Amalfi Cliffs':
        return 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=800';
      default:
        return 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800';
    }
  };

  const handleSynthesize = () => {
    setIsSynthesizing(true);
    setSynthesizedCard(null);

    const steps = [
      'Generating high-fidelity neural layout...',
      'Synthesizing volumetric raymarching models...',
      'Mapping material surface light bounces...',
      'Applying lens parameters and vintage grain...',
      'Finalizing lookbook asset generation...'
    ];

    let currentStep = 0;
    setSynthStep(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setSynthStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        setIsSynthesizing(false);
        setSynthesizedCard({
          image: getLookbookImage(env),
          resolution: '8K (7680 × 4320)',
          renderEngine: 'Vyom-Render v4.8',
          seed: Math.floor(Math.random() * 89999999) + 10000000,
          latency: '1.87 seconds'
        });
      }
    }, 700);
  };

  return (
    <div className="w-full">
      {/* Intro Header */}
      <section className="mb-20 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ffdbd1] rounded-full text-[#b12e00] font-mono text-xs font-bold uppercase mb-6">
          <Compass size={12} />
          Visual Showcase
        </div>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-gray-900 mb-6">
          Couture in <br />
          <span className="italic font-light text-[#907067]">Infinite Dimensions</span>.
        </h1>
        <p className="font-sans text-lg text-gray-500 leading-relaxed">
          Explore campaign visual assets generated completely within the Vyom neural architecture. Zero cameras, zero locations, zero physical garments. Realize the impossible.
        </p>
      </section>

      {/* Main Campaign Creator Block (Lookbook Lab) */}
      <section className="p-8 md:p-12 bg-white rounded-3xl border border-[rgba(10,17,32,0.08)] shadow-sm mb-24">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
          <Sparkles className="text-[#b12e00]" size={16} />
          <span className="font-mono text-xs font-bold text-[#b12e00] tracking-wider uppercase">VYOM CAMPAIGN LAB</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Controls Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h3 className="font-headline text-2xl font-bold mb-2">Lookbook Lab</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Experiment with generative parameters. Our synthesis model constructs custom campaigns using fabric-aware geometry and advanced environment relighting algorithms.
              </p>
            </div>

            <div className="space-y-4">
              
              {/* Select Environment */}
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-2">
                  Background Scene
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {environments.map((e) => (
                    <button
                      key={e}
                      onClick={() => setEnv(e)}
                      className={`p-2.5 rounded-lg border text-xs text-left transition-all cursor-pointer ${
                        env === e
                          ? 'border-[#b12e00] bg-[#fdf8f6] font-semibold text-[#b12e00]'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Lighting */}
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-2">
                  Lighting Atmosphere
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {lightings.map((l) => (
                    <button
                      key={l}
                      onClick={() => setLighting(l)}
                      className={`p-2.5 rounded-lg border text-xs text-left transition-all cursor-pointer ${
                        lighting === l
                          ? 'border-[#b12e00] bg-[#fdf8f6] font-semibold text-[#b12e00]'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Pose */}
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-2">
                  Model Stride Pose
                </label>
                <div className="flex gap-2">
                  {poses.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPose(p)}
                      className={`flex-1 p-2.5 rounded-lg border text-xs text-center transition-all cursor-pointer ${
                        pose === p
                          ? 'border-[#b12e00] bg-[#fdf8f6] font-semibold text-[#b12e00]'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Prompt */}
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-2">
                  Additional Creative Directives (Prompt)
                </label>
                <input
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g. Editorial 35mm film grain, wind blowing, heavy knitwear..."
                  className="w-full p-3 bg-white text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#b12e00]"
                />
              </div>

            </div>

            <button
              onClick={handleSynthesize}
              disabled={isSynthesizing}
              className="w-full bg-[#b12e00] text-white font-mono text-xs font-bold tracking-widest uppercase py-4 rounded-lg hover:bg-[#ff5724] transition-colors disabled:opacity-50 cursor-pointer shadow-sm flex items-center justify-center gap-2"
            >
              <Play size={12} /> {isSynthesizing ? 'Synthesizing Look...' : 'Generate Campaign Lookbook'}
            </button>
          </div>

          {/* Render Area representation */}
          <div className="lg:col-span-7 bg-[#fbfbfb] rounded-2xl p-6 border border-gray-100 flex flex-col justify-between min-h-[400px] relative overflow-hidden">
            
            {/* Absolute Loading overlay */}
            <AnimatePresence>
              {isSynthesizing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10"
                >
                  <div className="relative w-14 h-14 mb-4">
                    <div className="absolute inset-0 rounded-full border-4 border-gray-100 border-t-[#b12e00] animate-spin"></div>
                  </div>
                  <p className="font-mono text-xs text-[#b12e00] font-semibold animate-pulse">{synthStep}</p>
                  <span className="text-[10px] text-gray-400 mt-2">Relighting volumetric meshes with AI raytracing...</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-4">
              <span className="font-mono text-[9px] text-gray-400 uppercase tracking-widest block">GENERATED LOOKBOOK OUTPUT</span>
              <div className="aspect-[16/10] bg-gray-50 rounded-xl overflow-hidden relative group border border-gray-100">
                <img
                  src={synthesizedCard ? synthesizedCard.image : getLookbookImage(env)}
                  className="w-full h-full object-cover transition-transform duration-700"
                  alt="Synthesized Campaign Look"
                />
                <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm p-3 rounded-lg text-[10px] text-white font-mono space-y-1">
                  <div><span className="text-gray-400">Atmosphere:</span> {lighting}</div>
                  <div><span className="text-gray-400">Location:</span> {env}</div>
                  <div><span className="text-gray-400">Pose:</span> {pose}</div>
                </div>
              </div>
            </div>

            {/* Metrics output */}
            <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">RESOLUTION</span>
                <span className="text-xs font-semibold font-mono text-gray-700">
                  {synthesizedCard ? synthesizedCard.resolution : '8K (Default)'}
                </span>
              </div>
              <div>
                <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">RENDER SEED</span>
                <span className="text-xs font-semibold font-mono text-gray-700">
                  {synthesizedCard ? synthesizedCard.seed : '74829103'}
                </span>
              </div>
              <div>
                <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">COMPILE TIME</span>
                <span className="text-xs font-semibold font-mono text-gray-700">
                  {synthesizedCard ? synthesizedCard.latency : '1.87 seconds'}
                </span>
              </div>
              <div>
                <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">ENGINE</span>
                <span className="text-xs font-semibold font-mono text-green-600">
                  {synthesizedCard ? synthesizedCard.renderEngine : 'Vyom v4.8'}
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Campaign Lookbooks Gallery */}
      <section className="mb-24 space-y-8">
        <div className="flex justify-between items-end border-b border-gray-200 pb-4">
          <h3 className="font-headline text-2xl font-bold">In-Production Editorial Campaigns</h3>
          <span className="font-mono text-xs text-[#b12e00] font-bold">Spring / Summer 2026</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-4 group">
            <div className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden relative border border-gray-100">
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                alt="Paris Campaign"
              />
              <div className="absolute top-3 right-3 bg-[#b12e00] text-white px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
                PARIS ATELIER
              </div>
            </div>
            <div>
              <h5 className="font-headline font-bold text-lg text-gray-900">The Silk Silhouette Campaign</h5>
              <p className="text-xs text-gray-500">Volumetric draping on fluid silk charmeuse drape weaves.</p>
            </div>
          </div>

          <div className="space-y-4 group">
            <div className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden relative border border-gray-100">
              <img
                src="https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&q=80&w=600"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                alt="Tokyo Campaign"
              />
              <div className="absolute top-3 right-3 bg-[#b12e00] text-white px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
                TOKYO NIGHTS
              </div>
            </div>
            <div>
              <h5 className="font-headline font-bold text-lg text-gray-900">Structured Winter Outerwear</h5>
              <p className="text-xs text-gray-500">Heavier double-breasted tweed modeling simulations.</p>
            </div>
          </div>

          <div className="space-y-4 group">
            <div className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden relative border border-gray-100">
              <img
                src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=600"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                alt="Milan Campaign"
              />
              <div className="absolute top-3 right-3 bg-[#b12e00] text-white px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
                MILANO ELITE
              </div>
            </div>
            <div>
              <h5 className="font-headline font-bold text-lg text-gray-900">Autonomous Luxury Casting</h5>
              <p className="text-xs text-gray-500">Proprietary neural face design mapping on couture knits.</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
