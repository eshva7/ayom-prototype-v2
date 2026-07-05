import { ModelIdentity } from './model-library';

export interface PromptInput {
  model: ModelIdentity;
  productDescription: string;
  pose: string;
  lighting: string;
  background: string;
  camera: string;
  category: string;
}

export class PromptBuilder {
  public buildPrompt(input: PromptInput): string {
    const { model, productDescription, pose, lighting, background, camera, category } = input;

    let poseText = `posing in a clean posture`;
    const lowerPose = pose.toLowerCase();
    if (lowerPose.includes('stride') || lowerPose.includes('walk')) poseText = `captured mid-stride walking towards the camera with a professional runway gait`;
    else if (lowerPose.includes('stand')) poseText = `standing in a classic front-facing catalog pose, hands relaxed`;
    else if (lowerPose.includes('run')) poseText = `captured in dynamic motion running forward with hair slightly flowing`;
    else if (lowerPose.includes('sit')) poseText = `sitting elegantly on a minimalist designer stool, legs crossed`;
    else if (lowerPose.includes('side')) poseText = `posing in a sharp side profile posture, highlighting silhouette contours`;
    else if (lowerPose.includes('back')) poseText = `posing in a clean back view stance, showcasing back stitching lines and hem length`;

    let bgText = `set in a high-end photography studio`;
    const lowerBg = background.toLowerCase();
    if (lowerBg.includes('white') || lowerBg.includes('studio')) bgText = `set in a professional studio white infinity cove backdrop, clean shadows`;
    else if (lowerBg.includes('store') || lowerBg.includes('luxury')) bgText = `set inside a high-end luxury fashion store luxury interior, soft ambient marble displays`;
    else if (lowerBg.includes('street')) bgText = `set on a chic Parisian sidewalk street, blurry cityscape in background`;
    else if (lowerBg.includes('beach')) bgText = `set on a high-end resort private beach at dusk, soft sand and distant ocean haze`;
    else if (lowerBg.includes('cafe')) bgText = `set inside a minimalist sunlit architectural cafe, warm concrete and oakwood textures`;
    else if (lowerBg.includes('office')) bgText = `set inside a modern sleek high-rise executive office, floor-to-ceiling glass windows`;

    let lightingText = `with soft commercial studio lighting`;
    const lowerLighting = lighting.toLowerCase();
    if (lowerLighting.includes('studio')) lightingText = `professional high-end studio key-light setup, crisp soft-box fill lights, clean product highlights`;
    else if (lowerLighting.includes('golden')) lightingText = `warm golden hour sunlight, dynamic long soft shadows, volumetric afternoon glow`;
    else if (lowerLighting.includes('natural')) lightingText = `soft diffused natural daylight, realistic organic shadows, clean highlights`;
    else if (lowerLighting.includes('night')) lightingText = `moody ambient street night lights, soft colorful neon reflections, dark dramatic backdrop`;
    else if (lowerLighting.includes('editorial')) lightingText = `editorial high-fashion dramatic lighting, hard shadows, high-contrast spotlight focus`;

    let cameraText = `high-end commercial catalog photography`;
    const lowerCamera = camera.toLowerCase();
    if (lowerCamera.includes('35mm')) cameraText = `shot on 35mm focal lens, wide-angle cinematic depth, detailed ambient focus, sharp textures`;
    else if (lowerCamera.includes('85mm') || lowerCamera.includes('portrait')) cameraText = `shot on 85mm prime portrait lens, shallow depth of field, sharp model face focus, creamy background bokeh, f/1.4 aperture`;
    else if (lowerCamera.includes('editorial')) cameraText = `editorial fashion photoshoot layout, magazine cover composition, professional art direction`;
    else if (lowerCamera.includes('lookbook')) cameraText = `contemporary lookbook photography style, clean full body framing, balanced exposure`;
    else if (lowerCamera.includes('catalog')) cameraText = `standard e-commerce catalog listing shot, front-centered framing, crisp details of fabric weaves`;

    const cat = category.toLowerCase().trim();
    const cleanProductDesc = productDescription.startsWith('the ') 
      ? productDescription.substring(4) 
      : productDescription;
    let prompt = '';

    // 1. Explicit Model Character Blueprint
    prompt += `[MODEL PERSON]: A professional fashion model named ${model.name} who is a ${model.description} with ${model.proportions}.\n`;

    // 2. Explicit Product Flatlay Blueprint
    prompt += `[PRODUCT ITEM]: The exact custom features of the uploaded product: ${cleanProductDesc}.\n`;

    // 3. Explicit Composition Instruction Block
    if (cat.includes('shoe') || cat.includes('sneaker') || cat.includes('footwear')) {
      prompt += `[INSTRUCTION]: The model ${model.name} must be wearing the exact uploaded product (${cleanProductDesc}) naturally and securely on both feet. The model's full body must be visible from head to toe, and the shoes must be clearly visible on ${model.name}'s feet. Never generate floating shoes, close-up product shots, or still life images of shoes. Do not show any extra shoes in the scene. The focus of the photograph must be on ${model.name} wearing the shoes.\n`;
    } else if (cat.includes('watch')) {
      prompt += `[INSTRUCTION]: The model ${model.name} must be wearing exactly ONE of the exact uploaded product (${cleanProductDesc}) worn naturally around one wrist. The watch must be worn on ${model.name}'s wrist. Do not show any extra watches anywhere in the image. Do not show watches on tables, in the background, on the other hand, or floating. The focus must be on ${model.name} wearing the watch.\n`;
    } else if (cat.includes('bag') || cat.includes('handbag') || cat.includes('backpack') || cat.includes('purse')) {
      prompt += `[INSTRUCTION]: The model ${model.name} must be carrying/showing the exact uploaded product (${cleanProductDesc}) naturally, holding it by the handles or wearing it over the shoulder. The bag must be held or worn by the model ${model.name}. Do not generate a separate bag product photo or a floating item. The focus must be on ${model.name} showing the bag.\n`;
    } else if (cat.includes('jewelry') || cat.includes('necklace') || cat.includes('ring') || cat.includes('bracelet') || cat.includes('earring')) {
      prompt += `[INSTRUCTION]: The model ${model.name} must be wearing the exact uploaded product (${cleanProductDesc}) naturally on the appropriate body part. The jewelry must be worn naturally by the model ${model.name}. Do not duplicate items or generate duplicate floating accessories.\n`;
    } else {
      // Default: Apparel or other items
      prompt += `[INSTRUCTION]: The model ${model.name} must be wearing the exact uploaded product (${cleanProductDesc}) as their primary outfit. The garment must be naturally worn on ${model.name}'s body, fitting perfectly, showcasing realistic fabric folds, stitching details, and colors. Do not generate the garment separately or floating.\n`;
    }

    // 4. Scene Configuration Specifications
    prompt += `[POSE & ACTIONS]: The model ${model.name} is ${poseText}.\n`;
    prompt += `[ENVIRONMENT & LIGHTING]: The scene is ${bgText}, lit with ${lightingText}.\n`;
    prompt += `[CAMERA & STYLE]: The photograph is a professional lookbook catalog shoot, ${cameraText}. Sharp focus, clean textures, realistic cloth folds, masterfully preserved product logos and details, 8K resolution.`;

    return prompt;
  }

  public getNegativePrompt(category: string): string {
    const cat = category.toLowerCase().trim();
    if (cat.includes('shoe') || cat.includes('sneaker') || cat.includes('footwear')) {
      return 'close-up, floating shoes, single shoe, shoe only, product shot, still life, shoes on table, extra shoes, multiple shoes';
    } else if (cat.includes('watch')) {
      return 'extra watch, multiple watches, watch on table, watch in background, watch in hand, duplicate watch';
    }
    return '';
  }
}

export const promptBuilder = new PromptBuilder();
export default promptBuilder;
