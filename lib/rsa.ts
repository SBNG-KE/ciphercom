// lib/rsa.ts
// RSA key utilities: generate, export, import, and load/save locally
// These are used for AES key sharing (RSA encrypts the AES JWK)

function ensureSubtle(): SubtleCrypto {
  const s = (globalThis.crypto as Crypto | undefined)?.subtle as SubtleCrypto | undefined;
  if (!s) throw new Error("Web Crypto API not available — must run in browser");
  return s;
}

// 🔑 Generate RSA key pair for encryption/decryption
export async function generateIdentityKeyPair(): Promise<CryptoKeyPair> {
  const subtle = ensureSubtle();
  return await subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 4096,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );
}

// 🧾 Export public key (so you can send it to others)
export async function exportPublicKeyToJwk(publicKey: CryptoKey): Promise<JsonWebKey> {
  const subtle = ensureSubtle();
  return await subtle.exportKey("jwk", publicKey);
}

// 💾 Save private key locally (in browser storage)
export async function savePrivateKeyLocally(privateKey: CryptoKey): Promise<void> {
  const subtle = ensureSubtle();
  const jwk = await subtle.exportKey("jwk", privateKey);
  localStorage.setItem("ciphercom_private_key", btoa(JSON.stringify(jwk)));
}

// 📦 Load private key locally (for decrypting shared AES keys)
export async function loadPrivateKeyLocally(): Promise<CryptoKey | null> {
  const subtle = ensureSubtle();
  const saved = localStorage.getItem("ciphercom_private_key");
  if (!saved) return null;
  const jwk = JSON.parse(atob(saved));
  return await subtle.importKey(
    "jwk",
    jwk,
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["decrypt"]
  );
}

// 🧩 Import a recipient's public key (from Supabase JWK)
export async function importPublicKeyFromJwk(pubJwk: string | JsonWebKey): Promise<CryptoKey> {
  const subtle = ensureSubtle();
  const parsed = typeof pubJwk === "string" ? JSON.parse(pubJwk) : pubJwk;
  return await subtle.importKey(
    "jwk",
    parsed,
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["encrypt"]
  );
}
