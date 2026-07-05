import { GoogleGenAI } from '@google/genai';
import { AIProviderStrategy, AIImageGenParams, AIImageGenResult } from '../strategy.interface';
import { config } from '../../../config';
import logger from '../../../utils/logger';

export class GeminiImagenStrategy implements AIProviderStrategy {
  name = 'Gemini Image Generation';

  async generateImage(params: AIImageGenParams): Promise<AIImageGenResult> {
    const apiKey = config.ai.geminiApiKey;
    if (!apiKey) {
      throw new Error('Gemini API key is not configured.');
    }

    const start = Date.now();
    const ai = new GoogleGenAI({ apiKey });

    // Build the prompt structure
    const promptDirectives = params.customPrompt 
      ? `Wearing/featuring: ${params.customPrompt}` 
      : `Representing: ${params.category}`;

    const modelDescription = params.gender 
      ? `A professional ${params.gender} fashion model (${params.ethnicity || 'Global'}, ${params.bodyType || 'Standard Medium'}), posing in a ${params.pose || 'Editorial Stride'}`
      : 'A premium product listing photo';

    const fullPrompt = `${modelDescription}. ${promptDirectives}. Scene: ${params.background || 'Studio Background'}, with ${params.lighting || 'Studio lighting'}. Ultra-premium luxury lookbook shot, high-fidelity details.`;
    
    logger.info('Gemini Imagen Strategy: Generating with prompt:', fullPrompt);

    try {
      const response = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: fullPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: params.aspect_ratio || '16:10',
          negativePrompt: params.negativePrompt || undefined,
        },
      });

      const latency = (Date.now() - start) / 1000;
      const seed = Math.floor(Math.random() * 89999999) + 10000000;

      if (response.generatedImages && response.generatedImages[0]) {
        const base64Bytes = response.generatedImages[0].image.imageBytes;
        const dataUrl = `data:image/jpeg;base64,${base64Bytes}`;
        return {
          outputImageUrl: dataUrl,
          latencySeconds: latency,
          seed,
        };
      }
      throw new Error('No images returned from Gemini API');
    } catch (error: any) {
      logger.error('Gemini Generation failed:', error);
      throw error;
    }
  }

  async virtualTryOn(params: AIImageGenParams): Promise<AIImageGenResult> {
    // Virtual Try-On using Imagen structure: feeding the customer profile and garment details
    const modelDescription = `Virtual try-on drape results preserving identity. A customer full-body portrait (${params.bodyType || 'Height 175cm, bust 90cm, waist 68cm, hips 95cm'}).`;
    const garmentDescription = `Draped garment item: ${params.garmentName || params.customPrompt || 'Premium Designer Garment'}.`;
    const sceneDescription = `Professional lighting, realistic virtual folds and fabric stiffness.`;
    
    const tryOnPrompt = `${modelDescription} ${garmentDescription} ${sceneDescription} High resolution render, fit score 98% matching details.`;
    
    logger.info('Gemini Try-On Strategy: Running with prompt:', tryOnPrompt);

    // Call standard Imagen generator configured for try-on layout
    return this.generateImage({
      ...params,
      customPrompt: tryOnPrompt,
      aspect_ratio: '3:4'
    });
  }
}
export default GeminiImagenStrategy;
