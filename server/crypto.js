import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { config } from "./config.js";

const kdf = promisify(scrypt), COST = { N: 32768, r: 8, p: 3, maxmem: 128 * 1024 * 1024 };

// AES-256-GCM: [12 byte iv][16 byte tag][data]. Tampered or wrongly keyed data fails to open.
export function sealBytes(buf) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", config.key, iv);
  const body = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]);
}
export function openBytes(buf) {
  const d = createDecipheriv("aes-256-gcm", config.key, buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}
export const seal = s => s ? sealBytes(Buffer.from(String(s), "utf8")).toString("base64") : null;
export const open = s => s ? openBytes(Buffer.from(s, "base64")).toString("utf8") : "";
export const sha256 = b => createHash("sha256").update(b).digest("hex");
export const keyMark = () => sha256(Buffer.concat([Buffer.from("key-mark"), config.key])).slice(0, 16);

export async function hashPassword(p) {
  const salt = randomBytes(16), h = await kdf(p.normalize("NFKC"), salt, 32, COST);
  return `scrypt$${salt.toString("base64")}$${h.toString("base64")}`;
}
const dummy = `scrypt$${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(32).toString("base64")}`;
// Takes the same time whether or not the account exists
export async function checkPassword(p, stored) {
  const [, salt, h] = (stored || dummy).split("$");
  const got = await kdf(p.normalize("NFKC"), Buffer.from(salt, "base64"), 32, COST);
  return timingSafeEqual(got, Buffer.from(h, "base64")) && Boolean(stored);
}
export const newToken = () => randomBytes(32).toString("base64url");
export const bookingRef = () => { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", b = randomBytes(7); return "FW-" + [...b].map(x => a[x % a.length]).join(""); };
