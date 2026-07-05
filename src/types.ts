export type PageId = 'studio' | 'products' | 'solutions' | 'showcase' | 'developers' | 'pricing' | 'about';

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SandboxPayload {
  materialId: string;
  physics: 'precision' | 'draft' | 'realtime';
  gravity: number;
  tension: number;
}

export interface TryOnSetup {
  modelId: string;
  fabricId: string;
  garmentType: string;
}
