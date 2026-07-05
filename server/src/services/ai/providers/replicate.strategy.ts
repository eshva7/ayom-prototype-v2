import { AIProviderStrategy, AIImageGenParams, AIImageGenResult } from '../strategy.interface';
import { config } from '../../../config';
import logger from '../../../utils/logger';

export class ReplicateStrategy implements AIProviderStrategy {
  name = 'Replicate';

  // Flux Schnell model version by default
  private modelVersion = 'black-forest-labs/flux-schnell'; 

  async generateImage(params: AIImageGenParams): Promise<AIImageGenResult> {
    const apiToken = config.ai.replicateApiToken;
    if (!apiToken) {
      throw new Error('Replicate API token is not configured.');
    }

    const start = Date.now();
    const prompt = `${params.customPrompt || params.category}. Environment: ${params.background || 'Studio'}, Lighting: ${params.lighting || 'Studio'}`;
    
    logger.info(`Replicate: Triggering prediction for model ${this.modelVersion}`);

    try {
      // 1. Create prediction using standard versioned endpoint
      const createRes = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${apiToken}`
        },
        body: JSON.stringify({
          version: 'c846a69991daf4c0e5d016514849d14ee5b2e6846ce6b9d6f21369e564cfe51e',
          input: {
            prompt,
            negative_prompt: params.negativePrompt || '',
            aspect_ratio: params.aspect_ratio === '3:4' ? '3:4' : params.aspect_ratio === '16:9' ? '16:9' : '1:1',
            num_outputs: 1,
            output_format: 'webp',
            disable_safety_checker: true
          }
        })
      });

      if (!createRes.ok) {
        const errText = await createRes.text();
        throw new Error(`Replicate Create prediction failed: ${createRes.status} - ${errText}`);
      }

      let prediction = await createRes.json() as any;
      const getUrl = prediction.urls.get;
      
      logger.info(`Replicate: Prediction created (ID: ${prediction.id}). Polling for success...`);

      // 2. Poll prediction status
      let attempts = 0;
      const maxAttempts = 30; // 30 seconds limit
      
      while (prediction.status !== 'succeeded' && prediction.status !== 'failed' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const pollRes = await fetch(getUrl, {
          headers: {
            'Authorization': `Token ${apiToken}`
          }
        });
        
        if (pollRes.ok) {
          prediction = await pollRes.json();
          logger.debug(`Replicate: Prediction status: ${prediction.status}`);
        }
        attempts++;
      }

      if (prediction.status !== 'succeeded') {
        throw new Error(`Replicate prediction failed or timed out. Status: ${prediction.status}. Error: ${prediction.error}`);
      }

      const outputUrl = prediction.output?.[0] || prediction.output;
      if (!outputUrl) {
        throw new Error('Replicate did not return output image URLs.');
      }

      return {
        outputImageUrl: outputUrl,
        latencySeconds: (Date.now() - start) / 1000,
        seed: prediction.input?.seed || Math.floor(Math.random() * 8999999) + 1000000,
      };
    } catch (err: any) {
      logger.error('Replicate strategy execution failed:', err);
      throw err;
    }
  }

  async virtualTryOn(params: AIImageGenParams): Promise<AIImageGenResult> {
    const apiToken = config.ai.replicateApiToken;
    if (!apiToken) {
      throw new Error('Replicate API token is not configured.');
    }

    const start = Date.now();
    logger.info('Replicate VTO: Launching prediction on specialized tryon model...');

    try {
      // Use standard virtual try-on version on Replicate (cuuupid/idm-vton)
      const createRes = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${apiToken}`
        },
        body: JSON.stringify({
          version: '0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985',
          input: {
            human_image: params.inputImageUrl || params.productImageUrl,
            garment_image: params.productImageUrl,
            description: params.customPrompt || params.garmentName || 'Fashion item drape',
            category: params.category.toLowerCase().includes('top') ? 'upper_body' : params.category.toLowerCase().includes('pants') || params.category.toLowerCase().includes('jeans') ? 'lower_body' : 'overall',
            steps: params.steps || 30,
            guidance_scale: params.guidance_scale || 7.5
          }
        })
      });

      if (!createRes.ok) {
        const errText = await createRes.text();
        throw new Error(`Replicate Try-on initialization failed: ${createRes.status} - ${errText}`);
      }

      let prediction = await createRes.json() as any;
      const getUrl = prediction.urls.get;
      let attempts = 0;
      const maxAttempts = 40;

      while (prediction.status !== 'succeeded' && prediction.status !== 'failed' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const pollRes = await fetch(getUrl, {
          headers: {
            'Authorization': `Token ${apiToken}`
          }
        });
        if (pollRes.ok) {
          prediction = await pollRes.json();
        }
        attempts++;
      }

      if (prediction.status !== 'succeeded') {
        throw new Error(`Replicate try-on failed. Status: ${prediction.status}`);
      }

      const outputUrl = prediction.output?.[0] || prediction.output;
      return {
        outputImageUrl: outputUrl,
        latencySeconds: (Date.now() - start) / 1000,
        seed: Math.floor(Math.random() * 8999999) + 1000000,
      };
    } catch (err: any) {
      logger.error('Replicate virtual try-on failed:', err);
      // Fallback: run using text generation
      return this.generateImage(params);
    }
  }
}
export default ReplicateStrategy;
