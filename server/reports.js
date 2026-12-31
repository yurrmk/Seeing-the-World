// Turns the books into tables, then into CSV or PDF files
import PDFDocument from "pdfkit";
import { db } from "./db.js";
import { config } from "./config.js";
import { balanceSheet, monthly, payables, profitAndLoss, receivables, trialBalance } from "./ledger.js";
import { missing } from "./errors.js";
import { check } from "./check.js";

const usd = n => (n / 100).toFixed(2), M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const block = (title, lines, label, total) => [["h", title], ...lines.map(l => ["r", l.name, l.amount]), ["t", label, total]];

export const REPORTS = {
  "profit-and-loss": async q => { const { from, to } = check("range", q), p = await profitAndLoss(from, to); return { title: "Profit and loss", when: `${from} to ${to}`, cols: ["", "Amount (USD)"], rows: [...block("Revenue", p.revenue, "Total revenue", p.totalRevenue), ...block("Direct trip costs", p.costs, "Total trip costs", p.totalCosts), ["t", "Gross profit", p.grossProfit], ...block("Business expenses", p.expenses, "Total business expenses", p.totalExpenses), ["t", "Net profit", p.netProfit]] }; },
  "balance-sheet": async q => { const { to } = check("asOf", q), b = await balanceSheet(to); return { title: "Balance sheet", when: `As of ${to}`, cols: ["", "Amount (USD)"], rows: [...block("Assets", b.assets, "Total assets", b.totalAssets), ...block("Liabilities", b.liabilities, "Total liabilities", b.totalLiabilities), ...block("Equity", b.equity, "Total equity", b.totalEquity), ["t", "Liabilities plus equity", b.totalLiabilities + b.totalEquity]] }; },
  "trial-balance": async q => { const { to } = check("asOf", q), b = await trialBalance(to); return { title: "Trial balance", when: `As of ${to}`, cols: ["Account", "Debit (USD)", "Credit (USD)"], rows: [...b.lines.map(l => ["r", `${l.code} ${l.name}`, l.debit, l.credit]), ["t", "Total", b.debit, b.credit]] }; },
  monthly: async q => { const { to } = check("asOf", q), m = await monthly(+to.slice(0, 4)), row = (k, n, x) => [k, n, x.revenue, x.costs, x.gross, x.expenses, x.net]; return { title: `Monthly summary ${m.year}`, when: `January to December ${m.year}`, cols: ["Month", "Revenue", "Trip costs", "Gross profit", "Expenses", "Net profit"], rows: [...m.months.map(x => row("r", M[x.month - 1], x)), row("t", "Year", m.total)] }; },
  expenses: async q => { const { from, to } = check("range", q), l = await db.all("select e.*,c.name category,s.name supplier from expenses e join expense_categories c on c.id=e.category_id left join suppliers s on s.id=e.supplier_id where e.status<>'void' and e.expense_date between $1 and $2 order by e.expense_date,e.id", [from, to]); return { title: "Expenses", when: `${from} to ${to}`, cols: ["Date", "Category", "Description", "Supplier", "Status", "Amount (USD)"], rows: [...l.map(e => ["r", e.expense_date, e.category, e.description, e.supplier || "", e.status, e.amount_cents]), ["t", "Total", "", "", "", "", l.reduce((a, e) => a + e.amount_cents, 0)]] }; },
  bookings: async q => { const { from, to } = check("range", q), l = await db.all("select b.*,u.name customer from bookings b join users u on u.id=b.user_id where b.created_at::date between $1 and $2 order by b.created_at", [from, to]); return { title: "Bookings", when: `Requested ${from} to ${to}`, cols: ["Reference", "Customer", "Trip", "Starts", "Ends", "Status", "Price (USD)"], rows: l.map(b => ["r", b.ref, b.customer, b.title, b.start_date, b.end_date, b.status, b.price_cents]) }; },
  receivables: async () => { const l = await receivables(); return { title: "Customers owe us", when: "Now", cols: ["Booking", "Customer", "Trip starts", "Amount (USD)"], rows: [...l.map(r => ["r", r.ref, r.customer, r.start_date, r.amount]), ["t", "Total", "", "", l.reduce((a, r) => a + r.amount, 0)]] }; },
  payables: async () => { const p = await payables(), l = [...p.suppliers.map(s => ["r", s.name, "Trip costs", s.amount]), ...p.bills.map(b => ["r", b.supplier || b.category, b.description, b.amount])]; return { title: "We owe", when: "Now", cols: ["Who", "For", "Amount (USD)"], rows: [...l, ["t", "Total", "", l.reduce((a, r) => a + r[3], 0)]] }; },
};
export async function report(name, query) { if (!Object.hasOwn(REPORTS, name)) throw missing("There's no report with that name."); return REPORTS[name](query); }

