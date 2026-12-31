// Where backups are kept: any S3-compatible cloud storage, or a local folder when none is set up.
import { AwsClient } from "aws4fetch";
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";

const PREFIX = "backups/", ok = /^[\w.-]+\.stwb$/;
const safe = f => { if (!ok.test(f)) throw new Error("Unexpected backup file name"); return f; };
const aws = config.s3.on && new AwsClient({ accessKeyId: config.s3.id, secretAccessKey: config.s3.secret, region: config.s3.region, service: "s3", retries: 3 });
const url = f => `${config.s3.endpoint}/${config.s3.bucket}/${PREFIX}${f}`;
async function call(u, init) {
  const r = await aws.fetch(u, { ...init, signal: AbortSignal.timeout(300000) });
  if (!r.ok) { const code = (await r.text()).match(/<Code>(\w+)/)?.[1]; throw new Error(`Cloud storage answered ${r.status}${code ? " " + code : ""}`); }
  return r;
}
const cloud = {
  async put(f, buf) { await call(url(safe(f)), { method: "PUT", body: buf, headers: { "Content-Type": "application/octet-stream" } }); },
  async get(f) { return Buffer.from(await (await call(url(safe(f)))).arrayBuffer()); },
  async remove(f) { await call(url(safe(f)), { method: "DELETE" }); },
  async list() {
    const out = []; let next = "";
    do {
      const x = await (await call(`${config.s3.endpoint}/${config.s3.bucket}?list-type=2&prefix=${encodeURIComponent(PREFIX)}${next && "&continuation-token=" + encodeURIComponent(next)}`)).text();
      for (const [, c] of x.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) out.push({ file: c.match(/<Key>([^<]*)/)[1].slice(PREFIX.length), size: +c.match(/<Size>(\d+)/)[1] });
      next = x.match(/<NextContinuationToken>([^<]*)/)?.[1] || "";
    } while (next);
    return out.filter(x => ok.test(x.file));
  },
};
const at = f => path.join(config.backupDir, safe(f));
const local = {
  async put(f, buf) { await mkdir(config.backupDir, { recursive: true, mode: 0o700 }); await writeFile(at(f) + ".part", buf, { mode: 0o600 }); await rename(at(f) + ".part", at(f)); },
  get: f => readFile(at(f)),
  remove: f => rm(at(f), { force: true }),
  async list() { const names = (await readdir(config.backupDir).catch(() => [])).filter(f => ok.test(f)); return Promise.all(names.map(async file => ({ file, size: (await stat(at(file))).size }))); },
};
export const storage = { cloud, local };
export const place = config.s3.on ? "cloud" : "local";
