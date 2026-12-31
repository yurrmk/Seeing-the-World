import { db } from "./db.js";
import { config } from "./config.js";
import { checkPassword, hashPassword, newToken, sha256 } from "./crypto.js";
import { Problem } from "./errors.js";

const secure = config.appUrl.startsWith("https://"), COOKIE = secure ? "__Host-session" : "session";
const HOURS = { customer: 24 * 30, staff: 12 };
export const isStaff = u => Boolean(u) && u.role !== "customer";

// Which roles can do what. Administrators can do everything.
export const CAN = {
  dashboard: ["agent", "accountant"], bookings: ["agent"], viewBookings: ["agent", "accountant"], customers: ["agent", "accountant"],
  suppliers: ["agent", "accountant"], payments: ["accountant"], finance: ["accountant"], emails: ["agent"], admin: [],
};
export const allowed = (u, what) => Boolean(u) && (u.role === "admin" || CAN[what].includes(u.role));

const cookie = req => (req.headers.cookie || "").split(/;\s*/).find(c => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);

export async function loadUser(req, res, next) {
  const t = cookie(req);
  if (t) {
    req.sessionHash = sha256(t);
    req.user = await db.one("select u.id,u.email,u.name,u.role,u.home_city,u.currency from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at>now() and not u.disabled", [req.sessionHash]);
  }
  next();
}
export const signedIn = (req, res, next) => { if (!req.user) throw new Problem(401, "Please sign in first."); next(); };
export const can = what => (req, res, next) => {
  if (!req.user) throw new Problem(401, "Please sign in first.");
  if (!allowed(req.user, what)) throw new Problem(403, "Your account isn't allowed to do this.");
  next();
};
// Blocks other websites from sending changes with a visitor's cookie
export function sameSite(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const o = req.headers.origin, site = req.headers["sec-fetch-site"];
  if (o ? o !== new URL(config.appUrl).origin : site && site !== "same-origin") throw new Problem(403, "This request came from another website, so it was blocked.");
  next();
}

export async function startSession(res, user) {
  const t = newToken(), hours = HOURS[user.role === "customer" ? "customer" : "staff"];
  await db.query("insert into sessions(token_hash,user_id,expires_at) values($1,$2,now()+make_interval(hours=>$3))", [sha256(t), user.id, hours]);
  res.cookie(COOKIE, t, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: hours * 36e5 });
}
export async function endSession(req, res) {
  if (req.sessionHash) await db.query("delete from sessions where token_hash=$1", [req.sessionHash]);
  res.clearCookie(COOKIE, { httpOnly: true, secure, sameSite: "lax", path: "/" });
}

export async function signIn(email, password) {
  const u = await db.one("select *, coalesce(locked_until>now(),false) locked from users where email=$1", [email]);
  const good = await checkPassword(password, u?.password_hash);
  if (u?.locked) throw new Problem(429, "Too many wrong passwords. Wait 15 minutes or reset your password.");
  if (!good || u.disabled) {
    if (u) await db.query("update users set failed_logins=case when failed_logins>=7 then 0 else failed_logins+1 end, locked_until=case when failed_logins>=7 then now()+interval '15 minutes' end where id=$1", [u.id]);
    throw new Problem(401, "That email and password don't match.");
  }
  if (!u.email_verified_at) throw new Problem(403, "Please confirm your email first. Use the link we sent you, or reset your password to get a new one.");
  await db.query("update users set failed_logins=0,locked_until=null,last_login_at=now() where id=$1", [u.id]);
  return u;
}
export async function issueToken(q, userId, purpose, hours) {
  const t = newToken();
  await q.query("delete from auth_tokens where user_id=$1 and purpose=$2", [userId, purpose]);
  await q.query("insert into auth_tokens(token_hash,user_id,purpose,expires_at) values($1,$2,$3,now()+make_interval(hours=>$4))", [sha256(t), userId, purpose, hours]);
  return t;
}
export async function useToken(q, token, purpose) {
  const r = await q.one("delete from auth_tokens where token_hash=$1 and purpose=$2 returning user_id, expires_at>now() fresh", [sha256(token), purpose]);
  if (!r?.fresh) throw new Problem(400, "This link has expired or was already used. Please ask for a new one.");
  return r.user_id;
}
export const setPassword = async (q, id, password) => {
  await q.query("update users set password_hash=$2,email_verified_at=coalesce(email_verified_at,now()),failed_logins=0,locked_until=null where id=$1", [id, await hashPassword(password)]);
  await q.query("delete from sessions where user_id=$1", [id]);
};
export async function createAdmin(email, password) {
  if (password.length < 12) throw new Error("The administrator password must be at least 12 characters");
  const u = await db.one("insert into users(email,name,role,email_verified_at) values($1,'Administrator','admin',now()) on conflict(email) do update set role='admin',disabled=false returning id", [email.trim().toLowerCase()]);
  await setPassword(db, u.id, password);
}
