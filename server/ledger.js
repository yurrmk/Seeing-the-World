// Double-entry bookkeeping. Every amount is whole US cents. Debits always equal credits.
import { db } from "./db.js";
import { bad, conflict, missing } from "./errors.js";
import { today } from "./config.js";

export const A = { bank: "1000", cash: "1005", stripe: "1010", receivable: "1100", prepaid: "1300", suppliers: "2000", bills: "2010", deposits: "2100", unearned: "2200", sales: "4000", cancelFees: "4200", goodwill: "4900", cardFees: "6700" };
export const COST_OF = { flight: "5000", hotel: "5010", activity: "5020", transport: "5030", insurance: "5040", other: "5090" };
export const MONEY_IN = { bank: A.bank, cash: A.cash, stripe: A.stripe };

// lines: [account, debit, credit, { booking, supplier }]
export async function post(q, { date = today(), memo, source, sourceId = null, by = null, reverses = null, lines }) {
  const real = lines.filter(([, d, c]) => d || c);
  const sum = i => real.reduce((a, l) => a + l[i], 0);
  if (real.some(([, d, c]) => !Number.isSafeInteger(d) || !Number.isSafeInteger(c) || d < 0 || c < 0)) throw new Error("Journal amounts must be whole, positive cents");
  if (real.length < 2 || sum(1) !== sum(2)) throw bad("This entry doesn't balance. Total debits must equal total credits.");
  const { id } = await q.one("insert into journals(entry_date,memo,source,source_id,created_by,reverses) values($1,$2,$3,$4,$5,$6) returning id", [date, memo, source, sourceId === null ? null : String(sourceId), by, reverses]);
  for (const [code, d, c, x = {}] of real) await q.query("insert into journal_lines(journal_id,account_code,debit,credit,booking_id,supplier_id) values($1,$2,$3,$4,$5,$6)", [id, code, d, c, x.booking || null, x.supplier || null]);
  return id;
}

export async function reverse(q, id, { by, memo, date = today() }) {
  const j = await q.one("select * from journals where id=$1", [id]);
  if (!j) throw missing("That journal entry doesn't exist.");
  if (j.reverses) throw conflict("A reversal can't be reversed. Enter a new entry instead.");
  if (await q.one("select 1 from journals where reverses=$1", [id])) throw conflict("This entry has already been reversed.");
  const lines = await q.all("select * from journal_lines where journal_id=$1 order by id", [id]);
  return post(q, { date: date < j.entry_date ? j.entry_date : date, memo: memo || `Reversal of entry ${id}: ${j.memo}`, source: j.source, sourceId: j.source_id, by, reverses: id, lines: lines.map(l => [l.account_code, l.credit, l.debit, { booking: l.booking_id, supplier: l.supplier_id }]) });
}

// How much sits in an account for one booking or supplier. Positive means its normal side.
export async function balanceOf(q, code, { booking, supplier } = {}) {
  const r = await q.one(`select coalesce(sum(l.debit-l.credit),0)::bigint n, max(a.type) t from accounts a left join journal_lines l on l.account_code=a.code and ($2::uuid is null or l.booking_id=$2) and ($3::uuid is null or l.supplier_id=$3) where a.code=$1`, [code, booking || null, supplier || null]);
  return ["asset", "cost", "expense"].includes(r.t) ? r.n : 0 - r.n;
}

async function balances(q, from, to) {
  return q.all(`select a.code,a.name,a.type,coalesce(sum(l.debit),0)::bigint debit,coalesce(sum(l.credit),0)::bigint credit
    from accounts a left join (select l.* from journal_lines l join journals j on j.id=l.journal_id where ($1::date is null or j.entry_date>=$1) and j.entry_date<=$2) l on l.account_code=a.code
    group by a.code order by a.code`, [from, to]);
}
const total = l => l.reduce((a, x) => a + x.amount, 0);
const pick = (rows, type, sign) => rows.filter(r => r.type === type).map(r => ({ code: r.code, name: r.name, amount: sign * (r.debit - r.credit) || 0 })).filter(r => r.amount);

export async function profitAndLoss(from, to, q = db) {
  const rows = await balances(q, from, to), revenue = pick(rows, "revenue", -1), costs = pick(rows, "cost", 1), expenses = pick(rows, "expense", 1);
  const r = total(revenue), c = total(costs), e = total(expenses);
  return { from, to, revenue, costs, expenses, totalRevenue: r, totalCosts: c, grossProfit: r - c, totalExpenses: e, netProfit: r - c - e };
}

export async function balanceSheet(asOf, q = db) {
  const rows = await balances(q, null, asOf), yearStart = asOf.slice(0, 4) + "-01-01";
  const assets = pick(rows, "asset", 1), liabilities = pick(rows, "liability", -1), equity = pick(rows, "equity", -1);
  const thisYear = (await profitAndLoss(yearStart, asOf, q)).netProfit, everything = (await profitAndLoss(null, asOf, q)).netProfit;
  if (everything - thisYear) equity.push({ code: "", name: "Profit kept from earlier years", amount: everything - thisYear });
  if (thisYear) equity.push({ code: "", name: "Profit this year so far", amount: thisYear });
  const a = total(assets), l = total(liabilities), e = total(equity);
  return { asOf, assets, liabilities, equity, totalAssets: a, totalLiabilities: l, totalEquity: e, balanced: a === l + e };
}

