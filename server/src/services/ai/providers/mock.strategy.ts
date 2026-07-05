import { AIProviderStrategy, AIImageGenParams, AIImageGenResult } from '../strategy.interface';
import logger from '../../../utils/logger';

export class MockFallbackStrategy implements AIProviderStrategy {
  name = 'Mock Fallback Engine';

  async generateImage(params: AIImageGenParams): Promise<AIImageGenResult> {
    const start = Date.now();
    
    // Simulate natural AI inference latency
    await new Promise((resolve) => setTimeout(resolve, 1500)); 

    let outputImageUrl = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800'; // Default Gown

    const bg = params.background?.toLowerCase() || '';
    const cat = params.category.toLowerCase();

    if (cat.includes('shoe')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800';
    } else if (cat.includes('watch')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800';
    } else if (cat.includes('bag')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800';
    } else if (cat.includes('chair') || cat.includes('furniture')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800';
    } else if (cat.includes('speaker') || cat.includes('electronic')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=800';
    } else {
      // Apparel matches environment
      if (bg.includes('tokyo') || bg.includes('cyberpunk')) {
        outputImageUrl = 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800';
      } else if (bg.includes('gallery') || bg.includes('brutalist') || bg.includes('exhibition')) {
        outputImageUrl = 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=800';
      } else if (bg.includes('amalfi') || bg.includes('cliffs')) {
        outputImageUrl = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=800';
      }
    }

    logger.info(`Mock AI Strategy: Generated catalog image for category [${params.category}]`);

    return {
      outputImageUrl,
      latencySeconds: (Date.now() - start) / 1000,
      seed: Math.floor(Math.random() * 89999999) + 10000000,
    };
  }

  async virtualTryOn(params: AIImageGenParams): Promise<AIImageGenResult> {
    const start = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 1500));

    let outputImageUrl = 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'; // Silk gown

    const item = (params.garmentName || params.customPrompt || '').toLowerCase();
    if (item.includes('blazer') || item.includes('suit') || item.includes('jacket')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800';
    } else if (item.includes('knit') || item.includes('trench') || item.includes('coat')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&q=80&w=800';
    } else if (item.includes('eyewear') || item.includes('glasses')) {
      outputImageUrl = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800';
    }

    logger.info(`Mock AI Strategy: Generated try-on image for garment [${params.garmentName}]`);

    return {
      outputImageUrl,
      latencySeconds: (Date.now() - start) / 1000,
      seed: Math.floor(Math.random() * 89999999) + 10000000,
    };
  }
}
export default MockFallbackStrategy;
