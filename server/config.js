// Every setting comes from environment variables. Nothing secret lives in the repository.
const env = process.env;
const list = [];
const need = (k, why) => { if (!env[k]) list.push(`${k} is missing: ${why}`); return env[k] || ""; };
export const production = env.NODE_ENV === "production";

const appUrl = (env.APP_URL || env.RENDER_EXTERNAL_URL || (production ? "" : `http://localhost:${env.PORT || 3000}`)).replace(/\/$/, "");
if (!appUrl) list.push("APP_URL is missing: the public https address of this site");
if (production && appUrl && !appUrl.startsWith("https://")) list.push("APP_URL must start with https:// in production");
const key = Buffer.from(need("ENCRYPTION_KEY", "32 random bytes in base64, for example from: openssl rand -base64 32"), "base64");
if (env.ENCRYPTION_KEY && key.length !== 32) list.push("ENCRYPTION_KEY must be exactly 32 bytes in base64");

const s3 = { endpoint: (env.BACKUP_S3_ENDPOINT || "").replace(/\/$/, ""), bucket: env.BACKUP_S3_BUCKET || "", region: env.BACKUP_S3_REGION || "auto", id: env.BACKUP_S3_ACCESS_KEY_ID || "", secret: env.BACKUP_S3_SECRET_ACCESS_KEY || "" };
const s3set = [s3.endpoint, s3.bucket, s3.id, s3.secret].filter(Boolean).length;
if (s3set > 0 && s3set < 4) list.push("Cloud backup is half set up: BACKUP_S3_ENDPOINT, BACKUP_S3_BUCKET, BACKUP_S3_ACCESS_KEY_ID and BACKUP_S3_SECRET_ACCESS_KEY are all needed");
if (env.STRIPE_SECRET_KEY && !env.STRIPE_WEBHOOK_SECRET) list.push("STRIPE_WEBHOOK_SECRET is missing: without it, card payments would never be recorded");
const timezone = env.BUSINESS_TIMEZONE || "UTC";
try { new Intl.DateTimeFormat("en", { timeZone: timezone }); } catch { list.push(`BUSINESS_TIMEZONE "${timezone}" isn't a known time zone`); }

export const config = {
  databaseUrl: need("DATABASE_URL", "the PostgreSQL connection string"),
  databaseSsl: env.DATABASE_SSL === "true",
  port: +(env.PORT || 3000),
  appUrl, key, timezone,
  business: env.BUSINESS_NAME || "Farway Travel",
  trustProxy: +(env.TRUST_PROXY ?? (production ? 1 : 0)),
  smtp: { url: env.SMTP_URL || "", from: env.MAIL_FROM || "" },
  stripe: { key: env.STRIPE_SECRET_KEY || "", webhook: env.STRIPE_WEBHOOK_SECRET || "", host: env.STRIPE_API_HOST || "" },
  s3: { ...s3, on: s3set === 4 },
  // Live search partners. Each one is off until its key is set
  travel: { duffel: env.DUFFEL_ACCESS_TOKEN || "", duffelHost: env.DUFFEL_API_HOST || "https://api.duffel.com", liteapi: env.LITEAPI_KEY || "", liteapiHost: env.LITEAPI_HOST || "https://api.liteapi.travel" },
  backupDir: env.BACKUP_DIR || "data/backups",
  backupHour: Math.min(23, Math.max(0, +(env.BACKUP_HOUR ?? 3))),
  backupKeepDays: Math.max(1, +(env.BACKUP_KEEP_DAYS || 30)),
  firstAdmin: { email: env.ADMIN_EMAIL || "", password: env.ADMIN_PASSWORD || "" },
};
export const configProblems = list;
export const emailReady = () => Boolean(config.smtp.url && config.smtp.from);
export const stripeReady = () => Boolean(config.stripe.key && config.stripe.webhook);
// Today's date where the business is, as YYYY-MM-DD
export const today = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: config.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
export const hourNow = () => +new Intl.DateTimeFormat("en-GB", { timeZone: config.timezone, hour: "2-digit", hourCycle: "h23" }).format(new Date());
