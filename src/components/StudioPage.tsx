import React, { useState, useRef, ChangeEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Upload, Users, User, Clock, Check, Sliders, CheckCircle2, 
  RotateCcw, Trash2, Cpu, ArrowRight, Download, HelpCircle, 
  ShoppingBag, Shirt, Heart, RefreshCw, Eye, Tag
} from 'lucide-react';
import { api } from '../utils/api';

interface StudioPageProps {
  onRequestDemo: () => void;
}

interface GenerationRecord {
  id: string;
  type: 'B2B Catalog' | 'B2C Try-On';
  timestamp: string;
  inputName: string;
  inputThumb: string;
  outputImage: string;
  settings: string;
  metrics: {
    resolution: string;
    seed: number;
    latency: string;
    fitScore?: number;
  };
}

export default function StudioPage({ onRequestDemo }: StudioPageProps) {
  // Tabs within the Studio: 'b2b' | 'b2c' | 'workspace'
  const [studioTab, setStudioTab] = useState<'b2b' | 'b2c' | 'workspace'>('b2b');

  // Generation History State
  const [history, setHistory] = useState<GenerationRecord[]>([
    {
      id: 'gen-1',
      type: 'B2B Catalog',
      timestamp: 'Just now',
      inputName: 'Silk Slip Dress (Flatlay).jpg',
      inputThumb: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=150',
      outputImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
      settings: 'Parisian Balcony • Golden Hour • High Fashion Stride',
      metrics: { resolution: '8K UHD', seed: 48291038, latency: '1.42s' }
    },
    {
      id: 'gen-2',
      type: 'B2C Try-On',
      timestamp: '5 mins ago',
      inputName: 'Customer_Selfie_3D.png',
      inputThumb: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      outputImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
      settings: 'Silk Satin Slip Gown • Fitted Standard UK 8 • Height 178cm',
      metrics: { resolution: '4K Render', seed: 19482094, latency: '1.87s', fitScore: 98 }
    }
  ]);

  // Comparison State
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Workspace stats state
  const [workspaceStats, setWorkspaceStats] = useState({
    gpuLimitHours: 10000,
    gpuUsedHours: 4812,
    apiLimitCalls: 1000000,
    apiUsedCalls: 824192,
  });

  const mapToFrontendRecord = (dbRecord: any): GenerationRecord => {
    return {
      id: dbRecord.id,
      type: dbRecord.type === 'B2B_CATALOG' ? 'B2B Catalog' : 'B2C Try-On',
      timestamp: new Date(dbRecord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      inputName: dbRecord.type === 'B2B_CATALOG'
        ? dbRecord.settings.productName || 'Product Flatlay.png'
        : dbRecord.settings.garmentName || 'Customer Portrait.jpg',
      inputThumb: dbRecord.inputImageUrl,
      outputImage: dbRecord.outputImageUrl || '',
      settings: dbRecord.promptUsed || '',
      metrics: {
        resolution: dbRecord.metrics?.resolution || '8K UHD',
        seed: dbRecord.metrics?.seed || 12345678,
        latency: dbRecord.metrics?.latency || '1.5s',
        fitScore: dbRecord.metrics?.fitScore,
      }
    };
  };

  const handleLoadHistoryToPreview = (record: GenerationRecord) => {
    if (record.type === 'B2B Catalog') {
      setStudioTab('b2b');
      setB2bActivePreview(record.outputImage);
    } else {
      setStudioTab('b2c');
      setB2cActivePreview(record.outputImage);
    }
  };

  useEffect(() => {
    async function initWorkspace() {
      try {
        let token = localStorage.getItem('vyom_token');
        if (!token) {
          const auth = await api.login('admin@vyom.ai', 'admin123');
          token = auth.token;
        }
        
        const dbHistory = await api.getHistory();
        const mappedHistory = dbHistory.map(mapToFrontendRecord);
        setHistory(mappedHistory);

        // Preload active previews with the latest generated outputs from database history if they exist
        const latestB2b = mappedHistory.find(r => r.type === 'B2B Catalog');
        if (latestB2b && latestB2b.outputImage) {
          setB2bActivePreview(latestB2b.outputImage);
        }
        const latestB2c = mappedHistory.find(r => r.type === 'B2C Try-On');
        if (latestB2c && latestB2c.outputImage) {
          setB2cActivePreview(latestB2c.outputImage);
        }

        const stats = await api.getWorkspaceStats();
        setWorkspaceStats(stats);
      } catch (err) {
        console.warn('API connection failed, running in standalone client-mock mode:', err);
      }
    }
    initWorkspace();
  }, []);

  // ==========================================
  // B2B CORE STATE
  // ==========================================
  const [b2bCategory, setB2bCategory] = useState<'apparel' | 'shoes' | 'watches' | 'bags' | 'furniture' | 'electronics'>('apparel');
  const [b2bFrontFile, setB2bFrontFile] = useState<File | null>(null);
  const [b2bFrontUploaded, setB2bFrontUploaded] = useState<{ name: string; preview: string } | null>({
    name: 'Sample_Blazer_Front.jpg',
    preview: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=300'
  });
  const [b2bBackFile, setB2bBackFile] = useState<File | null>(null);
  const [b2bBackUploaded, setB2bBackUploaded] = useState<{ name: string; preview: string } | null>({
    name: 'Sample_Blazer_Back.jpg',
    preview: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=300'
  });
  const [b2bSideFile, setB2bSideFile] = useState<File | null>(null);
  const [b2bSideUploaded, setB2bSideUploaded] = useState<{ name: string; preview: string } | null>(null);
  const [b2bDetailFile, setB2bDetailFile] = useState<File | null>(null);
  const [b2bDetailUploaded, setB2bDetailUploaded] = useState<{ name: string; preview: string } | null>(null);
  const [b2bPose, setB2bPose] = useState('Standing');
  const [b2bBodyType, setB2bBodyType] = useState('Emma');
  const [b2bEnvironment, setB2bEnvironment] = useState('Studio White');
  const [b2bLighting, setB2bLighting] = useState('Studio');
  const [b2bCameraStyle, setB2bCameraStyle] = useState('Catalog');
  const [b2bCustomPrompt, setB2bCustomPrompt] = useState('');
  const [b2bIsGenerating, setB2bIsGenerating] = useState(false);
  const [b2bGenStatus, setB2bGenStatus] = useState('');
  const [b2bActivePreview, setB2bActivePreview] = useState('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800');

  const fileInputFrontB2B = useRef<HTMLInputElement>(null);
  const fileInputBackB2B = useRef<HTMLInputElement>(null);
  const fileInputSideB2B = useRef<HTMLInputElement>(null);
  const fileInputDetailB2B = useRef<HTMLInputElement>(null);

  // Preset products matching categories for quick uploader simulation
  const b2bProductPresets = {
    apparel: [
      { name: 'Oversized Silk Coat', thumb: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800' },
      { name: 'Cashmere Tweed Jacket', thumb: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&q=80&w=800' },
    ],
    shoes: [
      { name: 'Minimalist Leather Heel', thumb: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=800' },
      { name: 'Sculpted Canvas Sneaker', thumb: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800' },
    ],
    watches: [
      { name: 'Chronograph Rose Gold', thumb: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&q=80&w=800' },
      { name: 'Titanium Diver Watch', thumb: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800' },
    ],
    bags: [
      { name: 'Structured Suede Tote', thumb: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800' },
      { name: 'Monogram Clutch Bag', thumb: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=800' },
    ],
    furniture: [
      { name: 'Bouclé Lounge Chair', thumb: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800' },
      { name: 'Travertine Coffee Table', thumb: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800' },
    ],
    electronics: [
      { name: 'Sculptural Wooden Speaker', thumb: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=800' },
      { name: 'Minimalist Steel Turntable', thumb: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=150', main: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=800' },
    ]
  };

  const b2bEnvironments = [
    'Studio White',
    'Luxury Store',
    'Street',
    'Beach',
    'Cafe',
    'Office'
  ];

  const handleFrontUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setB2bFrontFile(file);
      setB2bFrontUploaded({ name: file.name, preview: URL.createObjectURL(file) });
    }
  };

  const handleBackUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setB2bBackFile(file);
      setB2bBackUploaded({ name: file.name, preview: URL.createObjectURL(file) });
    }
  };

  const handleSideUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setB2bSideFile(file);
      setB2bSideUploaded({ name: file.name, preview: URL.createObjectURL(file) });
    }
  };

  const handleDetailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setB2bDetailFile(file);
      setB2bDetailUploaded({ name: file.name, preview: URL.createObjectURL(file) });
    }
  };

  const selectB2bPreset = (preset: { name: string; thumb: string; main: string }) => {
    setB2bFrontFile(null);
    setB2bBackFile(null);
    setB2bSideFile(null);
    setB2bDetailFile(null);

    setB2bFrontUploaded({ name: preset.name + '_front.png', preview: preset.main });
    setB2bBackUploaded({ name: preset.name + '_back.png', preview: preset.main });
    setB2bSideUploaded(null);
    setB2bDetailUploaded(null);
  };

  const handleB2bGenerate = async () => {
    if (!b2bFrontUploaded) return;
    setB2bIsGenerating(true);

    const steps = [
      'Uploading product flatlay image views...',
      'Segmenting product geometry outlines...',
      'Synthesizing 3D lighting coordinate grids...',
      'Generating volumetric surface raymarching reflections...',
      'Mapping material weft shadows and occlusion indices...',
      'Rendering final high-precision virtual try-on catalog asset...'
    ];

    let currentStep = 0;
    setB2bGenStatus(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setB2bGenStatus(steps[currentStep]);
      } else {
        clearInterval(interval);
      }
    }, 350);

    try {
      let frontUrl = b2bFrontUploaded.preview;
      if (b2bFrontFile) {
        try {
          const uploadRes = await api.uploadFile(b2bFrontFile);
          frontUrl = uploadRes.url;
        } catch (err) {
          console.error('Failed to upload front product flatlay, using local preview URL:', err);
        }
      }

      let backUrl = '';
      if (b2bBackUploaded) {
        backUrl = b2bBackUploaded.preview;
        if (b2bBackFile) {
          try {
            const uploadRes = await api.uploadFile(b2bBackFile);
            backUrl = uploadRes.url;
          } catch (err) {
            console.error('Failed to upload back product flatlay, using local preview URL:', err);
          }
        }
      }

      let sideUrl = '';
      if (b2bSideUploaded) {
        sideUrl = b2bSideUploaded.preview;
        if (b2bSideFile) {
          try {
            const uploadRes = await api.uploadFile(b2bSideFile);
            sideUrl = uploadRes.url;
          } catch (err) {
            console.error('Failed to upload side product flatlay:', err);
          }
        }
      }

      let detailUrl = '';
      if (b2bDetailUploaded) {
        detailUrl = b2bDetailUploaded.preview;
        if (b2bDetailFile) {
          try {
            const uploadRes = await api.uploadFile(b2bDetailFile);
            detailUrl = uploadRes.url;
          } catch (err) {
            console.error('Failed to upload detail product image:', err);
          }
        }
      }

      const res = await api.generateB2b({
        category: b2bCategory,
        productName: b2bFrontUploaded.name,
        pose: b2bPose,
        bodyType: b2bBodyType,
        environment: b2bEnvironment,
        lighting: b2bLighting,
        prompt: b2bCustomPrompt,
        cameraStyle: b2bCameraStyle,
        frontViewUrl: frontUrl,
        backViewUrl: backUrl,
        sideViewUrl: sideUrl,
        detailViewUrl: detailUrl
      });

      if (res.status === 'FAILED' || !res.outputImageUrl) {
        throw new Error(res.error || 'Generation failed on AI engine.');
      }

      clearInterval(interval);
      setB2bIsGenerating(false);
      setB2bActivePreview(res.outputImageUrl);
      
      const newRec = mapToFrontendRecord(res);
      setHistory(prev => [newRec, ...prev]);

      const stats = await api.getWorkspaceStats();
      setWorkspaceStats(stats);
    } catch (err) {
      console.warn('API Generation failed, running client-side simulation:', err);
      clearInterval(interval);
      setTimeout(() => {
        setB2bIsGenerating(false);

        let resultImage = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=800'; // Default
        if (b2bCategory === 'shoes') {
          resultImage = 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800';
        } else if (b2bCategory === 'watches') {
          resultImage = 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800';
        } else if (b2bCategory === 'bags') {
          resultImage = 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800';
        } else if (b2bCategory === 'furniture') {
          resultImage = 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800';
        } else if (b2bCategory === 'electronics') {
          resultImage = 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=800';
        } else {
          if (b2bEnvironment === 'Neon Cyberpunk Tokyo Alley') {
            resultImage = 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800';
          } else if (b2bEnvironment === 'Minimalist Brutalist Gallery') {
            resultImage = 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=800';
          } else {
            resultImage = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800';
          }
        }

        setB2bActivePreview(resultImage);

        const newRecord: GenerationRecord = {
          id: `gen-${Date.now()}`,
          type: 'B2B Catalog',
          timestamp: 'Just now',
          inputName: b2bFrontUploaded.name,
          inputThumb: b2bFrontUploaded.preview,
          outputImage: resultImage,
          settings: `${b2bEnvironment} • ${b2bLighting} • Pose: ${b2bPose}`,
          metrics: {
            resolution: '8K UHD (7680 × 4320)',
            seed: Math.floor(Math.random() * 89999999) + 10000000,
            latency: '1.64s'
          }
        };

        setHistory(prev => [newRecord, ...prev]);
      }, 500);
    }
  };
  const [b2cRawFile, setB2cRawFile] = useState<File | null>(null);
  const [b2cUploadedFile, setB2cUploadedFile] = useState<{ name: string; preview: string } | null>({
    name: 'My_Portrait_Base.jpg',
    preview: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
  });
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('valerie');

  const b2cAvatars = [
    {
      id: 'valerie',
      name: 'Valerie (Haute Couture)',
      gender: 'female',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      main: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
    },
    {
      id: 'marcus',
      name: 'Marcus (Classic Sartorial)',
      gender: 'male',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
      main: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
    },
    {
      id: 'akira',
      name: 'Akira (Avant-Garde Chic)',
      gender: 'non-binary',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150',
      main: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300'
    }
  ];

  const selectAvatar = (avatar: { id: string; name: string; gender: string; image: string; main: string }) => {
    setSelectedAvatarId(avatar.id);
    setB2cRawFile(null);
    setB2cUploadedFile({
      name: avatar.name + '.jpg',
      preview: avatar.main
    });
    if (avatar.id === 'valerie') {
      setAvatarHeight(175);
      setAvatarBust(90);
      setAvatarWaist(68);
      setAvatarHips(95);
      setAvatarEthnicity('Global/Multicultural');
      setAvatarHair('Sleek Chignon');
    } else if (avatar.id === 'marcus') {
      setAvatarHeight(185);
      setAvatarBust(102);
      setAvatarWaist(82);
      setAvatarHips(98);
      setAvatarEthnicity('Global/Multicultural');
      setAvatarHair('Classic Taper');
    } else if (avatar.id === 'akira') {
      setAvatarHeight(170);
      setAvatarBust(86);
      setAvatarWaist(70);
      setAvatarHips(88);
      setAvatarEthnicity('East Asian');
      setAvatarHair('Messy Shag');
    }
  };
  const [avatarHeight, setAvatarHeight] = useState(175);
  const [avatarBust, setAvatarBust] = useState(90);
  const [avatarWaist, setAvatarWaist] = useState(68);
  const [avatarHips, setAvatarHips] = useState(95);
  const [avatarEthnicity, setAvatarEthnicity] = useState('Global/Multicultural');
  const [avatarHair, setAvatarHair] = useState('Sleek Chignon');

  // Try on Item Selection
  const [selectedGarmentCategory, setSelectedGarmentCategory] = useState<'tops' | 'bottoms' | 'full' | 'accessories'>('full');
  const [selectedTryOnItem, setSelectedTryOnItem] = useState('Silk Satin Slip Gown');
  const [isDraping, setIsDraping] = useState(false);
  const [drapeStatus, setDrapeStatus] = useState('');
  const [b2cActivePreview, setB2cActivePreview] = useState('https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800');

  const fileInputRefB2C = useRef<HTMLInputElement>(null);

  const tryOnItems = {
    tops: [
      { name: 'Heavy Silk Wrap Blouse', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&q=80&w=200' },
      { name: 'Cashmere Ribbed Knit Top', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=200' }
    ],
    bottoms: [
      { name: 'Asymmetrical Wool Trousers', image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200' },
      { name: 'Structured Linen Maxi Skirt', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=200' }
    ],
    full: [
      { name: 'Silk Satin Slip Gown', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=200' },
      { name: 'Structured Hourglass Blazer Suit', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=200' },
      { name: 'Velvet Evening Gown', image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200' }
    ],
    accessories: [
      { name: 'Bespoke Acetate Eyewear', image: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=200' },
      { name: 'Suede Buckle Shoulder Bag', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=200' }
    ]
  };

  const handleB2cUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setB2cRawFile(file);
      setSelectedAvatarId('custom');
      setB2cUploadedFile({
        name: file.name,
        preview: URL.createObjectURL(file)
      });
    }
  };

  const handleB2cTryOn = async () => {
    if (!b2cUploadedFile) return;
    setIsDraping(true);

    const steps = [
      'Uploading customer portrait photo...',
      'Extracting physical pose skeleton mesh...',
      'Adjusting 3D avatar measurements to custom parameters...',
      'Calculating fabric drape equations over limbs...',
      'Solving collision constraints & seam-line physics...',
      'Compositing neural light-field reflection maps...'
    ];

    let currentStep = 0;
    setDrapeStatus(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setDrapeStatus(steps[currentStep]);
      } else {
        clearInterval(interval);
      }
    }, 350);

    try {
      let customerUrl = b2cUploadedFile.preview;
      if (b2cRawFile) {
        try {
          const uploadRes = await api.uploadFile(b2cRawFile);
          customerUrl = uploadRes.url;
        } catch (err) {
          console.error('Failed to upload portrait, using default URL:', err);
        }
      }

      const activeGarment = tryOnItems[selectedGarmentCategory].find(item => item.name === selectedTryOnItem);
      const garmentImageUrl = activeGarment ? activeGarment.image : 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=200';

      const res = await api.generateB2c({
        customerImageUrl: customerUrl,
        customerImageName: b2cUploadedFile.name,
        height: avatarHeight,
        bust: avatarBust,
        waist: avatarWaist,
        hips: avatarHips,
        skinTone: avatarEthnicity,
        hairStyle: avatarHair,
        garmentName: selectedTryOnItem,
        garmentImageUrl: garmentImageUrl,
      });

      if (res.status === 'FAILED' || !res.outputImageUrl) {
        throw new Error(res.error || 'Try-on failed on AI engine.');
      }

      clearInterval(interval);
      setIsDraping(false);
      setB2cActivePreview(res.outputImageUrl);

      const newRec = mapToFrontendRecord(res);
      setHistory(prev => [newRec, ...prev]);

      const stats = await api.getWorkspaceStats();
      setWorkspaceStats(stats);
    } catch (err) {
      console.warn('API Try-On failed, running client-side simulation:', err);
      clearInterval(interval);
      setTimeout(() => {
        setIsDraping(false);

        let resultImage = 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'; // Gown
        if (selectedTryOnItem === 'Structured Hourglass Blazer Suit') {
          resultImage = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800';
        } else if (selectedTryOnItem === 'Velvet Evening Gown') {
          resultImage = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800';
        } else if (selectedTryOnItem === 'Heavy Silk Wrap Blouse') {
          resultImage = 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&q=80&w=800';
        } else if (selectedTryOnItem === 'Bespoke Acetate Eyewear') {
          resultImage = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800';
        }

        setB2cActivePreview(resultImage);

        const newRecord: GenerationRecord = {
          id: `gen-${Date.now()}`,
          type: 'B2C Try-On',
          timestamp: 'Just now',
          inputName: b2cUploadedFile.name,
          inputThumb: b2cUploadedFile.preview,
          outputImage: resultImage,
          settings: `${selectedTryOnItem} • Custom Avatar (${avatarHeight}cm, W: ${avatarWaist}cm, H: ${avatarHips}cm)`,
          metrics: {
            resolution: '4K Hyper-Precision',
            seed: Math.floor(Math.random() * 89999999) + 10000000,
            latency: '1.92s',
            fitScore: Math.floor(Math.random() * 6) + 94
          }
        };

        setHistory(prev => [newRecord, ...prev]);
      }, 500);
    }
  };

  // ==========================================
  // COMPARISON AND ACTION UTILITIES
  // ==========================================
  const toggleCompare = (id: string) => {
    setCompareIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : prev.length < 2 ? [...prev, id] : [prev[1], id]
    );
  };

  const getPreviewAspectClass = () => {
    if (studioTab === 'b2c') {
      return 'aspect-[3/4] max-h-[500px]';
    }
    if (studioTab === 'b2b') {
      if (b2bCategory === 'apparel') {
        return 'aspect-[3/4] max-h-[500px]';
      }
      if (['shoes', 'watches', 'bags', 'electronics', 'glasses', 'jewelry'].includes(b2bCategory)) {
        return 'aspect-square max-h-[450px]';
      }
      if (b2bCategory === 'furniture') {
        return 'aspect-[16/9] max-h-[400px]';
      }
    }
    return 'aspect-[16/10]';
  };

  const handleDownload = (imgUrl: string) => {
    // Elegant download simulation
    const link = document.createElement('a');
    link.href = imgUrl;
    link.target = '_blank';
    link.download = 'vyom_synthesized_commerce.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full">
      {/* Page Title & Subtitle */}
      <section className="mb-12 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ffdbd1] rounded-full text-[#b12e00] font-mono text-xs font-bold uppercase mb-6">
          <Sparkles size={12} className="animate-pulse" />
          Vyom Studio Suite
        </div>
        <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">
          Visual Commerce <span className="italic font-light text-[#907067]">Playground</span>.
        </h1>
        <p className="font-sans text-base text-gray-500 leading-relaxed">
          Test our enterprise visual synthesis models. Instantly switch between brand B2B campaign staging and personalized customer B2C try-on simulation modes.
        </p>

        {/* Global Tab Pill Bar */}
        <div className="flex justify-center mt-10">
          <div className="bg-[#f0e4e0] p-1.5 rounded-full flex gap-1.5 border border-gray-200">
            <button
              onClick={() => setStudioTab('b2b')}
              className={`px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                studioTab === 'b2b'
                  ? 'bg-[#b12e00] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              B2B Brand Campaign Lab
            </button>
            <button
              onClick={() => setStudioTab('b2c')}
              className={`px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                studioTab === 'b2c'
                  ? 'bg-[#b12e00] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              B2C Try-On & Avatar Lab
            </button>
            <button
              onClick={() => setStudioTab('workspace')}
              className={`px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                studioTab === 'workspace'
                  ? 'bg-[#b12e00] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Team & Compute Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Main Studio Viewport Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20">
        
        {/* LEFT COLUMN: ACTIVE INTERACTIVE CONTROL PANEL (Col Span 5) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[rgba(10,17,32,0.08)] shadow-sm overflow-hidden">
          
          {/* Panel Header */}
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <Sliders size={16} className="text-[#b12e00]" />
              <span className="font-mono text-xs font-bold text-gray-800 uppercase tracking-widest">
                {studioTab === 'b2b' ? 'B2B Creative Parameters' : studioTab === 'b2c' ? 'Custom Avatar Blueprint' : 'Workspace Management'}
              </span>
            </div>
            <span className="text-[10px] bg-red-50 text-[#b12e00] font-mono px-2 py-0.5 rounded font-bold">
              {studioTab === 'b2b' ? 'MODEL CLUSTER A' : studioTab === 'b2c' ? 'VTO INTEGRATOR' : 'API ISOLATE'}
            </span>
          </div>

          <div className="p-6 space-y-6">
            
            {/* ------------------------------------------------------------- */}
            {/* B2B BRAND CAMPAIGN CONTROLS */}
            {/* ------------------------------------------------------------- */}
            {studioTab === 'b2b' && (
              <div className="space-y-6">
                {/* Category Switch */}
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-2.5 font-bold">
                    1. Product Category
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['apparel', 'shoes', 'watches', 'bags', 'furniture', 'electronics'] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setB2bCategory(cat);
                          // Select first preset of this category automatically to ensure seamless uploader visual
                          const firstPreset = b2bProductPresets[cat][0];
                          if (firstPreset) {
                            setB2bFrontUploaded({ name: `${firstPreset.name}_front.png`, preview: firstPreset.main });
                            setB2bBackUploaded(null);
                            setB2bSideUploaded(null);
                            setB2bDetailUploaded(null);
                          }
                        }}
                        className={`py-2 px-1 text-[11px] font-medium rounded-lg border text-center transition-all capitalize cursor-pointer ${
                          b2bCategory === cat
                            ? 'border-[#b12e00] bg-[#fdf8f6] text-[#b12e00] font-semibold'
                            : 'border-gray-200 bg-white hover:border-gray-300 text-gray-600'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                        {/* Upload Section / Drag Preset */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider font-bold">
                      2. Upload Product Flatlays
                    </label>
                    <span className="text-[10px] text-[#b12e00] font-mono">Multiple views supported</span>
                  </div>

                  {/* Grid of multi-view uploader boxes */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {/* Front View Box */}
                    <div 
                      onClick={() => fileInputFrontB2B.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                        b2bFrontUploaded ? 'border-[#b12e00]/40 bg-[#fdf8f6]' : 'border-gray-200 hover:border-[#b12e00] bg-gray-50/30'
                      } relative group flex flex-col items-center justify-center min-h-[90px]`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputFrontB2B.current ? undefined : fileInputFrontB2B} 
                        onChange={handleFrontUpload}
                        className="hidden" 
                        accept="image/*"
                      />
                      {b2bFrontUploaded ? (
                        <>
                          <img src={b2bFrontUploaded.preview} className="w-8 h-8 object-cover rounded mb-1 border border-[#b12e00]/10" alt="" />
                          <p className="text-[9px] font-semibold text-[#b12e00] truncate max-w-full px-1">{b2bFrontUploaded.name}</p>
                          <p className="text-[7px] text-gray-400 font-mono font-bold">Front (Required)</p>
                        </>
                      ) : (
                        <>
                          <Upload size={14} className="text-gray-400 group-hover:text-[#b12e00] mb-1" />
                          <p className="text-[9px] font-bold text-gray-700">Front View</p>
                          <p className="text-[7px] text-gray-400">Required</p>
                        </>
                      )}
                    </div>

                    {/* Back View Box */}
                    <div 
                      onClick={() => fileInputBackB2B.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                        b2bBackUploaded ? 'border-[#b12e00]/40 bg-[#fdf8f6]' : 'border-gray-200 hover:border-[#b12e00] bg-gray-50/30'
                      } relative group flex flex-col items-center justify-center min-h-[90px]`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputBackB2B.current ? undefined : fileInputBackB2B} 
                        onChange={handleBackUpload}
                        className="hidden" 
                        accept="image/*"
                      />
                      {b2bBackUploaded ? (
                        <>
                          <img src={b2bBackUploaded.preview} className="w-8 h-8 object-cover rounded mb-1 border border-[#b12e00]/10" alt="" />
                          <p className="text-[9px] font-semibold text-[#b12e00] truncate max-w-full px-1">{b2bBackUploaded.name}</p>
                          <p className="text-[7px] text-gray-400 font-mono font-bold">Back (Required)</p>
                        </>
                      ) : (
                        <>
                          <Upload size={14} className="text-gray-400 group-hover:text-[#b12e00] mb-1" />
                          <p className="text-[9px] font-bold text-gray-700">Back View</p>
                          <p className="text-[7px] text-gray-400">Required</p>
                        </>
                      )}
                    </div>

                    {/* Side View Box (Optional) */}
                    <div 
                      onClick={() => fileInputSideB2B.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                        b2bSideUploaded ? 'border-[#b12e00]/40 bg-[#fdf8f6]' : 'border-gray-200 hover:border-[#b12e00] bg-gray-50/30'
                      } relative group flex flex-col items-center justify-center min-h-[90px]`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputSideB2B.current ? undefined : fileInputSideB2B} 
                        onChange={handleSideUpload}
                        className="hidden" 
                        accept="image/*"
                      />
                      {b2bSideUploaded ? (
                        <>
                          <img src={b2bSideUploaded.preview} className="w-8 h-8 object-cover rounded mb-1 border border-[#b12e00]/10" alt="" />
                          <p className="text-[9px] font-semibold text-[#b12e00] truncate max-w-full px-1">{b2bSideUploaded.name}</p>
                          <p className="text-[7px] text-gray-400 font-mono">Side (Optional)</p>
                        </>
                      ) : (
                        <>
                          <Upload size={14} className="text-gray-400 group-hover:text-[#b12e00] mb-1" />
                          <p className="text-[9px] font-bold text-gray-600">Side View</p>
                          <p className="text-[7px] text-gray-400">Optional</p>
                        </>
                      )}
                    </div>

                    {/* Detail View Box (Optional) */}
                    <div 
                      onClick={() => fileInputDetailB2B.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                        b2bDetailUploaded ? 'border-[#b12e00]/40 bg-[#fdf8f6]' : 'border-gray-200 hover:border-[#b12e00] bg-gray-50/30'
                      } relative group flex flex-col items-center justify-center min-h-[90px]`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputDetailB2B.current ? undefined : fileInputDetailB2B} 
                        onChange={handleDetailUpload}
                        className="hidden" 
                        accept="image/*"
                      />
                      {b2bDetailUploaded ? (
                        <>
                          <img src={b2bDetailUploaded.preview} className="w-8 h-8 object-cover rounded mb-1 border border-[#b12e00]/10" alt="" />
                          <p className="text-[9px] font-semibold text-[#b12e00] truncate max-w-full px-1">{b2bDetailUploaded.name}</p>
                          <p className="text-[7px] text-gray-400 font-mono">Detail (Optional)</p>
                        </>
                      ) : (
                        <>
                          <Upload size={14} className="text-gray-400 group-hover:text-[#b12e00] mb-1" />
                          <p className="text-[9px] font-bold text-gray-600">Details</p>
                          <p className="text-[7px] text-gray-400">Optional</p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Quick Select Preset Row */}
                  <div className="mt-3">
                    <span className="block text-[10px] font-mono text-gray-400 mb-1.5 font-bold uppercase">Or pick a sandbox catalog preset:</span>
                    <div className="flex gap-2">
                      {b2bProductPresets[b2bCategory].map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => selectB2bPreset(p)}
                          className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-all flex-1 bg-white cursor-pointer ${
                            b2bFrontUploaded?.name.startsWith(p.name) ? 'border-[#b12e00] bg-[#fdf8f6]' : 'border-gray-100'
                          }`}
                        >
                          <img src={p.thumb} className="w-8 h-8 object-cover rounded" alt="" />
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-semibold text-gray-800 truncate">{p.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Upload Status Clear Button */}
                  {(b2bFrontUploaded || b2bBackUploaded || b2bSideUploaded || b2bDetailUploaded) && (
                    <div className="mt-3 p-2 bg-green-50 border border-green-100 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 size={14} className="text-green-600 flex-shrink-0" />
                        <span className="text-[11px] text-green-800 font-medium truncate">
                          {b2bFrontUploaded ? 'Front loaded' : ''} {b2bBackUploaded ? '• Back loaded' : ''}
                        </span>
                      </div>
                      <button 
                        onClick={() => {
                          setB2bFrontUploaded(null);
                          setB2bBackUploaded(null);
                          setB2bSideUploaded(null);
                          setB2bDetailUploaded(null);
                          setB2bFrontFile(null);
                          setB2bBackFile(null);
                          setB2bSideFile(null);
                          setB2bDetailFile(null);
                        }}
                        className="text-gray-400 hover:text-red-500 cursor-pointer text-xs font-mono font-bold flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Clear All
                      </button>
                    </div>
                  )}
                </div>          </div>

                {/* Staging Parameters */}
                <div className="space-y-4 pt-2 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Scene Background */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1.5">
                        Scene Environment
                      </label>
                      <select
                        value={b2bEnvironment}
                        onChange={(e) => setB2bEnvironment(e.target.value)}
                        className="w-full p-2 bg-white text-xs rounded-lg border border-gray-200 outline-none focus:border-[#b12e00] font-medium"
                      >
                        {b2bEnvironments.map((env) => (
                          <option key={env} value={env}>{env}</option>
                        ))}
                      </select>
                    </div>

                     {/* Lighting Preset */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1.5">
                        Lighting Setting
                      </label>
                      <select
                        value={b2bLighting}
                        onChange={(e) => setB2bLighting(e.target.value)}
                        className="w-full p-2 bg-white text-xs rounded-lg border border-gray-200 outline-none focus:border-[#b12e00] font-medium"
                      >
                        <option>Studio</option>
                        <option>Golden Hour</option>
                        <option>Natural</option>
                        <option>Night</option>
                        <option>Editorial</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Pose Selector */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1.5">
                        AI Model Pose
                      </label>
                      <select
                        value={b2bPose}
                        onChange={(e) => setB2bPose(e.target.value)}
                        className="w-full p-2 bg-white text-xs rounded-lg border border-gray-200 outline-none focus:border-[#b12e00] font-medium"
                      >
                        <option>Standing</option>
                        <option>Walking</option>
                        <option>Running</option>
                        <option>Sitting</option>
                        <option>Side View</option>
                        <option>Back View</option>
                      </select>
                    </div>

                    {/* AI Model Character Selector */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1.5">
                        AI Model Character
                      </label>
                      <select
                        value={b2bBodyType}
                        onChange={(e) => setB2bBodyType(e.target.value)}
                        className="w-full p-2 bg-white text-xs rounded-lg border border-gray-200 outline-none focus:border-[#b12e00] font-medium"
                      >
                        <option>Emma</option>
                        <option>Sophia</option>
                        <option>Liam</option>
                        <option>Alex</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Camera Style */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1.5">
                        Camera Style
                      </label>
                      <select
                        value={b2bCameraStyle}
                        onChange={(e) => setB2bCameraStyle(e.target.value)}
                        className="w-full p-2 bg-white text-xs rounded-lg border border-gray-200 outline-none focus:border-[#b12e00] font-medium"
                      >
                        <option>35mm</option>
                        <option>85mm Portrait</option>
                        <option>Editorial</option>
                        <option>Lookbook</option>
                        <option>Catalog</option>
                      </select>
                    </div>
                  </div>

                  {/* Advanced Prompt Directives */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1.5">
                      Bespoke Artistic Prompt Directives
                    </label>
                    <input
                      type="text"
                      value={b2bCustomPrompt}
                      onChange={(e) => setB2bCustomPrompt(e.target.value)}
                      placeholder="e.g. Elegant velvet drapery details, hyper-realistic skin texture, 35mm lens..."
                      className="w-full p-2.5 bg-white text-xs rounded-lg border border-gray-200 outline-none focus:border-[#b12e00]"
                    />
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  onClick={handleB2bGenerate}
                  disabled={b2bIsGenerating || !b2bFrontUploaded}
                  className="w-full bg-[#b12e00] hover:bg-[#ff5724] text-white py-3.5 rounded-xl font-mono text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-40 transition-colors"
                >
                  <Sparkles size={13} /> {b2bIsGenerating ? 'Generating Catalog Scene...' : 'Synthesize Campaign Photo'}
                </button>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* B2C TRY-ON / PERSONALIZED AVATAR CONTROLS */}
            {/* ------------------------------------------------------------- */}
            {studioTab === 'b2c' && (
              <div className="space-y-6">
                {/* 3D Character Model Selector */}
                <div>
                  <span className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider font-bold mb-2">
                    1. Choose 3D Character Model / Person
                  </span>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {b2cAvatars.map((avatar) => {
                      const isActive = selectedAvatarId === avatar.id;
                      return (
                        <button
                          key={avatar.id}
                          onClick={() => selectAvatar(avatar)}
                          className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all bg-white cursor-pointer ${
                            isActive
                              ? 'border-[#b12e00] ring-2 ring-[#b12e00]/10'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <img
                            src={avatar.image}
                            className="w-10 h-10 rounded-full object-cover border border-gray-100 shadow-sm"
                            alt={avatar.name}
                          />
                          <div>
                            <p className="text-[10px] font-bold text-gray-800 leading-tight">
                              {avatar.id.charAt(0).toUpperCase() + avatar.id.slice(1)}
                            </p>
                            <p className="text-[8px] text-gray-400 font-mono capitalize">
                              {avatar.gender}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider font-bold">
                      Or Upload Custom Portrait Photo
                    </label>
                  </div>

                  {/* Avatar Upload Container */}
                  <div 
                    onClick={() => fileInputRefB2C.current?.click()}
                    className="border-2 border-dashed border-gray-200 hover:border-[#b12e00] rounded-xl p-4 text-center cursor-pointer transition-all bg-gray-50/50 group relative"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRefB2C.current ? undefined : fileInputRefB2C} 
                      onChange={handleB2cUpload}
                      className="hidden" 
                      accept="image/*"
                    />
                    <User size={20} className="mx-auto text-gray-400 group-hover:text-[#b12e00] mb-1.5 transition-colors" />
                    <p className="text-xs font-semibold text-gray-700">Upload portrait / full body photograph</p>
                    <p className="text-[10px] text-gray-400 mt-1">Our vision engine maps custom facial features onto 3D grids</p>
                  </div>

                  {/* Upload Status */}
                  {b2cUploadedFile && (
                    <div className="mt-3 p-2 bg-[#fdf8f6] border border-[#e4beb4] rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 size={14} className="text-[#b12e00]" />
                        <span className="text-[11px] text-[#b12e00] font-medium truncate">{b2cUploadedFile.name}</span>
                      </div>
                      <button 
                        onClick={() => setB2cUploadedFile(null)}
                        className="text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Avatar Grid Dimension Modifiers */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">
                    2. Adjust 3D Avatar Measurements
                  </span>

                  {/* Height Slider */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-700 mb-1">
                      <span>Height</span>
                      <span className="font-bold font-mono text-[#b12e00]">{avatarHeight} cm</span>
                    </div>
                    <input 
                      type="range" min="150" max="200" 
                      value={avatarHeight} 
                      onChange={(e) => setAvatarHeight(Number(e.target.value))}
                      className="w-full accent-[#b12e00]"
                    />
                  </div>

                  {/* Slider Grid */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <div className="flex justify-between text-[10px] text-gray-600 mb-0.5">
                        <span>Bust</span>
                        <span className="font-bold text-[#b12e00]">{avatarBust}cm</span>
                      </div>
                      <input 
                        type="range" min="70" max="120" 
                        value={avatarBust} 
                        onChange={(e) => setAvatarBust(Number(e.target.value))}
                        className="w-full accent-[#b12e00]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-gray-600 mb-0.5">
                        <span>Waist</span>
                        <span className="font-bold text-[#b12e00]">{avatarWaist}cm</span>
                      </div>
                      <input 
                        type="range" min="55" max="110" 
                        value={avatarWaist} 
                        onChange={(e) => setAvatarWaist(Number(e.target.value))}
                        className="w-full accent-[#b12e00]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-gray-600 mb-0.5">
                        <span>Hips</span>
                        <span className="font-bold text-[#b12e00]">{avatarHips}cm</span>
                      </div>
                      <input 
                        type="range" min="80" max="130" 
                        value={avatarHips} 
                        onChange={(e) => setAvatarHips(Number(e.target.value))}
                        className="w-full accent-[#b12e00]"
                      />
                    </div>
                  </div>

                  {/* Extra Profile Attributes */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1">Skin Tone Profile</label>
                      <select 
                        value={avatarEthnicity} 
                        onChange={(e) => setAvatarEthnicity(e.target.value)}
                        className="w-full p-2 bg-white text-xs border border-gray-200 rounded outline-none"
                      >
                        <option>Global/Multicultural</option>
                        <option>Warm Olive</option>
                        <option>Rich Melanin</option>
                        <option>Fair Porcelain</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono text-gray-400 uppercase tracking-widest font-bold mb-1">Hair Style preset</label>
                      <select 
                        value={avatarHair} 
                        onChange={(e) => setAvatarHair(e.target.value)}
                        className="w-full p-2 bg-white text-xs border border-gray-200 rounded outline-none"
                      >
                        <option>Sleek Chignon</option>
                        <option>Structured Bob</option>
                        <option>Natural Afro curls</option>
                        <option>Messy Parisian Bun</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Clothes catalog picker */}
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">
                    3. Select Fitting Catalog Item
                  </label>
                  <div className="flex gap-1.5 p-1 bg-gray-100 rounded-lg">
                    {(['full', 'tops', 'bottoms', 'accessories'] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedGarmentCategory(cat)}
                        className={`flex-1 py-1.5 text-[10px] font-bold uppercase font-mono rounded-md text-center transition-all cursor-pointer ${
                          selectedGarmentCategory === cat
                            ? 'bg-white text-[#b12e00] shadow-sm'
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Garment Grid */}
                  <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                    {tryOnItems[selectedGarmentCategory].map((item) => (
                      <button
                        key={item.name}
                        onClick={() => setSelectedTryOnItem(item.name)}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all bg-white cursor-pointer ${
                          selectedTryOnItem === item.name
                            ? 'border-[#b12e00] ring-2 ring-[#b12e00]/10 font-semibold'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <img src={item.image} className="w-8 h-8 object-cover rounded" alt="" />
                        <span className="text-[11px] text-gray-800 truncate flex-1 leading-tight">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={handleB2cTryOn}
                  disabled={isDraping || !b2cUploadedFile}
                  className="w-full bg-[#b12e00] hover:bg-[#ff5724] text-white py-3.5 rounded-xl font-mono text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-40 transition-colors"
                >
                  <Shirt size={14} /> {isDraping ? 'Simulating Perfect Drape...' : 'Run Avatar Fit Try-On'}
                </button>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* WORKSPACE & COMPUTE SYSTEM STATS */}
            {/* ------------------------------------------------------------- */}
            {studioTab === 'workspace' && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-headline font-bold text-lg mb-1">Vyom Team Workspace</h4>
                  <p className="text-gray-500 text-xs">Manage active projects, invite designers, and monitor GPU cloud cluster allocation.</p>
                </div>

                {/* Resource Meters */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-700">
                    <Cpu size={14} className="text-[#b12e00]" />
                    <span>GPU COMPUTE NODE USAGE</span>
                  </div>

                  {/* GPU Progress Meter */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1 text-gray-500">
                      <span>A100 Ten-Node Clusters</span>
                      <span className="font-bold text-gray-800">{workspaceStats.gpuUsedHours.toLocaleString()} / {workspaceStats.gpuLimitHours.toLocaleString()} hrs</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[#b12e00] to-[#ff5724] rounded-full" 
                        style={{ width: `${Math.min(100, (workspaceStats.gpuUsedHours / workspaceStats.gpuLimitHours) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* API credits */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1 text-gray-500">
                      <span>API Token Balance</span>
                      <span className="font-bold text-gray-800">{workspaceStats.apiUsedCalls.toLocaleString()} / {workspaceStats.apiLimitCalls.toLocaleString()} requests</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 rounded-full" 
                        style={{ width: `${Math.min(100, (workspaceStats.apiUsedCalls / workspaceStats.apiLimitCalls) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Team Roles Section */}
                <div className="space-y-3">
                  <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">Workspace Members</span>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2.5 bg-white border border-gray-100 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-700 font-mono">
                          VA
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-800">Valerie Arnault</p>
                          <p className="text-[10px] text-gray-400">Head of Haute Couture</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono bg-red-50 text-[#b12e00] px-2 py-0.5 rounded font-bold">Admin</span>
                    </div>

                    <div className="flex justify-between items-center p-2.5 bg-white border border-gray-100 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-700 font-mono">
                          MS
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-800">Marc Simonson</p>
                          <p className="text-[10px] text-gray-400">Lead Campaign Designer</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">Designer</span>
                    </div>
                  </div>
                </div>

                {/* Project Folders */}
                <div className="space-y-3">
                  <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">Project Collections</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-white border border-gray-200 rounded-xl hover:border-[#b12e00] transition-colors cursor-pointer text-left">
                      <h5 className="text-xs font-bold text-gray-800">Spring/Summer 26</h5>
                      <p className="text-[10px] text-gray-400 mt-1">42 generated assets • SS26</p>
                    </div>
                    <div className="p-3 bg-white border border-gray-200 rounded-xl hover:border-[#b12e00] transition-colors cursor-pointer text-left">
                      <h5 className="text-xs font-bold text-gray-800">B2C Try-On Live Portal</h5>
                      <p className="text-[10px] text-gray-400 mt-1">Active Shopify Integration</p>
                    </div>
                  </div>
                </div>

                {/* Add member CTA */}
                <button
                  onClick={onRequestDemo}
                  className="w-full bg-[#fdf8f6] hover:bg-[#ffdbd1] text-[#b12e00] border border-[#e4beb4] py-3 rounded-xl font-mono text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
                >
                  Configure Enterprise Node Sinks →
                </button>
              </div>
            )}

          </div>
        </div>

        {/* RIGHT COLUMN: GENERATIVE HIGH-FIDELITY RENDER PORT (Col Span 7) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[rgba(10,17,32,0.08)] shadow-sm p-6 flex flex-col justify-between min-h-[520px] relative overflow-hidden">
          
          {/* Active Generation Loading State overlay */}
          <AnimatePresence>
            {(b2bIsGenerating || isDraping) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center z-10"
              >
                <div className="relative w-16 h-16 mb-4">
                  {/* Rotating double-ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-[#ffdbd1] border-t-[#b12e00] animate-spin"></div>
                  <div className="absolute inset-2 rounded-full border-4 border-dashed border-gray-200 border-b-[#ff5724] animate-spin-slow"></div>
                </div>
                
                {/* Simulated dynamic vision engine logger */}
                <div className="p-4 bg-gray-900 text-left font-mono text-[10px] rounded-lg max-w-sm w-full space-y-1 shadow-inner text-gray-300">
                  <div className="text-green-500 font-bold">&gt; VYOM_VISION_CORE ONLINE</div>
                  <div className="text-yellow-500">&gt; Loading tensor parameters...</div>
                  <div className="text-blue-400 animate-pulse font-semibold">&gt; {b2bIsGenerating ? b2bGenStatus : drapeStatus}</div>
                  <div className="text-gray-500">&gt; Allocating GPU node clustering... [OK]</div>
                </div>
                <span className="text-[10px] text-gray-400 mt-3 block animate-pulse">Relighting active coordinate meshes...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Normal Display State */}
          <div className="space-y-4">
            
            {/* Display Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-gray-400 uppercase tracking-widest">ACTIVE PREVIEW PORT</span>
                <span className="bg-green-50 text-green-700 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">READY</span>
              </div>
              <span className="text-[10px] font-mono text-gray-400">
                Mode: {studioTab === 'b2b' ? 'B2B Catalog Synthesis' : studioTab === 'b2c' ? 'B2C Try-On Fitting' : 'Workspace Statistics'}
              </span>
            </div>

            {/* Render Canvas Image block */}
            {studioTab !== 'workspace' ? (
              <>
                <div className={`relative ${getPreviewAspectClass()} bg-[#0c0c0e] rounded-xl overflow-hidden group border border-gray-800 shadow-2xl transition-all duration-300 mx-auto flex items-center justify-center`}>
                  <img
                    src={studioTab === 'b2b' ? b2bActivePreview : b2cActivePreview}
                    className="w-full h-full object-contain transition-transform duration-700"
                    alt="Vyom active synthesis render output"
                  />
                  
                  {/* Render watermark overlay */}
                  <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded font-mono text-[9px] text-white tracking-widest uppercase">
                    VYOM NEURAL ENGINE • COMPUTE A100
                  </div>

                  {/* Actions bottom-right overlay */}
                  <div className="absolute bottom-3 right-3 z-10">
                    <button
                      onClick={() => handleDownload(studioTab === 'b2b' ? b2bActivePreview : b2cActivePreview)}
                      className="p-2.5 bg-black/75 hover:bg-[#b12e00] hover:text-white rounded-lg text-white transition-colors shadow-lg cursor-pointer border border-white/15 backdrop-blur-sm"
                      title="Download Rendered Image"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                </div>

                {/* Render Canvas Details Info block under the picture */}
                <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-xl font-mono text-[10px] text-gray-600 grid grid-cols-1 md:grid-cols-3 gap-3">
                  {studioTab === 'b2b' ? (
                    <>
                      <div className="truncate"><span className="text-gray-400 uppercase text-[9px] block mb-0.5 font-bold tracking-wider">Input File</span> {b2bFrontUploaded?.name || 'Standard_Template.png'}</div>
                      <div><span className="text-gray-400 uppercase text-[9px] block mb-0.5 font-bold tracking-wider">Atmosphere / Lighting</span> {b2bLighting}</div>
                      <div className="truncate"><span className="text-gray-400 uppercase text-[9px] block mb-0.5 font-bold tracking-wider">Staging / Pose</span> {b2bEnvironment} • {b2bPose}</div>
                    </>
                  ) : (
                    <>
                      <div className="truncate"><span className="text-gray-400 uppercase text-[9px] block mb-0.5 font-bold tracking-wider">Avatar Dimensions</span> {avatarHeight}cm Height (Hips: {avatarHips}cm)</div>
                      <div className="truncate"><span className="text-gray-400 uppercase text-[9px] block mb-0.5 font-bold tracking-wider">Active Garment</span> {selectedTryOnItem}</div>
                      <div className="truncate"><span className="text-gray-400 uppercase text-[9px] block mb-0.5 font-bold tracking-wider">Skin & Hair Profile</span> {avatarEthnicity} • {avatarHair}</div>
                    </>
                  )}
                </div>
              </>
            ) : (
              /* If tab is workspace, display a magnificent bento system panel */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
                <div className="p-4 bg-orange-50/40 rounded-xl border border-[#ffdbd1] space-y-2">
                  <span className="font-mono text-[9px] text-[#b12e00] font-bold uppercase tracking-widest">CLOUD SYNCHRONIZATION</span>
                  <h4 className="font-headline font-bold text-base">Shopify & WooCommerce</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Connecting Vyom to your ecommerce CMS triggers a real-time Virtual Try-On button directly on product pages. Updates inventory specs instantly.
                  </p>
                  <div className="text-[11px] font-mono text-green-700 flex items-center gap-1.5 pt-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span>
                    Webhooks listening on port 3000
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                  <span className="font-mono text-[9px] text-gray-400 uppercase tracking-widest">GPU ISOLATES</span>
                  <h4 className="font-headline font-bold text-base">Dublin (EU-West) Node</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Active rendering cluster routing fabric physics. Dedicated multi-tenant clusters keep rendering latencies below 1.5 seconds.
                  </p>
                  <div className="text-[11px] font-mono text-gray-500 flex items-center gap-1.5 pt-1">
                    Latency: 1.48s avg • Ping: 14ms
                  </div>
                </div>
              </div>
            )}

            {/* Under Display Metrics Block */}
            {studioTab !== 'workspace' && (
              <div className="pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">RESOLUTION CAP</span>
                  <span className="text-xs font-semibold font-mono text-gray-700">8K UHD (7680p)</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">RENDER SEED</span>
                  <span className="text-xs font-semibold font-mono text-gray-700">74829103</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">EST. DRAPE TIME</span>
                  <span className="text-xs font-semibold font-mono text-gray-700">1.48 seconds</span>
                </div>
                <div>
                  <span className="block text-[8px] font-mono text-gray-400 uppercase tracking-widest">FIT FITMENT SCORE</span>
                  <span className="text-xs font-semibold font-mono text-green-600">98.2% (Optimal)</span>
                </div>
              </div>
            )}

          </div>

          {/* Customer Call to action section inside preview */}
          <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#ffdbd1] flex items-center justify-center text-[#b12e00]">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h5 className="font-sans font-bold text-xs text-gray-900">Want to run custom garment models?</h5>
                <p className="text-[10px] text-gray-400">Provision your own GPU cloud servers with custom fine-tuned weights.</p>
              </div>
            </div>

            <button
              onClick={onRequestDemo}
              className="bg-[#b12e00] hover:bg-[#ff5724] text-white py-2 px-4 rounded-lg font-mono text-[10px] font-bold tracking-widest uppercase transition-colors cursor-pointer"
            >
              Enterprise Setup
            </button>
          </div>

        </div>

      </div>

      {/* LOWER SECTION: ACTIVE SESSION GENERATION HISTORY (Col Span 12) */}
      <section className="mb-24 p-8 bg-white rounded-3xl border border-[rgba(10,17,32,0.08)] shadow-sm">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-[#b12e00]" />
              <h3 className="font-headline text-xl font-bold text-gray-900">Active Session Workspace History</h3>
            </div>
            <p className="text-gray-400 text-xs mt-1">Keep track of your generated assets during this playground session. Select up to 2 for direct side-by-side comparison.</p>
          </div>

          <div className="flex items-center gap-3">
            {compareIds.length > 0 && (
              <button
                onClick={() => setShowCompareModal(true)}
                className="bg-[#b12e00] text-white px-4 py-2 rounded-lg font-mono text-[10px] font-bold tracking-widest uppercase hover:bg-[#ff5724] transition-colors cursor-pointer"
              >
                Compare Selected ({compareIds.length})
              </button>
            )}
            <span className="font-mono text-xs text-gray-400">{history.length} assets active</span>
          </div>
        </div>

        {/* List of generation items */}
        {history.length > 0 ? (
          <div className="space-y-3">
            {history.map((record) => {
              const isSelectedForCompare = compareIds.includes(record.id);
              return (
                <div 
                  key={record.id}
                  onClick={() => handleLoadHistoryToPreview(record)}
                  className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row items-center justify-between gap-4 cursor-pointer hover:shadow-sm ${
                    isSelectedForCompare ? 'border-[#b12e00] bg-[#fdf8f6]' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                  }`}
                  title="Click to view in Active Preview Port"
                >
                  {/* Left block: Thumbnails & Names */}
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    {/* Input Flatlay / selfie */}
                    <div className="relative">
                      <img src={record.inputThumb} className="w-12 h-12 object-cover rounded-lg border border-gray-200 shadow-inner" alt="" />
                      <span className="absolute -bottom-1 -right-1 bg-gray-800 text-white text-[7px] font-mono px-1 rounded">IN</span>
                    </div>

                    <div className="text-gray-400 text-xs font-mono select-none">→</div>

                    {/* Output Render */}
                    <div className="relative">
                      <img src={record.outputImage} className="w-12 h-12 object-cover rounded-lg border border-gray-200 shadow-sm" alt="" />
                      <span className="absolute -bottom-1 -right-1 bg-[#b12e00] text-white text-[7px] font-mono px-1 rounded">OUT</span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                          record.type === 'B2B Catalog' ? 'bg-[#ffdbd1] text-[#b12e00]' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {record.type}
                        </span>
                        <span className="text-xs font-bold text-gray-800 truncate">{record.inputName}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5 font-medium">{record.settings}</p>
                    </div>
                  </div>

                  {/* Mid block: Render seeds & parameters */}
                  <div className="hidden md:flex items-center gap-8 text-[11px] font-mono text-gray-500">
                    <div>
                      <span className="block text-[8px] uppercase text-gray-400">RESOLUTION</span>
                      <span className="text-gray-700 font-semibold">{record.metrics.resolution}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] uppercase text-gray-400">RENDER SEED</span>
                      <span className="text-gray-700">{record.metrics.seed}</span>
                    </div>
                    {record.metrics.fitScore && (
                      <div>
                        <span className="block text-[8px] uppercase text-gray-400">FITMENT ACCURACY</span>
                        <span className="text-green-600 font-bold">{record.metrics.fitScore}%</span>
                      </div>
                    )}
                    <div>
                      <span className="block text-[8px] uppercase text-gray-400">LATENCY</span>
                      <span className="text-gray-700">{record.metrics.latency}</span>
                    </div>
                  </div>

                  {/* Right block: Action triggers */}
                  <div className="flex items-center gap-2.5 w-full md:w-auto justify-end border-t md:border-none pt-2 md:pt-0">
                    {/* Compare Checkbox */}
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleCompare(record.id); }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                        isSelectedForCompare
                          ? 'bg-[#b12e00] text-white border-[#b12e00]'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
                      }`}
                    >
                      <Check size={10} /> {isSelectedForCompare ? 'Compare Selected' : 'Compare'}
                    </button>

                    {/* Download */}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDownload(record.outputImage); }}
                      className="p-2 border border-gray-200 hover:border-[#b12e00] hover:text-[#b12e00] rounded-lg text-gray-500 bg-white cursor-pointer transition-colors"
                      title="Download Rendered Image"
                    >
                      <Download size={13} />
                    </button>

                    {/* Delete session item */}
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          await api.deleteGeneration(record.id);
                        } catch (err) {
                          console.warn('API delete failed, running client-side:', err);
                        }
                        setHistory(prev => prev.filter(p => p.id !== record.id));
                      }}
                      className="p-2 border border-gray-200 hover:border-red-500 hover:text-red-500 rounded-lg text-gray-400 bg-white cursor-pointer transition-colors"
                      title="Delete from list"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-xs text-gray-400 italic">No assets generated during this session yet. Adjust parameters above and trigger render to populate.</p>
          </div>
        )}

      </section>

      {/* DIRECT SIDE BY SIDE COMPARISON LIGHTBOX OVERLAY */}
      <AnimatePresence>
        {showCompareModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-5xl w-full border border-white/10 shadow-2xl relative"
            >
              {/* Close comparison */}
              <button 
                onClick={() => setShowCompareModal(false)}
                className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 font-mono text-xs font-bold border border-gray-200 rounded-lg px-2.5 py-1 cursor-pointer"
              >
                Close Comparison [Esc]
              </button>

              <div className="mb-6">
                <span className="font-mono text-xs text-[#b12e00] font-bold tracking-widest uppercase">SIDE-BY-SIDE ANALYZER</span>
                <h3 className="font-headline text-2xl font-bold mt-1 text-gray-900">Compare High-Fidelity Renders</h3>
                <p className="text-xs text-gray-400">Analyze differences in light bounce coordinate matrices and mesh tension draping coefficients.</p>
              </div>

              {/* Compare Image Box side-by-side */}
              <div className="grid grid-cols-2 gap-6">
                {compareIds.map((id) => {
                  const record = history.find(r => r.id === id);
                  if (!record) return null;
                  return (
                    <div key={record.id} className="space-y-4">
                      <div className="aspect-[16/10] bg-gray-50 rounded-xl overflow-hidden relative border border-gray-200">
                        <img src={record.outputImage} className="w-full h-full object-cover" alt="" />
                        <div className="absolute bottom-3 left-3 bg-black/80 p-2.5 rounded text-[10px] text-white font-mono leading-tight">
                          <p className="font-bold text-[#ffdbd1]">{record.type}</p>
                          <p className="text-gray-400 truncate mt-1">{record.inputName}</p>
                        </div>
                      </div>

                      {/* Technical specifications table for comparison */}
                      <table className="w-full text-left font-mono text-[11px] text-gray-600 border-collapse">
                        <tbody>
                          <tr className="border-b border-gray-100 py-1.5 block">
                            <td className="text-gray-400 font-medium">Resolution Preset:</td>
                            <td className="text-gray-900 font-bold text-right w-1/2">{record.metrics.resolution}</td>
                          </tr>
                          <tr className="border-b border-gray-100 py-1.5 block">
                            <td className="text-gray-400 font-medium">Generation Seed:</td>
                            <td className="text-gray-900 text-right w-1/2">{record.metrics.seed}</td>
                          </tr>
                          <tr className="border-b border-gray-100 py-1.5 block">
                            <td className="text-gray-400 font-medium">Solve Speed (Latency):</td>
                            <td className="text-gray-900 text-right w-1/2">{record.metrics.latency}</td>
                          </tr>
                          {record.metrics.fitScore && (
                            <tr className="border-b border-gray-100 py-1.5 block">
                              <td className="text-gray-400 font-medium">Mesh Accuracy:</td>
                              <td className="text-green-600 font-bold text-right w-1/2">{record.metrics.fitScore}%</td>
                            </tr>
                          )}
                          <tr className="py-1.5 block">
                            <td className="text-gray-400 font-medium">Creative Presets:</td>
                            <td className="text-gray-900 text-right w-1/2 truncate">{record.settings}</td>
                          </tr>
                        </tbody>
                      </table>

                      {/* Individual download button */}
                      <button
                        onClick={() => handleDownload(record.outputImage)}
                        className="w-full bg-[#fdf8f6] hover:bg-[#ffdbd1] text-[#b12e00] border border-[#e4beb4] font-mono text-[10px] font-bold py-2.5 rounded-lg uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Download size={11} /> Download Asset
                      </button>
                    </div>
                  );
                })}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
