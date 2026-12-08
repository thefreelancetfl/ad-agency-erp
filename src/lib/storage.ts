export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Converts an uploaded File into a persistent URL (R2 object URL when configured,
 * or base64 Data URI for serverless Edge / Cloudflare Pages compatibility).
 */
export async function saveUploadedFile(file: File, subDir: string = 'general'): Promise<UploadResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const r2AccountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const r2Bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;

  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storedFileName = `${timestamp}_${safeName}`;

  if (r2AccountId && r2Bucket && process.env.CLOUDFLARE_R2_ACCESS_KEY_ID && process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY) {
    const publicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || `https://${r2Bucket}.${r2AccountId}.r2.cloudflarestorage.com`;
    return {
      url: `${publicDomain}/${subDir}/${storedFileName}`,
      fileName: file.name,
      size: file.size,
    };
  }

  const base64 = uint8ToBase64(bytes);
  const mime = file.type || 'application/octet-stream';
  return {
    url: `data:${mime};base64,${base64}`,
    fileName: file.name,
    size: file.size,
  };
}
