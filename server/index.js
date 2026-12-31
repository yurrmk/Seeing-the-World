import { config, configProblems, emailReady, production, stripeReady } from "./config.js";
if (configProblems.length) { console.error("The server can't start:\n- " + configProblems.join("\n- ")); process.exit(1); }
const { db, migrate, pool } = await import("./db.js");
const { makeApp } = await import("./app.js");
const { startJobs } = await import("./jobs.js");
const { createAdmin } = await import("./auth.js");

await migrate();
if (config.firstAdmin.email && config.firstAdmin.password && !await db.one("select 1 from users where role='admin'")) { await createAdmin(config.firstAdmin.email, config.firstAdmin.password); console.log("First administrator created. You can remove ADMIN_PASSWORD now."); }
if (!emailReady()) console.warn("Email isn't set up (SMTP_URL and MAIL_FROM). Emails wait in the queue and nobody can register.");
if (!stripeReady()) console.warn("Card payments aren't set up. Payments can still be recorded by hand.");
if (!config.s3.on) console.warn(`${production ? "WARNING: " : ""}Cloud backup isn't set up. Backups are kept on this computer only.`);
const stopJobs = startJobs(), server = makeApp().listen(config.port, () => console.log(`${config.business} is running at ${config.appUrl}`));
const stop = () => { stopJobs(); server.close(() => pool.end().then(() => process.exit(0))); setTimeout(() => process.exit(1), 25000).unref(); };
process.on("SIGTERM", stop); process.on("SIGINT", stop);
