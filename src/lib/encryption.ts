function getSecretKeyMaterial(): string {
  const envSecret = process.env.ENCRYPTION_SECRET;
  if (!envSecret || envSecret.trim().length < 16) {
    if (process.env.NODE_ENV !== 'production') {
      return 'local-dev-ephemeral-encryption-key-only';
    }
    throw new Error('Server configuration error: ENCRYPTION_SECRET environment variable is not set.');
  }
  return envSecret;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function getAesKey(): Promise<CryptoKey> {
  const keyMaterial = new TextEncoder().encode(getSecretKeyMaterial());
  const hash = await crypto.subtle.digest('SHA-256', keyMaterial);
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptText(plainText: string): Promise<string> {
  if (!plainText) return '';
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await getAesKey();
  const encoded = new TextEncoder().encode(plainText);
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, tagLength: 128 },
    key,
    encoded
  );

  const encryptedBytes = new Uint8Array(encryptedBuffer);
  // AES-GCM appends the 16-byte authentication tag at the end
  const cipherPart = encryptedBytes.slice(0, encryptedBytes.length - 16);
  const authTagPart = encryptedBytes.slice(encryptedBytes.length - 16);

  return `${toHex(iv)}:${toHex(authTagPart)}:${toHex(cipherPart)}`;
}

export async function decryptText(cipherString: string): Promise<string> {
  if (!cipherString) return '';
  try {
    const parts = cipherString.split(':');
    if (parts.length !== 3) return cipherString; // fallback if plain

    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = fromHex(ivHex);
    const authTag = fromHex(authTagHex);
    const cipherBytes = fromHex(encryptedHex);

    // Web Crypto AES-GCM expects ciphertext + 16-byte authTag concatenated
    const combined = new Uint8Array(cipherBytes.length + authTag.length);
    combined.set(cipherBytes, 0);
    combined.set(authTag, cipherBytes.length);

    const key = await getAesKey();
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(iv), tagLength: 128 },
      key,
      combined
    );

    return new TextDecoder().decode(decryptedBuffer);
  } catch (err) {
    console.error('Decryption failed:', err);
    return '[Encrypted Error]';
  }
}
