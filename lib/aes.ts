// lib/aes.ts
// AES-GCM replacement using crypto-js (works in browser + Node)

import CryptoJS from "crypto-js";

// 🔑 Generate a random AES key (256-bit)
export function generateAESKey(): string {
  return CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Base64);
}

// 🔒 Encrypt message
export function encryptMessage(plaintext: string, base64Key: string): { ciphertext: string; iv: string } {
  const key = CryptoJS.enc.Base64.parse(base64Key);
  const iv = CryptoJS.lib.WordArray.random(16);
  const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
    iv,
    mode: CryptoJS.mode.CBC, // Changed from GCM to CBC
    padding: CryptoJS.pad.Pkcs7,
  });
  return {
    ciphertext: encrypted.toString(),
    iv: CryptoJS.enc.Base64.stringify(iv),
  };
}

// 🔓 Decrypt message
export function decryptMessage(ciphertext: string, ivB64: string, base64Key: string): string {
  try {
    const key = CryptoJS.enc.Base64.parse(base64Key);
    const iv = CryptoJS.enc.Base64.parse(ivB64);
    const decrypted = CryptoJS.AES.decrypt(ciphertext, key, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const text = decrypted.toString(CryptoJS.enc.Utf8);
    return text || "[decryption failed]";
  } catch (err) {
    console.error("AES decryption error:", err);
    return "[decryption error]";
  }
}

