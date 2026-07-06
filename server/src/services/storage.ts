import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { config } from '../config';
import logger from '../utils/logger';

// Create local directory if local storage is used
if (config.storage.provider === 'local') {
  if (!fs.existsSync(config.storage.localDir)) {
    fs.mkdirSync(config.storage.localDir, { recursive: true });
    logger.info(`Created local uploads directory at: ${config.storage.localDir}`);
  }
}

export class StorageService {
  /**
   * Compresses image using sharp and saves it to S3 or local disk.
   * Returns the accessible URL.
   */
  public async saveImage(
    fileBuffer: Buffer,
    originalName: string,
    targetFormat: 'webp' | 'jpeg' = 'webp'
  ): Promise<string> {
    const ext = path.extname(originalName);
    const baseName = path.basename(originalName, ext);
    const hash = crypto.randomUUID().substring(0, 8);
    const newFileName = `${baseName}_${hash}.${targetFormat}`;

    logger.info(`Compressing image ${originalName} to format ${targetFormat}...`);

    let compressedBuffer: Buffer;
    try {
      // Compress using sharp
      let pipeline = sharp(fileBuffer);
      if (targetFormat === 'webp') {
        pipeline = pipeline.webp({ quality: 80, effort: 4 });
      } else {
        pipeline = pipeline.jpeg({ quality: 85, mozjpeg: true });
      }
      compressedBuffer = await pipeline.toBuffer();
    } catch (err) {
      logger.error('Sharp compression failed, using raw buffer instead:', err);
      compressedBuffer = fileBuffer;
    }

    if (config.storage.provider === 's3' && config.storage.s3.bucket) {
      return this.uploadToS3(compressedBuffer, newFileName, `image/${targetFormat}`);
    } else {
      return this.saveToLocal(compressedBuffer, newFileName);
    }
  }

  private async saveToLocal(buffer: Buffer, fileName: string): Promise<string> {
    const filePath = path.join(config.storage.localDir, fileName);
    fs.writeFileSync(filePath, buffer);
    logger.debug(`File saved locally: ${filePath}`);
    
    // In production, return the absolute URL pointing to the deployed backend server
    const baseHost = process.env.API_BASE_URL || process.env.RENDER_EXTERNAL_URL || '';
    if (baseHost) {
      return `${baseHost.replace(/\/$/, '')}/uploads/${fileName}`;
    }
    
    // Fallback to relative URL path in local development
    return `/uploads/${fileName}`;
  }

  private async uploadToS3(buffer: Buffer, fileName: string, mimeType: string): Promise<string> {
    try {
      // Dynamically import @aws-sdk/client-s3 so that server runs even if package is not in node_modules
      const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
      
      const s3 = new S3Client({
        region: config.storage.s3.region,
        credentials: {
          accessKeyId: config.storage.s3.accessKeyId,
          secretAccessKey: config.storage.s3.secretAccessKey,
        }
      });

      await s3.send(
        new PutObjectCommand({
          Bucket: config.storage.s3.bucket,
          Key: `uploads/${fileName}`,
          Body: buffer,
          ContentType: mimeType,
        })
      );

      logger.info(`Uploaded file ${fileName} successfully to S3`);

      if (config.storage.s3.cdnUrl) {
        return `${config.storage.s3.cdnUrl.replace(/\/$/, '')}/uploads/${fileName}`;
      }

      return `https://${config.storage.s3.bucket}.s3.${config.storage.s3.region}.amazonaws.com/uploads/${fileName}`;
    } catch (err) {
      logger.error('S3 upload failed, falling back to local file storage', err);
      return this.saveToLocal(buffer, fileName);
    }
  }
}

export const storageService = new StorageService();
export default storageService;
