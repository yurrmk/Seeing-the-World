// An error that is safe to show to the person using the site
export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const bad = m => new Problem(400, m);
export const missing = m => new Problem(404, m || "We couldn't find that.");
export const conflict = m => new Problem(409, m);
