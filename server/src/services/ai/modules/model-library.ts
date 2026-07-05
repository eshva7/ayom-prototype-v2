import logger from '../../../utils/logger';

export interface ModelIdentity {
  name: string;
  gender: string;
  description: string;
  proportions: string;
}

export class ModelLibrary {
  private library: Map<string, ModelIdentity> = new Map();

  constructor() {
    this.registerDefaults();
  }

  public register(model: ModelIdentity) {
    this.library.set(model.name.toLowerCase().trim(), model);
    logger.info(`AI Production: Registered model character [${model.name}]`);
  }

  public getModel(name: string): ModelIdentity {
    const key = name.toLowerCase().trim();
    // Default fallback model is Emma
    return this.library.get(key) || this.library.get('emma')!;
  }

  private registerDefaults() {
    this.register({
      name: 'Emma',
      gender: 'female',
      description: 'Scandinavian female fashion model, age 24, striking blue eyes, sleek blonde hair tied in a professional low bun, clean symmetric facial features, neutral direct gaze',
      proportions: 'tall slender proportions, height 176cm, elegant stance'
    });

    this.register({
      name: 'Sophia',
      gender: 'female',
      description: 'Latina female fashion model, age 26, warm brown olive skin tone, long dark wavy hair framing her face, defined jawline and high cheekbones, natural commercial gaze',
      proportions: 'athletic slender proportions, height 175cm, confident posture'
    });

    this.register({
      name: 'Liam',
      gender: 'male',
      description: 'Anglo-Saxon male fashion model, age 25, light stubble jawline, short neat light-brown hair, piercing hazel eyes, symmetric male features, strong direct look',
      proportions: 'lean muscular build, height 185cm, broad shoulders, athletic posture'
    });

    this.register({
      name: 'Alex',
      gender: 'non-binary',
      description: 'East-Asian androgynous fashion model, age 23, short soft black hair, warm skin tone, clean symmetric non-gender-specific features, minimalist neutral gaze',
      proportions: 'slim neutral proportions, height 172cm, relaxed clean posture'
    });
  }
}

export const modelLibrary = new ModelLibrary();
export default modelLibrary;
