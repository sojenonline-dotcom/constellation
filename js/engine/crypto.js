const encoder = new TextEncoder();

const toText = (bytes) => {
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
};
const toBytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function makeKey(sealWord, salt) {
  const clean = sealWord.trim().toLowerCase().replace(/\s+/g, " ");
  const base = await crypto.subtle.importKey(
    "raw", encoder.encode(clean), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export async function encryptLetter(letter, sealWord) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await makeKey(sealWord, salt);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv }, key, encoder.encode(JSON.stringify(letter)));
  return { salt: toText(salt), iv: toText(iv), data: toText(new Uint8Array(data)) };
}

export async function decryptLetter(locked, sealWord) {
  const key = await makeKey(sealWord, toBytes(locked.salt));
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: toBytes(locked.iv) }, key, toBytes(locked.data));
  return JSON.parse(new TextDecoder().decode(plain));
}