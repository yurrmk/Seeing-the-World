import { db } from "./db.js";
// Who did what. The database refuses edits and deletes on this table.
export const record = (req, action, entityId = null, detail = null, q = db) =>
  q.query("insert into activity_log(actor_id,actor,action,entity_id,detail,ip) values($1,$2,$3,$4,$5,$6)", [req?.user?.id || null, req?.user?.email || req?.actor || "system", action, entityId === null ? null : String(entityId), detail && JSON.stringify(detail), req?.ip || null]);
