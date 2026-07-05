import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Key, BookOpen, Terminal, Sparkles, Check, Server, ShieldCheck, Zap } from 'lucide-react';
import { api } from '../utils/api';

interface DevelopersPageProps {
  onRequestDemo: () => void;
  onNavigate: (page: string) => void;
}

export default function DevelopersPage({ onRequestDemo, onNavigate }: DevelopersPageProps) {
  // Interactive API tester states
  const [materialId, setMaterialId] = useState('silk_charmeuse_042');
  const [physics, setPhysics] = useState('precision');
  const [gravity, setGravity] = useState(9.81);
  const [tension, setTension] = useState(0.85);
  const [isCalling, setIsCalling] = useState(false);
  const [apiResponse, setApiResponse] = useState<any>(null);

  const [healthData, setHealthData] = useState({
    latency: '142ms',
    uptimePercent: '99.998%',
    activeEngine: 'Mock Fallback Engine'
  });

  useEffect(() => {
    async function loadHealth() {
      try {
        const data = await api.getHealth();
        setHealthData({
          latency: data.latency,
          uptimePercent: data.uptimePercent,
          activeEngine: data.activeEngine
        });
      } catch (err) {
        console.warn('API health endpoint offline, running with fallback health metrics.');
      }
    }
    loadHealth();
  }, []);

  const runApiTest = async () => {
    setIsCalling(true);
    setApiResponse(null);

    let serverHealth: any = null;
    try {
      serverHealth = await api.getHealth();
    } catch (err) {
      console.warn('API test simulation offline, running local mock.');
    }

    setTimeout(() => {
      setApiResponse({
        status: 'success',
        timestamp: new Date().toISOString(),
        request_id: `req_${Math.random().toString(36).substring(2, 11)}`,
        system: serverHealth ? {
          engine: serverHealth.activeEngine,
          server_status: 'online',
          server_uptime: `${serverHealth.uptime.toFixed(0)}s`
        } : {
          engine: 'Local Simulation',
          server_status: 'offline'
        },
        data: {
          analyzed_material: materialId,
          mesh_grid_points: 248900,
          elasticity_coefficient: parseFloat((tension * 1.4).toFixed(3)),
          simulation_physics: physics,
          drape_vectors: {
            gravity_applied: gravity,
            fall_velocity_mps: (gravity * 0.45).toFixed(3),
            fold_frequency_hz: (1.2 / tension).toFixed(2),
            wrinkle_amplitude_mm: (8.4 * tension).toFixed(2)
          },
          rendering_metrics: {
            gpu_execution_ms: serverHealth ? 38 : 45,
            mesh_generation_ms: 12,
            vram_usage_mb: 412
          }
        }
      });
      setIsCalling(false);
    }, 900);
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="mb-24 lg:mb-40 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5724] animate-pulse"></span>
            <span className="font-mono text-xs text-[#b12e00] font-bold tracking-widest uppercase">
              System Online
            </span>
          </div>
          <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-gray-900 leading-[1.1]">
            Build the Future of <br />
            <span className="text-[#907067] italic font-light">Haute AI</span>.
          </h1>
          <p className="font-sans text-lg text-[#5b4039] max-w-xl leading-relaxed">
            Experience the synergy of precision engineering and luxury aesthetics. Deploy Vyom's advanced neural drape engines and fabric-aware vision APIs into your ecosystem.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={onRequestDemo}
              className="bg-[#b12e00] text-white px-8 py-4 rounded-lg font-mono text-xs font-bold tracking-widest uppercase flex items-center gap-2 hover:bg-[#ff5724] transition-all cursor-pointer shadow-md"
            >
              Get API Keys <Key size={14} />
            </button>
            <button
              onClick={() => onNavigate('about')}
              className="border border-[#907067] px-8 py-4 rounded-lg font-mono text-xs font-bold tracking-widest uppercase hover:bg-[#f7f3f1] text-[#1c1b1b] transition-all cursor-pointer"
            >
              Read Documentation
            </button>
          </div>
        </div>

        {/* Microprocessor and Fabric Image */}
        <div className="lg:col-span-5 relative group">
          <div className="absolute -inset-4 bg-[#ffb5a0]/20 rounded-[2rem] blur-3xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
          <img
            className="relative w-full rounded-2xl aspect-[4/3] object-cover border border-[rgba(10,17,32,0.08)] shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCcilRshz7gFGr0AwKZGRPFOGNtFyEE4QnpdOT1SHI_mcpJKQT9f_IicmDhnqD2WKLJ9XpqxZ-3hl8ffbnprtTqr8lkU3zZJDL3LgDrIebaKLUEAq9Vg8MgOgKv4Oi1BD7Qom-1wMgrvTC6-wwIINzq30tnMpqgslSJUEsoimkldkAqLeaE7VAuHvTPJRAQ9BT5uyp4YMJ6Nd5b8xi1SfejsTmB-5MoG0IzgZ6dSgzjW-W2ZAQKsvP2hwl8Grc4pzhexByPV-HUr1Lv"
            alt="Microprocessor integrated with luxurious velvet-orange fabric drape"
          />
        </div>
      </section>

      {/* Bento Grid: Resources & Live Testing Playground */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-24 lg:mb-40">
        
        {/* API Playground Card (Interactive REST API reference) */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-8 border border-[rgba(10,17,32,0.08)] shadow-sm flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Terminal className="text-[#b12e00]" size={16} />
              <span className="font-mono text-xs font-bold text-[#b12e00] tracking-wider uppercase">REST API REFERENCE & TESTER</span>
            </div>
            <h3 className="font-headline text-2xl font-bold mb-4">REST API Reference</h3>
            <p className="text-[#5b4039] text-sm mb-6 max-w-xl">
              Our unified endpoint for material analysis, generative drape, and size optimization. Adjust interactive parameters to simulate real-time JSON payloads.
            </p>

            {/* Interactive sliders for live API payload modeling */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-[#fdf8f6] rounded-xl mb-6 border border-[#e4beb4]">
              <div>
                <label className="block text-[10px] font-mono text-[#5b4039] font-bold uppercase tracking-wider mb-2">
                  Material ID
                </label>
                <select
                  value={materialId}
                  onChange={(e) => setMaterialId(e.target.value)}
                  className="w-full text-xs p-2 bg-white rounded border border-gray-200 outline-none focus:border-[#b12e00]"
                >
                  <option value="silk_charmeuse_042">silk_charmeuse_042</option>
                  <option value="cashmere_premium_101">cashmere_premium_101</option>
                  <option value="leather_ultra_088">leather_ultra_088</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#5b4039] font-bold uppercase tracking-wider mb-2">
                  Physics Engine
                </label>
                <select
                  value={physics}
                  onChange={(e) => setPhysics(e.target.value)}
                  className="w-full text-xs p-2 bg-white rounded border border-gray-200 outline-none focus:border-[#b12e00]"
                >
                  <option value="precision">precision</option>
                  <option value="realtime">realtime (60FPS)</option>
                  <option value="draft">draft mesh</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#5b4039] font-bold uppercase tracking-wider mb-2">
                  Gravity: {gravity}
                </label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.1"
                  value={gravity}
                  onChange={(e) => setGravity(parseFloat(e.target.value))}
                  className="w-full accent-[#b12e00]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#5b4039] font-bold uppercase tracking-wider mb-2">
                  Tension: {tension}
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={tension}
                  onChange={(e) => setTension(parseFloat(e.target.value))}
                  className="w-full accent-[#b12e00]"
                />
              </div>
            </div>
          </div>

          {/* Code block output */}
          <div className="bg-[#1c1b1b] rounded-lg p-6 font-mono text-xs text-[#ebe7e5] overflow-hidden">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                <span className="text-[#ff5724] ml-2 font-semibold">POST /v1/drape/analyze</span>
              </div>
              <button
                onClick={runApiTest}
                disabled={isCalling}
                className="bg-[#b12e00] hover:bg-[#ff5724] text-white px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
              >
                {isCalling ? 'Executing...' : 'Run Analysis'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-gray-500 block mb-2">// REQUEST HEADERS & BODY</span>
                <pre className="overflow-x-auto text-gray-300">
{`{
  "material_id": "${materialId}",
  "ai_params": {
    "physics": "${physics}",
    "gravity": ${gravity},
    "tension": ${tension}
  },
  "callback_url": "https://api.yourbrand.com/v1/webhook"
}`}
                </pre>
              </div>

              <div className="border-t md:border-t-0 md:border-l border-gray-800 pt-4 md:pt-0 md:pl-4">
                <span className="text-gray-500 block mb-2">// RESPONSE FROM SERVER</span>
                {isCalling ? (
                  <div className="h-24 flex items-center justify-center text-gray-400">
                    <span className="animate-pulse">Computing drape vectors...</span>
                  </div>
                ) : apiResponse ? (
                  <pre className="overflow-x-auto text-green-400 max-h-40 overflow-y-auto">
                    {JSON.stringify(apiResponse, null, 2)}
                  </pre>
                ) : (
                  <div className="h-24 flex items-center justify-center text-gray-500 italic">
                    Click "Run Analysis" to see live metrics output.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Vyom SDK Download Card */}
        <div className="lg:col-span-4 bg-[#ffdbd1] rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-6 border border-[#e4beb4]">
          <div className="w-16 h-16 rounded-full bg-[#ff5724]/10 flex items-center justify-center text-[#b12e00]">
            <Terminal size={32} />
          </div>
          <h3 className="font-headline text-2xl font-bold text-[#3b0900]">Vyom SDK 2.4</h3>
          <p className="text-sm text-gray-700 leading-relaxed max-w-xs">
            Download our ready-to-use computational modeling SDK libraries for Python, Node.js, and Swift.
          </p>
          <button
            onClick={onRequestDemo}
            className="w-full bg-[#b12e00] text-white py-4 rounded-lg font-mono text-xs font-bold tracking-widest uppercase hover:bg-[#ff5724] transition-all cursor-pointer shadow-md"
          >
            Download All SDKs
          </button>
        </div>

        {/* Shopify Integration Card */}
        <div className="lg:col-span-4 bg-white/70 backdrop-blur-md rounded-2xl p-8 border border-[rgba(10,17,32,0.08)] shadow-sm flex flex-col justify-between group hover:border-[#b12e00] transition-colors">
          <div className="flex flex-col gap-6">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-[#b12e00]">
              <Sparkles size={24} />
            </div>
            <h3 className="font-headline text-xl font-bold">Shopify Plus App</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Connect your brand store in seconds. Enable full inventory synchronization with AI-enhanced product visualizers.
            </p>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="mt-8 font-mono text-xs text-[#b12e00] font-bold tracking-widest uppercase flex items-center gap-2 hover:opacity-80 cursor-pointer text-left"
          >
            View App Details →
          </button>
        </div>

        {/* Status Health Card */}
        <div className="lg:col-span-8 bg-white/70 backdrop-blur-md rounded-2xl p-8 border border-[rgba(10,17,32,0.08)] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <h3 className="font-headline text-xl font-bold">System Health</h3>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-600">Global API Latency</span>
              <span className="font-mono text-sm text-[#b12e00] font-bold">{healthData.latency}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-600">Uptime Metric</span>
              <span className="font-mono text-sm text-[#b12e00] font-bold">{healthData.uptimePercent}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-600">Active Solver Model</span>
              <span className="font-mono text-xs text-gray-700 font-bold truncate max-w-[150px]" title={healthData.activeEngine}>
                {healthData.activeEngine}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-8">
            <h4 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold">Recent Updates</h4>
            <ul className="space-y-3.5">
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#b12e00] mt-2"></span>
                <span className="text-sm text-gray-600">Added complete support for WebGL 2.0 textures.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#b12e00] mt-2"></span>
                <span className="text-sm text-gray-600">Enhanced fabric elasticity mesh simulation engine v3.1.</span>
              </li>
            </ul>
          </div>
        </div>

      </section>

      {/* Technical Specs Section */}
      <section className="py-24 border-t border-[rgba(10,17,32,0.08)]">
        <div className="mb-16">
          <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-6">
            Built for scale. <br />
            Designed for <span className="italic font-light text-[#907067]">luxury</span>.
          </h2>
          <p className="font-sans text-lg text-gray-500 max-w-2xl leading-relaxed">
            Vyom AI infrastructure handles millions of concurrent requests during high-end global retail drop events, ensuring every client feels pristine luxury.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-4 p-6 bg-white/40 rounded-xl border border-gray-100">
            <div className="text-[#b12e00] mb-2">
              <Zap size={24} />
            </div>
            <h4 className="font-mono text-xs text-[#b12e00] uppercase tracking-widest font-bold">Global CDN</h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              Edge computing nodes in Paris, Milan, Tokyo, and NYC ensure sub-200ms visual drape generation for your shoppers worldwide.
            </p>
          </div>
          <div className="flex flex-col gap-4 p-6 bg-white/40 rounded-xl border border-gray-100">
            <div className="text-[#b12e00] mb-2">
              <ShieldCheck size={24} />
            </div>
            <h4 className="font-mono text-xs text-[#b12e00] uppercase tracking-widest font-bold">Enterprise Security</h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              SOC 2 Type II compliant pipelines. End-to-end TLS 1.3 encryption for all proprietary 3D patterns and customer measurements.
            </p>
          </div>
          <div className="flex flex-col gap-4 p-6 bg-white/40 rounded-xl border border-gray-100">
            <div className="text-[#b12e00] mb-2">
              <Server size={24} />
            </div>
            <h4 className="font-mono text-xs text-[#b12e00] uppercase tracking-widest font-bold">Webhook Architecture</h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              Real-time event-driven streaming architecture for checkouts, size recommendation alerts, and instant inventory syncs.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="mt-24 lg:mt-40 bg-white border border-[rgba(10,17,32,0.08)] rounded-2xl p-12 lg:p-24 text-center overflow-hidden relative shadow-sm">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#ffdbd1_0%,transparent_70%)] opacity-30 pointer-events-none"></div>
        <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-6">Ready to Integrate?</h2>
        <p className="font-sans text-base text-[#5b4039] max-w-xl mx-auto mb-10 leading-relaxed">
          Join 400+ progressive design houses building ultra-premium commerce experiences powered by the Vyom AI Framework.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
          <button
            onClick={onRequestDemo}
            className="bg-[#b12e00] text-white px-10 py-5 rounded-lg font-mono text-xs font-bold tracking-widest uppercase hover:bg-[#ff5724] shadow-md transition-all cursor-pointer"
          >
            Create Sandbox Account
          </button>
          <button
            onClick={onRequestDemo}
            className="border border-[#907067] px-10 py-5 rounded-lg font-mono text-xs font-bold tracking-widest uppercase hover:bg-gray-50 text-gray-800 transition-all cursor-pointer"
          >
            Talk to an Engineer
          </button>
        </div>
      </section>
    </div>
  );
}
