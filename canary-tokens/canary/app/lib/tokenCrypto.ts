import crypto from "crypto";
import fs from "fs";
import path from "path";

export type EncryptedSecret = {
  iv: string;
  ct: string;
  tag: string;
};

function getMasterKey(): Buffer {
  const env = process.env.TOKEN_ENC_KEY;
  if (!env) {
    // For local demos, persist a generated key so encrypted tokens remain decryptable
    // after server restarts.
    const keyFile = path.resolve(__dirname, "..", ".data", "masterKey.json");
    try {
      const raw = fs.readFileSync(keyFile, "utf8");
      const parsed = JSON.parse(raw) as { key?: string };
      if (parsed.key) {
        const buf = Buffer.from(parsed.key, "base64");
        if (buf.length === 32) return buf;
      }
    } catch {
      // ignore; will generate
    }

    const buf = crypto.randomBytes(32);
    fs.mkdirSync(path.dirname(keyFile), { recursive: true });
    fs.writeFileSync(keyFile, JSON.stringify({ key: buf.toString("base64") }), "utf8");
    return buf;
  }

  // Accept base64 (preferred) and hex (sometimes used).
  const looksHex = /^[0-9a-fA-F]+$/.test(env) && env.length === 64;
  const buf = Buffer.from(env, looksHex ? "hex" : "base64");
  if (buf.length !== 32) {
    throw new Error(`TOKEN_ENC_KEY must decode to 32 bytes. Got ${buf.length}.`);
  }
  return buf;
}

export function encryptSecret(plaintext: string): EncryptedSecret {
  const key = getMasterKey();
  const iv = crypto.randomBytes(12); // GCM recommended nonce size
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    iv: iv.toString("base64"),
    ct: ct.toString("base64"),
    tag: tag.toString("base64")
  };
}

export function decryptSecret(enc: EncryptedSecret): string {
  const key = getMasterKey();
  const iv = Buffer.from(enc.iv, "base64");
  const ct = Buffer.from(enc.ct, "base64");
  const tag = Buffer.from(enc.tag, "base64");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
  return plaintext;
}

export function signatureForTokenSecret(secret: string, tokenId: string): string {
  return crypto.createHmac("sha256", secret).update(tokenId).digest("hex");
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  try {
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