// Text that starts like a formula gets a quote mark, so a spreadsheet can't run it
const cell = v => { if (typeof v === "number") return usd(v); let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = r => "\ufeff" + [[r.title, r.when], r.cols, ...r.rows.map(x => x.slice(1))].map(l => l.map(cell).join(",")).join("\r\n") + "\r\n";

const accounting = n => (n < 0 ? "(" : "") + (Math.abs(n) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 }) + (n < 0 ? ")" : "");
export function toPdf(r) {
  const wide = r.cols.length > 4, d = new PDFDocument({ size: "A4", layout: wide ? "landscape" : "portrait", margin: 48, bufferPages: true, info: { Title: r.title, Author: config.business } });
  const done = new Promise((ok, no) => { const p = []; d.on("data", x => p.push(x)); d.on("end", () => ok(Buffer.concat(p))); d.on("error", no); });
  // Built-in PDF fonts cover Western letters only, so other letters lose their accent or become "?"
  const text = s => String(s ?? "").normalize("NFC").replace(/[^\x20-\x7e\xa0-\xff]/g, c => { const p = c.normalize("NFD")[0]; return /[\x20-\x7e]/.test(p) ? p : "?"; });
  const W = d.page.width - 96, first = r.rows.find(x => x[0] === "r"), num = r.cols.map((_, i) => r.rows.some(x => typeof x[i + 1] === "number"));
  const nW = wide ? 82 : 105, rest = (W - num.filter(Boolean).length * nW) / Math.max(1, num.filter(x => !x).length), w = num.map(n => n ? nW : rest);
  const row = (cells, bold, top) => {
    d.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(9.5);
    const t = cells.map(c => typeof c === "number" ? accounting(c) : text(c)), h = Math.max(...t.map((s, i) => d.heightOfString(s || " ", { width: w[i] - 8 }))) + 7;
    if (d.y + h > d.page.height - 60) { d.addPage(); if (!top) row(r.cols, true, true); d.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(9.5); }
    const y = d.y; let x = 48;
    t.forEach((s, i) => { d.fillColor("#26304a").text(s, x, y + 4, { width: w[i] - 8, align: num[i] ? "right" : "left" }); x += w[i]; });
    d.moveTo(48, y + h).lineTo(48 + W, y + h).lineWidth(bold ? .8 : .3).strokeColor(bold ? "#0f1f3d" : "#d8cfbb").stroke(); d.x = 48; d.y = y + h;
  };
  d.font("Helvetica").fontSize(10).fillColor("#5d6472").text(text(config.business)).font("Helvetica-Bold").fontSize(20).fillColor("#0f1f3d").text(text(r.title)).font("Helvetica").fontSize(10).fillColor("#5d6472").text(r.when).moveDown();
  row(r.cols, true, true);
  if (!first) d.moveDown().font("Helvetica").fontSize(10).fillColor("#5d6472").text("No entries in this period.").moveDown();
  for (const [k, ...c] of r.rows) k === "h" ? (d.moveDown(.6), row([c[0], ...r.cols.slice(1).map(() => "")], true)) : row([...c, ...Array(r.cols.length - c.length).fill("")], k === "t");
  const pages = d.bufferedPageRange().count;
  for (let i = 0; i < pages; i++) { d.switchToPage(i); d.page.margins.bottom = 0; d.font("Helvetica").fontSize(8).fillColor("#5d6472").text(`Made ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Page ${i + 1} of ${pages}`, 48, d.page.height - 36, { width: W, lineBreak: false }); }
  d.end();
  return done;
}
