// Genuine Browser & Node Web Crypto API AES-256-GCM Encrypted Local Backup Vault
// PBKDF2-HMAC-SHA256 (random >=16B salt, 100k iterations) + fresh 96-bit IV per write + 128-bit GCM tag + AAD
// Derived CryptoKey stays strictly in RAM and is never persisted to storage.

export interface EncryptedVaultEnvelope {
  v: 1;
  alg: "AES-256-GCM";
  kdf: "PBKDF2-HMAC-SHA256";
  iterations: number;
  salt_b64: string;
  iv_b64: string;
  aad: string;
  ciphertext_b64: string;
  created_at: string;
}

const VAULT_AAD = "BakiBoiVault|v1|encrypted-backup";
const DEFAULT_ITERATIONS = 100_000;

function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromBase64(b64: string): Uint8Array<ArrayBuffer> {
  if (typeof Buffer !== "undefined") {
    const buf = Buffer.from(b64, "base64");
    const out = new Uint8Array(new ArrayBuffer(buf.length));
    out.set(buf);
    return out;
  }
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function getSubtle(): SubtleCrypto {
  const c = globalThis.crypto;
  if (!c?.subtle) {
    throw new Error("Web Crypto API requires HTTPS (secure context)");
  }
  return c.subtle;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<CryptoKey> {
  const subtle = getSubtle();
  const enc = new TextEncoder();
  const baseKey = await subtle.importKey(
    "raw",
    enc.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptVaultBackup(
  payload: unknown,
  passphrase: string,
  iterations = DEFAULT_ITERATIONS
): Promise<EncryptedVaultEnvelope> {
  if (!passphrase || passphrase.trim().length < 4) {
    throw new Error("কমপক্ষে ৪ অক্ষরের PIN বা Passphrase দিন");
  }

  const subtle = getSubtle();
  const salt = new Uint8Array(new ArrayBuffer(16));
  const iv = new Uint8Array(new ArrayBuffer(12)); // Fresh random 96-bit IV every write
  globalThis.crypto.getRandomValues(salt);
  globalThis.crypto.getRandomValues(iv);

  const key = await deriveAesKey(passphrase, salt, iterations);
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(payload));
  const aadBytes = enc.encode(VAULT_AAD);

  const cipherBuf = await subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: aadBytes,
      tagLength: 128,
    },
    key,
    plaintext
  );

  return {
    v: 1,
    alg: "AES-256-GCM",
    kdf: "PBKDF2-HMAC-SHA256",
    iterations,
    salt_b64: toBase64(salt),
    iv_b64: toBase64(iv),
    aad: VAULT_AAD,
    ciphertext_b64: toBase64(new Uint8Array(cipherBuf)),
    created_at: new Date().toISOString(),
  };
}

export async function decryptVaultBackup<T = unknown>(
  envelope: EncryptedVaultEnvelope,
  passphrase: string
): Promise<T> {
  if (
    !envelope ||
    envelope.v !== 1 ||
    envelope.alg !== "AES-256-GCM" ||
    !envelope.salt_b64 ||
    !envelope.iv_b64 ||
    !envelope.ciphertext_b64
  ) {
    throw new Error("অবৈধ ব্যাকআপ ফাইল ফরম্যাট");
  }

  const subtle = getSubtle();
  const salt = fromBase64(envelope.salt_b64);
  const iv = fromBase64(envelope.iv_b64);
  const ciphertext = fromBase64(envelope.ciphertext_b64);
  const key = await deriveAesKey(passphrase, salt, envelope.iterations || DEFAULT_ITERATIONS);
  const enc = new TextEncoder();

  try {
    const plainBuf = await subtle.decrypt(
      {
        name: "AES-GCM",
        iv,
        additionalData: enc.encode(envelope.aad || VAULT_AAD),
        tagLength: 128,
      },
      key,
      ciphertext
    );
    const json = new TextDecoder().decode(plainBuf);
    return JSON.parse(json) as T;
  } catch {
    throw new Error("ভুল PIN/Passphrase অথবা ব্যাকআপ ফাইলটি ক্ষতিগ্রস্ত (AES-GCM Auth Failed)");
  }
}
