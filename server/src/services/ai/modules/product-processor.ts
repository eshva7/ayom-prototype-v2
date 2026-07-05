import logger from '../../../utils/logger';

export interface ProductDetails {
  name: string;
  category: string;
  description: string;
}

export class ProductProcessor {
  public getProductDescription(productName: string, category: string): string {
    const cleanName = productName
      .replace(/\.(png|jpe?g|webp|gif)$/i, '')
      .replace(/_/g, ' ')
      .trim();

    logger.info(`AI Production: Processing details for product [${cleanName}] in category [${category}]`);

    const lowerName = cleanName.toLowerCase();
    
    let material = 'premium luxury fabric';
    if (lowerName.includes('linen')) material = 'fine linen fabric with natural weave texture';
    else if (lowerName.includes('silk')) material = 'pure heavy silk fabric with soft sheen reflection';
    else if (lowerName.includes('tweed')) material = 'heavy-weight woven tweed wool fabric';
    else if (lowerName.includes('cashmere') || lowerName.includes('knit')) material = 'soft ribbed cashmere knit yarn fabric';
    else if (lowerName.includes('leather')) material = 'premium top-grain calfskin leather with subtle texture';
    else if (lowerName.includes('denim') || lowerName.includes('jeans')) material = 'classic structured raw indigo denim fabric';
    else if (lowerName.includes('suede')) material = 'brushed soft matte suede leather';
    else if (lowerName.includes('cotton') || lowerName.includes('t-shirt')) material = 'high-quality soft combed cotton fabric';

    const detailString = `the exact styling, stitching lines, branding tags, buttons, and colorways of the original product item: a ${cleanName} constructed from ${material}`;

    return detailString;
  }
}

export const productProcessor = new ProductProcessor();
export default productProcessor;
