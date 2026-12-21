import "fast-text-encoding";
import { pbkdf2Async } from "@noble/hashes/pbkdf2";
import { sha256 } from "@noble/hashes/sha256";
import { gcm } from "@noble/ciphers/aes";
export async function protect(pass, salt, nonce, bytes, operation) {
  const key = await pbkdf2Async(sha256, pass, salt, {
    c: 600000,
    dkLen: 32,
    asyncTick: 20,
  });
  try {
    return gcm(key, nonce)[operation](bytes);
  } finally {
    key.fill(0);
  }
}
