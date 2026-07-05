import logger from '../../utils/logger';

export interface CategoryConfig {
  category: string; // Key identifier, e.g. "t-shirts", "sarees"
  basePrompt: string;
  defaultSettings?: Record<string, any>;
  promptEnhancer?: (params: any) => string;
}

export class CategoryPrompterRegistry {
  private registry: Map<string, CategoryConfig> = new Map();

  constructor() {
    this.registerDefaults();
  }

  public register(config: CategoryConfig) {
    const key = config.category.toLowerCase().trim();
    this.registry.set(key, config);
    logger.info(`AI Pipeline: Registered category handler for [${config.category}]`);
  }

  public getPromptAndParams(category: string, params: any): { prompt: string; settings: any } {
    const key = category.toLowerCase().trim();
    const config = this.registry.get(key) || this.getDefaultConfig(category);

    // Run custom prompt enhancer if defined, otherwise combine attributes
    let prompt = config.basePrompt;
    if (config.promptEnhancer) {
      prompt = config.promptEnhancer(params);
    } else {
      const attributes: string[] = [];
      if (params.gender) attributes.push(`featuring a professional ${params.gender} model`);
      if (params.bodyType) attributes.push(`with a ${params.bodyType} body structure`);
      if (params.ethnicity) attributes.push(`of ${params.ethnicity} ethnicity`);
      if (params.pose) attributes.push(`posing in a ${params.pose} stance`);
      if (params.background) attributes.push(`in a ${params.background} setting`);
      if (params.lighting) attributes.push(`under ${params.lighting} conditions`);
      
      const attributeStr = attributes.length > 0 ? `. The photo should be taken ${attributes.join(', ')}` : '';
      prompt = `${config.basePrompt}${attributeStr}. ${params.customPrompt || ''}`;
    }

    const mergedSettings = {
      ...config.defaultSettings,
      ...params,
    };

    return { prompt, settings: mergedSettings };
  }

  private getDefaultConfig(category: string): CategoryConfig {
    return {
      category,
      basePrompt: `A photorealistic luxury listing catalog shot of a product in the ${category} category, highlighting premium textures, material quality, and design outlines.`,
    };
  }

  private registerDefaults() {
    const apparelCategories = [
      { name: 'T-Shirts', prompt: 'A high-fidelity modern cotton t-shirt drape showing realistic jersey knit creasing and seam stitch lines.' },
      { name: 'Shirts', prompt: 'A premium tailored button-down dress shirt drape highlighting collar stiffness, button holes, and smooth cotton folds.' },
      { name: 'Hoodies', prompt: 'A cozy heavy-weight oversized fleece hoodie drape with visible pocket stitch detailing and realistic hood structure.' },
      { name: 'Jackets', prompt: 'A structured luxury designer coat jacket highlighting outer stitching, metallic buttons/zippers, and leather/wool fabric texture.' },
      { name: 'Pants', prompt: 'Tailored elegant formal trousers drape showing crisp front creases, side pockets, and fine wool fabric weight.' },
      { name: 'Jeans', prompt: 'Classic raw denim jeans drape with orange stitching, authentic rivets, denim wash creasing, and textured indigo fabric.' },
      { name: 'Dresses', prompt: 'An elegant flowing designer gown drape showing silk reflection, gathers, and fluid volumetric hems in motion.' }
    ];

    apparelCategories.forEach(cat => {
      this.register({
        category: cat.name,
        basePrompt: cat.prompt,
        defaultSettings: { isApparel: true, aspect_ratio: '3:4' }
      });
    });

    // Special Sarees registration
    this.register({
      category: 'Sarees',
      basePrompt: 'A premium designer silk saree drape showing traditional handwoven gold embroidery pleats, an elegant fall, and structured silk sheen.',
      defaultSettings: { isApparel: true, aspect_ratio: '3:4' },
      promptEnhancer: (params) => {
        const lighting = params.lighting || 'Golden Hour Warmth';
        const pose = params.pose || 'Traditional Pose';
        const bg = params.background || 'Indian Heritage Courtyard';
        return `A majestic editorial portrait of a professional female model wearing an elegant premium silk saree. Handwoven gold embroidery pleats visible, elegant fall, structured silk fabric. Set in a ${bg}, under ${lighting}, posing in a ${pose}. Ultra-premium lookup shot.`;
      }
    });

    // Accessories
    this.register({
      category: 'Shoes',
      basePrompt: 'High-end designer footwear product shot on a display stand, highlighting fine leather grains, sole stitching, and luxury design.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });

    this.register({
      category: 'Watches',
      basePrompt: 'A premium luxury chronograph wristwatch close-up shot, showcasing gold/platinum metal reflections, glass refractions, and detailed dial indices.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });

    this.register({
      category: 'Glasses',
      basePrompt: 'Modern designer eyewear listing shot, showcasing transparent acetate frames, thin metallic hinges, and studio glass lens refractions.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });

    this.register({
      category: 'Jewelry',
      basePrompt: 'Macro product shot of a luxury diamond necklace on a velvet display stand, showing volumetric facets sparkle, silver sheen, and precise cuts.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });

    this.register({
      category: 'Bags',
      basePrompt: 'A structured high-fashion leather shoulder handbag, showcasing natural leather grain pattern, gold buckles, and fine stitching.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });

    this.register({
      category: 'Hats',
      basePrompt: 'A luxury structured wool fedora hat silhouette, showing fine felt texture and a satin ribbon band.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });

    // Lifestyle & Furniture
    this.register({
      category: 'Furniture',
      basePrompt: 'Minimalist designer furniture product shot set in a sunlit architectural studio, highlighting premium fabrics and natural wood grains.',
      defaultSettings: { isApparel: false, aspect_ratio: '16:9' }
    });

    this.register({
      category: 'Electronics',
      basePrompt: 'Sleek modern sculptural speaker cabinet, showing fine walnut wood cabinet grain, detailed brushed metal dials, and premium finish.',
      defaultSettings: { isApparel: false, aspect_ratio: '1:1' }
    });
  }
}

export const categoryPrompter = new CategoryPrompterRegistry();
export default categoryPrompter;
