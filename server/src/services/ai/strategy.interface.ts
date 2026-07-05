export interface AIImageGenParams {
  inputImageUrl?: string;
  productImageUrl?: string;
  category: string;
  gender?: 'male' | 'female' | 'child' | 'elderly';
  ethnicity?: string;
  bodyType?: string;
  pose?: string;
  lighting?: string;
  background?: string;
  resolution?: string;
  customPrompt?: string;
  [key: string]: any;
}

export interface AIImageGenResult {
  outputImageUrl: string;
  latencySeconds: number;
  seed: number;
}

export interface AIProviderStrategy {
  name: string;
  generateImage(params: AIImageGenParams): Promise<AIImageGenResult>;
  virtualTryOn(params: AIImageGenParams): Promise<AIImageGenResult>;
}