export async function trialBalance(asOf, q = db) {
  const lines = (await balances(q, null, asOf)).map(r => ({ code: r.code, name: r.name, debit: Math.max(0, r.debit - r.credit), credit: Math.max(0, r.credit - r.debit) })).filter(r => r.debit || r.credit);
  const debit = lines.reduce((a, l) => a + l.debit, 0), credit = lines.reduce((a, l) => a + l.credit, 0);
  return { asOf, lines, debit, credit, balanced: debit === credit };
}

// Twelve months of a year, plus the total
export async function monthly(year, q = db) {
  const rows = await q.all(`select extract(month from j.entry_date)::int m,
      coalesce(sum(l.credit-l.debit) filter(where a.type='revenue'),0)::bigint revenue,
      coalesce(sum(l.debit-l.credit) filter(where a.type='cost'),0)::bigint costs,
      coalesce(sum(l.debit-l.credit) filter(where a.type='expense'),0)::bigint expenses
    from journals j join journal_lines l on l.journal_id=j.id join accounts a on a.code=l.account_code
    where j.entry_date between make_date($1,1,1) and make_date($1,12,31) group by 1`, [year]);
  const months = Array.from({ length: 12 }, (_, i) => { const r = rows.find(x => x.m === i + 1) || { revenue: 0, costs: 0, expenses: 0 }; return { month: i + 1, revenue: r.revenue, costs: r.costs, gross: r.revenue - r.costs, expenses: r.expenses, net: r.revenue - r.costs - r.expenses }; });
  const sum = k => months.reduce((a, m) => a + m[k], 0);
  return { year, months, total: { revenue: sum("revenue"), costs: sum("costs"), gross: sum("gross"), expenses: sum("expenses"), net: sum("net") } };
}

export const receivables = (q = db) => q.all(`select b.ref,b.title,u.name customer,u.email,b.start_date,coalesce(b.confirmed_at,b.created_at)::date since,sum(l.debit-l.credit)::bigint amount
  from journal_lines l join bookings b on b.id=l.booking_id join users u on u.id=b.user_id where l.account_code='1100' group by b.id,u.id having sum(l.debit-l.credit)<>0 order by b.start_date`);
export async function payables(q = db) {
  return {
    suppliers: await q.all(`select s.id,s.name,sum(l.credit-l.debit)::bigint amount from journal_lines l join suppliers s on s.id=l.supplier_id where l.account_code='2000' group by s.id having sum(l.credit-l.debit)<>0 order by s.name`),
    bills: await q.all(`select e.id,e.description,e.expense_date,c.name category,s.name supplier,e.amount_cents amount from expenses e join expense_categories c on c.id=e.category_id left join suppliers s on s.id=e.supplier_id where e.status='unpaid' order by e.expense_date`),
  };
}

// Compares the books with the bookings, payments and bills they came from. Any difference is a fault.
export async function checkBooks(q = db) {
  const out = [], add = (name, expected, actual) => out.push({ name, expected, actual, ok: expected === actual });
  const end = "9999-12-31", bs = await balanceSheet(end, q), tb = await trialBalance(end, q), n = async (sql, p) => (await q.one(sql, p)).n;
  add("Total debits equal total credits", tb.debit, tb.credit);
  add("Assets equal liabilities plus equity", bs.totalAssets, bs.totalLiabilities + bs.totalEquity);
  add("Unpaid bills match the expense list", await n("select coalesce(sum(amount_cents),0)::bigint n from expenses where status='unpaid'"), await balanceOf(q, A.bills));
  add("Supplier balances match bookings and supplier payments", await n(`select ((select coalesce(sum(case when b.status='cancelled' then i.cancel_cost_cents else i.cost_cents end),0) from booking_items i join bookings b on b.id=i.booking_id where b.confirmed_at is not null)
    -(select coalesce(sum(case direction when 'paid' then amount_cents else -amount_cents end),0) from supplier_payments))::bigint n`), await balanceOf(q, A.suppliers));
  add("Customer balances match payments, refunds and prices", await n(`select ((select coalesce(sum(amount_cents),0) from payments where voided_at is null)-(select coalesce(sum(amount_cents),0) from refunds where status='done' and not goodwill)
    -(select coalesce(sum(case when status='cancelled' then cancel_fee_cents when confirmed_at is not null then price_cents else 0 end),0) from bookings))::bigint n`), await balanceOf(q, A.deposits) - await balanceOf(q, A.receivable));
  add("Trips not yet travelled match confirmed bookings", await n("select coalesce(sum(price_cents),0)::bigint n from bookings where status='confirmed'"), await balanceOf(q, A.unearned));
  add("Prepaid costs match confirmed bookings", await n("select coalesce(sum(i.cost_cents),0)::bigint n from booking_items i join bookings b on b.id=i.booking_id where b.status='confirmed'"), await balanceOf(q, A.prepaid));
  return { ok: out.every(x => x.ok), checks: out };
}
