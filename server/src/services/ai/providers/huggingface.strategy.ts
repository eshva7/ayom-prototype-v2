import { AIProviderStrategy, AIImageGenParams, AIImageGenResult } from '../strategy.interface';
import { config } from '../../../config';
import logger from '../../../utils/logger';

export class HuggingFaceStrategy implements AIProviderStrategy {
  name = 'Hugging Face';

  // Default serverless model endpoint
  private modelEndpoint = 'stabilityai/stable-diffusion-xl-base-1.0';

  async generateImage(params: AIImageGenParams): Promise<AIImageGenResult> {
    const apiKey = config.ai.huggingFaceApiKey;
    if (!apiKey) {
      throw new Error('Hugging Face API key is not configured.');
    }

    const start = Date.now();
    const prompt = `${params.customPrompt || params.category}. Scene background: ${params.background || 'Studio'}, Lighting: ${params.lighting || 'Studio'}`;

    logger.info(`Hugging Face: Sending prompt to model endpoint [${this.modelEndpoint}]`);

    try {
      const response = await fetch(`https://api-inference.huggingface.co/models/${this.modelEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: params.negativePrompt ? { negative_prompt: params.negativePrompt } : undefined
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Hugging Face inference failed: ${response.status} - ${errorText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const dataUrl = `data:image/jpeg;base64,${buffer.toString('base64')}`;

      return {
        outputImageUrl: dataUrl,
        latencySeconds: (Date.now() - start) / 1000,
        seed: Math.floor(Math.random() * 8999999) + 1000000,
      };
    } catch (err: any) {
      logger.error('Hugging Face inference failed:', err);
      throw err;
    }
  }

  async virtualTryOn(params: AIImageGenParams): Promise<AIImageGenResult> {
    // For Hugging Face, standard Serverless Try-on models aren't directly available without custom setups.
    // We route this through standard SDXL generation with try-on prompt structures.
    const customTryOnPrompt = `Virtual try-on drape shot. A customer portrait model ${params.gender || 'model'} showing ${params.garmentName || 'clothing'} draped on body with realistic folds, fabric weave texture, clear face features.`;
    return this.generateImage({
      ...params,
      customPrompt: customTryOnPrompt
    });
  }
}
export default HuggingFaceStrategy;
