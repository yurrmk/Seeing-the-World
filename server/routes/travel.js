// The trip planner's side of the server: live searches and the things customers save
import express from "express";
import { rateLimit } from "express-rate-limit";
import { db, tx } from "../db.js";
import { check } from "../check.js";
import { signedIn } from "../auth.js";
import { today } from "../config.js";
import { bad } from "../errors.js";
import { flights, providers, stays } from "../travel.js";

export const router = express.Router();
// Partners charge or cap searches, so one visitor can't use them all up
const few = rateLimit({ windowMs: 15 * 60e3, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: "That's a lot of searches. Please wait a few minutes." } });
const ahead = d => { if (d < today()) throw bad("Choose a date that hasn't passed."); };
router.get("/providers", (req, res) => res.json(providers()));
router.post("/search/flights", few, async (req, res) => { const q = check("flightSearch", req.body); ahead(q.date); res.json(await flights(q)); });
router.post("/search/stays", few, async (req, res) => { const q = check("staySearch", req.body); ahead(q.checkin); res.json(await stays(q)); });

const KINDS = ["places", "stays", "flights"];
router.get("/saved", signedIn, async (req, res) => {
  const out = { places: [], stays: [], flights: [] };
  for (const r of await db.all("select kind,data from saved_items where user_id=$1 order by kind,position", [req.user.id])) out[r.kind].push(r.data);
  res.json(out);
});
router.put("/saved", signedIn, async (req, res) => {
  const i = check("saved", req.body);
  await tx(async q => {
    await q.query("select 1 from users where id=$1 for update", [req.user.id]);
    for (const kind of KINDS) {
      const rows = [...new Map(i[kind].map(x => [x.id || x, x]))];
      await q.query("delete from saved_items where user_id=$1 and kind=$2 and id<>all($3)", [req.user.id, kind, rows.map(r => r[0])]);
      for (const [n, [id, data]] of rows.entries()) await q.query("insert into saved_items(user_id,kind,id,position,data) values($1,$2,$3,$4,$5) on conflict(user_id,kind,id) do update set position=$4,data=$5", [req.user.id, kind, id, n, JSON.stringify(data)]);
    }
  });
  res.json({ ok: true });
});
