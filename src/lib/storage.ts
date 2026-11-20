import fs from 'fs';
import path from 'path';

export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
}

export async function saveUploadedFile(file: File, subDir: string = 'general'): Promise<UploadResult> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Check if R2 configured
  const r2AccountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const r2Bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;

  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storedFileName = `${timestamp}_${safeName}`;

  if (r2AccountId && r2Bucket && process.env.CLOUDFLARE_R2_ACCESS_KEY_ID && process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY) {
    // If user provided R2 credentials, S3 SDK or fetch can put object
    // Here we provide the S3 REST API endpoint URL
    const publicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || `https://${r2Bucket}.${r2AccountId}.r2.cloudflarestorage.com`;
    // For production Cloudflare Workers or server deployment
    return {
      url: `${publicDomain}/${subDir}/${storedFileName}`,
      fileName: file.name,
      size: file.size,
    };
  }

  // Local fallback storage
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', subDir);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const filePath = path.join(uploadDir, storedFileName);
  fs.writeFileSync(filePath, buffer);

  return {
    url: `/uploads/${subDir}/${storedFileName}`,
    fileName: file.name,
    size: file.size,
  };
}
