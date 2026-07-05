import { AIProviderStrategy, AIImageGenParams, AIImageGenResult } from './strategy.interface';
import { GeminiImagenStrategy } from './providers/gemini.strategy';
import { NanoBananaStrategy } from './providers/nanobanana.strategy';
import { ReplicateStrategy } from './providers/replicate.strategy';
import { HuggingFaceStrategy } from './providers/huggingface.strategy';
import { MockFallbackStrategy } from './providers/mock.strategy';
import { categoryPrompter } from './category-prompter';
import { config } from '../../config';
import logger from '../../utils/logger';

import { modelLibrary } from './modules/model-library';
import { productProcessor } from './modules/product-processor';
import { promptBuilder } from './modules/prompt-builder';

export class AIServiceLayer {
  private activeStrategy!: AIProviderStrategy;
  private strategies: Map<string, AIProviderStrategy> = new Map();

  constructor() {
    this.registerStrategies();
    this.initActiveStrategy();
  }

  private registerStrategies() {
    this.strategies.set('gemini', new GeminiImagenStrategy());
    this.strategies.set('nanobanana', new NanoBananaStrategy());
    this.strategies.set('replicate', new ReplicateStrategy());
    this.strategies.set('huggingface', new HuggingFaceStrategy());
    this.strategies.set('mock', new MockFallbackStrategy());
  }

  private initActiveStrategy() {
    const preferred = config.ai.activeProvider.toLowerCase();
    
    // Validate credentials for chosen provider, fallback to mock if credentials are absent
    let selected = 'mock';
    
    if (preferred === 'gemini' && config.ai.geminiApiKey) {
      selected = 'gemini';
    } else if (preferred === 'nanobanana' && config.ai.nanoBananaApiKey) {
      selected = 'nanobanana';
    } else if (preferred === 'replicate' && config.ai.replicateApiToken) {
      selected = 'replicate';
    } else if (preferred === 'huggingface' && config.ai.huggingFaceApiKey) {
      selected = 'huggingface';
    } else if (preferred !== 'mock') {
      logger.warn(`AI Layer: Preferred provider [${preferred}] credentials missing. Falling back to [mock] sandbox.`);
    }

    this.activeStrategy = this.strategies.get(selected) || this.strategies.get('mock')!;
    logger.info(`AI Layer: Active strategy set to [${this.activeStrategy.name}]`);
  }

  // Hot-swaps the AI engine provider at runtime
  public setStrategy(providerKey: 'gemini' | 'nanobanana' | 'replicate' | 'huggingface' | 'mock') {
    const strategy = this.strategies.get(providerKey);
    if (!strategy) {
      throw new Error(`AI Layer: Strategy for provider key [${providerKey}] not found.`);
    }
    this.activeStrategy = strategy;
    logger.info(`AI Layer: Strategy hot-swapped to [${strategy.name}]`);
  }

  public getStrategyName(): string {
    return this.activeStrategy.name;
  }

  public async runGenerate(params: AIImageGenParams): Promise<AIImageGenResult> {
    logger.info(`AI Pipeline: AI Fashion Catalog Generator MVP - Category: [${params.category}], Strategy: [${this.activeStrategy.name}]`);

    const model = modelLibrary.getModel(params.bodyType || 'Emma');
    const productDescription = productProcessor.getProductDescription(params.productName || 'Garment', params.category);

    const prompt = promptBuilder.buildPrompt({
      model,
      productDescription,
      pose: params.pose || 'Standing',
      lighting: params.lighting || 'Studio',
      background: params.background || 'Studio White',
      camera: params.cameraStyle || params.camera || 'Catalog',
      category: params.category
    });

    logger.info(`AI Production: Constructed Prompt -> ${prompt}`);

    const aspect = params.category.toLowerCase() === 'apparel' || params.category.toLowerCase() === 'sarees' 
      ? '3:4' 
      : ['shoes', 'watches', 'bags', 'glasses', 'jewelry', 'electronics'].includes(params.category.toLowerCase()) 
        ? '1:1' 
        : '16:9';

    const negativePrompt = promptBuilder.getNegativePrompt(params.category);

    const executionParams: AIImageGenParams = {
      ...params,
      customPrompt: prompt,
      aspect_ratio: aspect,
      garmentName: params.productName || 'Fashion item',
      negativePrompt: negativePrompt
    };

    return this.activeStrategy.generateImage(executionParams);
  }

  public async runTryOn(params: AIImageGenParams): Promise<AIImageGenResult> {
    logger.info(`AI Pipeline: Processing B2C virtual try-on via strategy [${this.activeStrategy.name}]`);
    
    // Resolve default category parameters
    const category = params.category || 'Dresses';
    const { prompt, settings } = categoryPrompter.getPromptAndParams(category, params);

    const executionParams: AIImageGenParams = {
      ...params,
      customPrompt: prompt,
      ...settings
    };

    return this.activeStrategy.virtualTryOn(executionParams);
  }
}

export const aiService = new AIServiceLayer();
export default aiService;
