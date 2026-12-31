import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { loadUser, sameSite } from "./auth.js";
import { Problem } from "./errors.js";
import { webhook } from "./payments.js";
import { router as site } from "./routes/public.js";
import { router as travel } from "./routes/travel.js";
import { router as admin } from "./routes/admin.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export function makeApp() {
  const app = express();
  app.set("trust proxy", config.trustProxy);
  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"], fontSrc: ["'self'", "https://fonts.gstatic.com"], imgSrc: ["'self'", "data:", ...(config.travel.liteapi ? ["https:"] : [])], connectSrc: ["'self'", "https://open.er-api.com"], formAction: ["'self'"], frameAncestors: ["'none'"], objectSrc: ["'none'"], upgradeInsecureRequests: config.appUrl.startsWith("https://") ? [] : null } }, strictTransportSecurity: config.appUrl.startsWith("https://"), referrerPolicy: { policy: "same-origin" } }));

  // Stripe signs the exact bytes it sends, so this comes before JSON is read
  app.post("/api/stripe/webhook", express.raw({ type: "application/json", limit: "1mb" }), async (req, res) => { await webhook(req.body, req.headers["stripe-signature"] || ""); res.json({ received: true }); });
  app.use("/api", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); }, sameSite, express.json({ limit: "3mb" }), loadUser);
  app.use("/api/admin", admin);
  app.use("/api", travel);
  app.use("/api", site);
  app.use("/api", () => { throw new Problem(404, "There's nothing at this address."); });

  // Tells the pages that a server is here. The copy on GitHub Pages has its own version of this file that says there isn't.
  app.get("/js/server.js", (req, res) => res.type("text/javascript").set("Cache-Control", "no-cache").send("const SERVER={on:true};\n"));
  // Only these folders are public. Everything else in the project stays private.
  for (const d of ["css", "js", "photos", "places"]) app.use("/" + d, express.static(path.join(root, d), { index: false, maxAge: d === "photos" ? "7d" : 0 }));
  app.use("/admin", express.static(path.join(root, "server/admin"), { maxAge: 0 }));
  app.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(root, "index.html")));
  app.use((req, res) => res.status(404).type("text").send("Page not found"));

  app.use((e, req, res, next) => {
    if (res.headersSent) return next(e);
    if (e instanceof Problem) return res.status(e.status).json({ error: e.message });
    if (e.hint === "period_closed") return res.status(409).json({ error: e.message + ". Choose a later date, or ask an administrator to reopen them." });
    if (e.type === "entity.too.large") return res.status(413).json({ error: "That's too large to upload." });
    if (e.status >= 400 && e.status < 500) return res.status(e.status).json({ error: "That request couldn't be read." });
    console.error(req.method, req.path, e);
    res.status(500).json({ error: "Something went wrong on our side. Nothing was changed. Please try again." });
  });
  return app;
}
