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
 * Persists an uploaded File cleanly:
 * 1) Performs real AWS SigV4 PUT to Cloudflare R2 when R2 credentials are configured,
 * 2) Otherwise encodes safely as Data URI for serverless Edge storage.
 */
export async function saveUploadedFile(file: File, subDir: string = 'general'): Promise<UploadResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = file.type || 'application/octet-stream';
  const r2AccountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const r2Bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const r2AccessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const r2SecretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;

  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storedFileName = `${timestamp}_${safeName}`;
  const objectKey = `${subDir}/${storedFileName}`;

  if (r2AccountId && r2Bucket && r2AccessKeyId && r2SecretAccessKey) {
    await uploadObjectToR2(r2AccountId, r2Bucket, r2AccessKeyId, r2SecretAccessKey, objectKey, bytes, mime);
    const publicDomain = (
      process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || `https://${r2Bucket}.${r2AccountId}.r2.cloudflarestorage.com`
    ).replace(/\/$/, '');
    return {
      url: `${publicDomain}/${objectKey}`,
      fileName: file.name,
      size: file.size,
    };
  }

  const base64 = uint8ToBase64(bytes);
  return {
    url: `data:${mime};base64,${base64}`,
    fileName: file.name,
    size: file.size,
  };
}
