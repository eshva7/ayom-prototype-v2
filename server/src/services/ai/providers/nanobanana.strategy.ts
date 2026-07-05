import { AIProviderStrategy, AIImageGenParams, AIImageGenResult } from '../strategy.interface';
import { config } from '../../../config';
import logger from '../../../utils/logger';

export class NanoBananaStrategy implements AIProviderStrategy {
  name = 'Nano Banana';

  async generateImage(params: AIImageGenParams): Promise<AIImageGenResult> {
    const apiKey = config.ai.nanoBananaApiKey;
    if (!apiKey) {
      throw new Error('Nano Banana API key is not configured.');
    }

    const start = Date.now();
    logger.info('Nano Banana: Launching generation with parameters:', params);

    try {
      const response = await fetch('https://api.nanobanana.ai/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          prompt: `${params.customPrompt || params.category}. Background: ${params.background || 'Studio'}, Lighting: ${params.lighting || 'Studio'}`,
          n: 1,
          size: params.resolution === '8K UHD' ? '2048x2048' : '1024x1024',
          response_format: 'url',
          user_metadata: {
            pose: params.pose,
            bodyType: params.bodyType,
            gender: params.gender
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Nano Banana API error: ${response.status} - ${errorText}`);
      }

      const resBody = await response.json() as any;
      const imageUrl = resBody.data?.[0]?.url || resBody.url;
      if (!imageUrl) {
        throw new Error('Invalid response structure from Nano Banana API.');
      }

      return {
        outputImageUrl: imageUrl,
        latencySeconds: (Date.now() - start) / 1000,
        seed: resBody.seed || Math.floor(Math.random() * 8999999) + 1000000,
      };
    } catch (err: any) {
      logger.error('Nano Banana image generation failed:', err);
      throw err;
    }
  }

  async virtualTryOn(params: AIImageGenParams): Promise<AIImageGenResult> {
    const apiKey = config.ai.nanoBananaApiKey;
    if (!apiKey) {
      throw new Error('Nano Banana API key is not configured.');
    }

    const start = Date.now();
    logger.info('Nano Banana VTO: Launching virtual try-on drape...');

    try {
      // Nano Banana specific VTO request payload structure
      const response = await fetch('https://api.nanobanana.ai/v1/images/tryon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model_image_url: params.inputImageUrl || params.productImageUrl,
          garment_image_url: params.productImageUrl,
          garment_category: params.category,
          avatar_measurements: params.avatarMeasurements,
          skin_tone: params.skinTone,
          hair_style: params.hairStyle
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Nano Banana VTO HTTP error: ${response.status} - ${errorText}`);
      }

      const resBody = await response.json() as any;
      return {
        outputImageUrl: resBody.output_image_url || resBody.url,
        latencySeconds: (Date.now() - start) / 1000,
        seed: resBody.seed || Math.floor(Math.random() * 8999999) + 1000000,
      };
    } catch (err: any) {
      logger.error('Nano Banana virtual try-on failed:', err);
      throw err;
    }
  }
}
export default NanoBananaStrategy;
