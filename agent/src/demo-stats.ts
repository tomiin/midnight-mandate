// Visitor counts for the public demo, read from the private audit log on this machine.
// Prints counts only: no IP addresses, names or keys. Run: npm run demo:stats:preprod
import { existsSync, readFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const FILE = resolve(dirname(fileURLToPath(import.meta.url)), `../data/audit-${process.env.MN_NETWORK ?? 'undeployed'}.jsonl`);
if (!existsSync(FILE)) { console.log('No audit log yet.'); process.exit(0); }

type Row = { at: number | string; action?: string; ip?: string };
const rows: Row[] = readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const day = (t: Row['at']) => new Date(typeof t === 'number' ? t : String(t)).toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

const tracked: Record<string, string> = {
  'demo session started': 'guest visits',
  'issued demo API key': 'agent keys',
  booked: 'bookings',
  'paid with mandate': 'payments',
};
const days = new Map<string, { ips: Set<string>; n: Record<string, number> }>();
for (const r of rows) {
  const label = tracked[r.action ?? ''];
  if (!label) continue;
  const d = day(r.at);
  if (!days.has(d)) days.set(d, { ips: new Set(), n: {} });
  const e = days.get(d)!;
  e.n[label] = (e.n[label] ?? 0) + 1;
  if (label === 'guest visits' && r.ip) e.ips.add(r.ip);
}
const all = new Set<string>();
console.log('Day      visits  people  agent keys  bookings  payments');
for (const [d, e] of days) {
  e.ips.forEach((ip) => all.add(ip));
  const n = (k: string) => String(e.n[k] ?? 0).padStart(6);
  console.log(`${d.padEnd(8)} ${n('guest visits')}  ${String(e.ips.size).padStart(6)}  ${n('agent keys').padStart(10)}  ${n('bookings').padStart(8)}  ${n('payments').padStart(8)}`);
}
console.log(`\nDifferent internet addresses since launch: ${all.size} (a rough count of people; includes your own tests).`);
