import { db } from '@/lib/db';
import { agencySettings, uploadedFiles } from '@/lib/db/schema';

export interface UploadResult {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  storage: 'r2_binding' | 'r2_s3' | 'd1';
}

interface R2BucketLike {
  put: (
    key: string,
    value: ArrayBuffer | Uint8Array | string,
    options?: { httpMetadata?: { contentType?: string } }
  ) => Promise<unknown>;
  get: (key: string) => Promise<{ arrayBuffer: () => Promise<ArrayBuffer>; httpMetadata?: { contentType?: string } } | null>;
}

export function getR2BucketBinding(): R2BucketLike | null {
  try {
    const ctx = (globalThis as Record<symbol, unknown>)[Symbol.for('__cloudflare-request-context__')] as
      | { env?: { R2_BUCKET?: R2BucketLike } }
      | undefined;
    return ctx?.env?.R2_BUCKET || null;
  } catch {
    return null;
  }
}

export function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function toHex(buf: ArrayBuffer | Uint8Array): string {
  const arr = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(data: Uint8Array | string): Promise<string> {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return toHex(hash);
}

async function hmacSha256(key: ArrayBuffer | Uint8Array | string, data: string): Promise<ArrayBuffer> {
  const rawKey = typeof key === 'string' ? new TextEncoder().encode(key) : new Uint8Array(key);
  const cryptoKey = await crypto.subtle.importKey('raw', rawKey, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data));
}

async function uploadObjectToR2(
  accountId: string,
  bucket: string,
  accessKeyId: string,
  secretAccessKey: string,
  objectKey: string,
  bytes: Uint8Array,
  contentType: string
): Promise<void> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${bucket}/${objectKey}`;
  const payloadHash = await sha256Hex(bytes);

  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = ['PUT', canonicalUri, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, await sha256Hex(canonicalRequest)].join('\n');

  const kDate = await hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  const kSigning = await hmacSha256(kService, 'aws4_request');
  const signature = toHex(await hmacSha256(kSigning, stringToSign));

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(bytes),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`R2 upload failed (HTTP ${res.status}): ${errText.slice(0, 200)}`);
  }
}

/**
 * Persists an uploaded file reliably:
 * 1) Uses Cloudflare R2 Binding (`env.R2_BUCKET`) if bound on Cloudflare Pages,
 * 2) Otherwise uses AWS SigV4 PUT to Cloudflare R2 when env vars or Settings R2 keys exist,
 * 3) Otherwise stores cleanly in `uploaded_files` D1 table (<= 700 KB per file to respect SQLite row bounds)
 *    and serves via authenticated `/api/uploads/[id]` so links never 404.
 */
export async function saveUploadedFile(
  file: File,
  subDir: string = 'general',
  uploadedByUserId?: number
): Promise<UploadResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = file.type || 'application/octet-stream';
  const safeSubDir = subDir.replace(/[^a-zA-Z0-9_-]/g, '') || 'general';
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'document.bin';
  const fileId = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}_${safeName}`;
  const objectKey = `${safeSubDir}/${fileId}`;

  // 1. Native Cloudflare R2 Binding
  const r2Binding = getR2BucketBinding();
  if (r2Binding) {
    await r2Binding.put(objectKey, bytes, { httpMetadata: { contentType: mime } });
    return {
      id: `r2:${objectKey}`,
      url: `/api/uploads/${encodeURIComponent(`r2:${objectKey}`)}`,
      fileName: file.name,
      mimeType: mime,
      size: file.size,
      storage: 'r2_binding',
    };
  }

  // 2. SigV4 R2 (from env vars or agency_settings DB)
  let r2AccountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || '';
  let r2Bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME || '';
  let r2AccessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || '';
  let r2SecretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || '';
  let r2PublicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || '';

  if (!r2AccountId || !r2Bucket || !r2AccessKeyId || !r2SecretAccessKey) {
    try {
      const s = await db.select().from(agencySettings).limit(1);
      if (s[0]?.r2AccountId && s[0]?.r2BucketName && s[0]?.r2AccessKeyId && s[0]?.r2SecretAccessKey) {
        r2AccountId = s[0].r2AccountId;
        r2Bucket = s[0].r2BucketName;
        r2AccessKeyId = s[0].r2AccessKeyId;
        r2SecretAccessKey = s[0].r2SecretAccessKey;
        r2PublicDomain = s[0].r2PublicDomain || '';
      }
    } catch {
      // Fallback safely to D1 upload table
    }
  }

  if (r2AccountId && r2Bucket && r2AccessKeyId && r2SecretAccessKey) {
    await uploadObjectToR2(r2AccountId, r2Bucket, r2AccessKeyId, r2SecretAccessKey, objectKey, bytes, mime);
    const domain = (r2PublicDomain || `https://${r2Bucket}.${r2AccountId}.r2.cloudflarestorage.com`).replace(/\/$/, '');
    return {
      id: objectKey,
      url: `${domain}/${objectKey}`,
      fileName: file.name,
      mimeType: mime,
      size: file.size,
      storage: 'r2_s3',
    };
  }

  // 3. D1 uploaded_files table fallback (strict <= 700KB check for SQLite 1MB row safety)
  if (bytes.byteLength > 700 * 1024) {
    throw new Error(
      `File "${file.name}" (${Math.round(bytes.byteLength / 1024)} KB) exceeds 700 KB serverless DB limit. Configure R2 credentials in Agency Settings for multi-MB uploads, or compress under 700 KB.`
    );
  }

  const base64Data = uint8ToBase64(bytes);
  await db.insert(uploadedFiles).values({
    id: fileId,
    subDir: safeSubDir,
    fileName: file.name,
    mimeType: mime,
    sizeBytes: file.size || bytes.byteLength,
    base64Data,
    uploadedByUserId: uploadedByUserId ?? null,
    createdAt: new Date().toISOString(),
  });

  return {
    id: fileId,
    url: `/api/uploads/${encodeURIComponent(fileId)}`,
    fileName: file.name,
    mimeType: mime,
    size: file.size || bytes.byteLength,
    storage: 'd1',
  };
}
