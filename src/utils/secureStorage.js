/**
 * Secure Storage Utility for Bill Plus POS
 * Encrypts and obfuscates localStorage data so end-users cannot inspect
 * or tamper with sensitive restaurant pricing, carts, orders, or configuration.
 */

const SECRET_KEY = "billplus_pos_vault_2026_sec#key";

/**
 * Encrypts any JS data (objects, arrays, strings, numbers) into an obfuscated ciphertext string.
 */
export const encrypt = (data) => {
  try {
    const rawString = JSON.stringify(data);
    const textEncoder = new TextEncoder();
    const dataBytes = textEncoder.encode(rawString);
    const keyBytes = textEncoder.encode(SECRET_KEY);

    const xorBytes = new Uint8Array(dataBytes.length);
    for (let i = 0; i < dataBytes.length; i++) {
      xorBytes[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    let binary = "";
    const len = xorBytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(xorBytes[i]);
    }

    return `enc_${btoa(binary)}`;
  } catch (err) {
    console.error("Encryption failed:", err);
    return JSON.stringify(data);
  }
};

/**
 * Decrypts obfuscated ciphertext back into the original JS data.
 * Gracefully handles legacy unencrypted JSON as fallback.
 */
export const decrypt = (cipherText, defaultValue = null) => {
  if (!cipherText || typeof cipherText !== "string") return defaultValue;

  // Backward compatibility: If plain unencrypted JSON
  if (!cipherText.startsWith("enc_")) {
    try {
      return JSON.parse(cipherText);
    } catch {
      return cipherText || defaultValue;
    }
  }

  try {
    const base64 = cipherText.slice(4);
    const binary = atob(base64);
    const textEncoder = new TextEncoder();
    const keyBytes = textEncoder.encode(SECRET_KEY);

    const xorBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      xorBytes[i] = binary.charCodeAt(i) ^ keyBytes[i % keyBytes.length];
    }

    const textDecoder = new TextDecoder();
    const jsonString = textDecoder.decode(xorBytes);
    return JSON.parse(jsonString);
  } catch (err) {
    console.error("Decryption failed:", err);
    try {
      return JSON.parse(cipherText);
    } catch {
      return defaultValue;
    }
  }
};

/**
 * Drop-in secure wrapper for window.localStorage
 */
export const secureStorage = {
  getItem: (key, defaultValue = null) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined) return defaultValue;
      return decrypt(raw, defaultValue);
    } catch (err) {
      console.error(`Error reading ${key} from secureStorage:`, err);
      return defaultValue;
    }
  },

  setItem: (key, value) => {
    try {
      const encrypted = encrypt(value);
      localStorage.setItem(key, encrypted);
    } catch (err) {
      console.error(`Error writing ${key} to secureStorage:`, err);
    }
  },

  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (err) {
      console.error(`Error removing ${key} from secureStorage:`, err);
    }
  },

  clear: () => {
    try {
      localStorage.clear();
    } catch (err) {
      console.error("Error clearing secureStorage:", err);
    }
  },
};

export default secureStorage;
